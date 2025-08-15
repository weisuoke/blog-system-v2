import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db/connection.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { loginSchema, registerSchema } from '../../../shared/validations.js';

const auth = new Hono();

// Login endpoint
auth.post('/login', zValidator('json', loginSchema), async (c) => {
  try {
    const { email, password } = c.req.valid('json');

    // Find user by email
    const user = await db.select().from(users).where(eq(users.email, email)).limit(1);
    
    if (user.length === 0) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }

    // Check password
    const isValidPassword = await bcryptjs.compare(password, user[0].passwordHash);
    if (!isValidPassword) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user[0].id, email: user[0].email, role: user[0].role },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Update last login
    await db.update(users)
      .set({ lastLoginAt: new Date() })
      .where(eq(users.id, user[0].id));

    // Return user data (without password hash)
    const { passwordHash, passwordResetToken, emailVerificationToken, ...userData } = user[0];
    
    return c.json({
      success: true,
      data: {
        user: userData,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Register endpoint
auth.post('/register', zValidator('json', registerSchema), async (c) => {
  try {
    const { email, username, displayName, password } = c.req.valid('json');

    // Check if email already exists
    const existingEmail = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingEmail.length > 0) {
      return c.json({ error: 'Email already exists' }, 400);
    }

    // Check if username already exists
    const existingUsername = await db.select().from(users).where(eq(users.username, username)).limit(1);
    if (existingUsername.length > 0) {
      return c.json({ error: 'Username already exists' }, 400);
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcryptjs.hash(password, saltRounds);

    // Create user
    const newUser = await db.insert(users).values({
      email,
      username,
      displayName,
      passwordHash,
      role: 'subscriber', // Default role
    }).returning();

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser[0].id, email: newUser[0].email, role: newUser[0].role },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Return user data (without password hash)
    const { passwordHash: _, passwordResetToken, emailVerificationToken, ...userData } = newUser[0];
    
    return c.json({
      success: true,
      data: {
        user: userData,
        token
      }
    }, 201);
  } catch (error) {
    console.error('Registration error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get current user
auth.get('/me', async (c) => {
  // This will be implemented with authentication middleware
  return c.json({ message: 'Get current user - coming soon' });
});

// Logout (client-side token removal, but we can track it server-side)
auth.post('/logout', (c) => {
  return c.json({ success: true, message: 'Logged out successfully' });
});

export default auth;
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { db } from '../db/connection.js';
import { users, posts } from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { updateProfileSchema, changePasswordSchema } from '../../../shared/validations.js';
import bcryptjs from 'bcryptjs';

const user = new Hono();

// Get user profile (public)
user.get('/:username', async (c) => {
  try {
    const username = c.req.param('username');
    
    // Get user data (public fields only)
    const userData = await db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatar: users.avatar,
        bio: users.bio,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    
    if (userData.length === 0) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Get user's published posts
    const userPosts = await db
      .select()
      .from(posts)
      .where(eq(posts.authorId, userData[0].id) && eq(posts.status, 'published'))
      .orderBy(desc(posts.publishedAt))
      .limit(10);
    
    return c.json({
      success: true,
      data: {
        user: userData[0],
        posts: userPosts,
      },
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update profile (protected - will need auth middleware)
user.put('/profile', zValidator('json', updateProfileSchema), async (c) => {
  try {
    // TODO: Add authentication middleware to get current user ID
    // const userId = c.get('userId');
    
    return c.json({ message: 'Update profile - coming soon (needs auth middleware)' });
  } catch (error) {
    console.error('Update profile error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Change password (protected - will need auth middleware)
user.put('/password', zValidator('json', changePasswordSchema), async (c) => {
  try {
    // TODO: Add authentication middleware to get current user ID
    // const userId = c.get('userId');
    
    return c.json({ message: 'Change password - coming soon (needs auth middleware)' });
  } catch (error) {
    console.error('Change password error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get user stats (protected - will need auth middleware)
user.get('/stats', async (c) => {
  try {
    // TODO: Add authentication middleware and return user stats
    return c.json({ message: 'User stats - coming soon (needs auth middleware)' });
  } catch (error) {
    console.error('Get user stats error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default user;
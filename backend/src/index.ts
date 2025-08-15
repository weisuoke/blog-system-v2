import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { serve } from '@hono/node-server';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth.js';
import blogRoutes from './routes/blog.js';
import userRoutes from './routes/user.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = new Hono();

// Middleware
app.use('*', cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use('*', logger());
app.use('*', prettyJSON());

// Health check
app.get('/health', (c) => {
  return c.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0' 
  });
});

// API routes
app.route('/api/auth', authRoutes);
app.route('/api/blog', blogRoutes);
app.route('/api/user', userRoutes);
app.route('/api/admin', adminRoutes);

// Default route
app.get('/', (c) => {
  return c.json({ 
    message: 'Blog System API v2',
    documentation: '/api/docs',
    health: '/health' 
  });
});

const port = parseInt(process.env.PORT || '8000');

console.log(`🚀 Server starting on port ${port}...`);

serve({
  fetch: app.fetch,
  port,
});

export default app;
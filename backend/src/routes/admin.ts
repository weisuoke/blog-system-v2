import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { db } from '../db/connection.js';
import { posts, users, categories, tags, comments, settings, analytics } from '../db/schema.js';
import { eq, desc, sql, and } from 'drizzle-orm';
import { createPostSchema, updatePostSchema, createCategorySchema, createTagSchema, updateSettingSchema } from '../../../shared/validations.js';
import { generateSlug, calculateReadingTime } from '../../../shared/utils.js';

const admin = new Hono();

// Dashboard stats (protected - admin only)
admin.get('/dashboard', async (c) => {
  try {
    // TODO: Add authentication middleware to verify admin role
    
    // Get total counts
    const [totalPosts] = await db.select({ count: sql<number>`count(*)` }).from(posts);
    const [totalUsers] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [totalComments] = await db.select({ count: sql<number>`count(*)` }).from(comments);
    const [publishedPosts] = await db.select({ count: sql<number>`count(*)` }).from(posts).where(eq(posts.status, 'published'));
    
    // Get recent posts
    const recentPosts = await db
      .select({
        post: posts,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(5);
    
    // Get recent comments (pending approval)
    const pendingComments = await db
      .select({
        comment: comments,
        post: {
          id: posts.id,
          title: posts.title,
          slug: posts.slug,
        },
      })
      .from(comments)
      .leftJoin(posts, eq(comments.postId, posts.id))
      .where(eq(comments.isApproved, false))
      .orderBy(desc(comments.createdAt))
      .limit(5);
    
    return c.json({
      success: true,
      data: {
        stats: {
          totalPosts: totalPosts.count,
          totalUsers: totalUsers.count,
          totalComments: totalComments.count,
          publishedPosts: publishedPosts.count,
        },
        recentPosts,
        pendingComments,
      },
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Manage posts (protected - admin/editor)
admin.get('/posts', async (c) => {
  try {
    // TODO: Add authentication middleware
    
    const allPosts = await db
      .select({
        post: posts,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .orderBy(desc(posts.createdAt));
    
    return c.json({
      success: true,
      data: allPosts,
    });
  } catch (error) {
    console.error('Get admin posts error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Create post (protected - admin/editor/author)
admin.post('/posts', zValidator('json', createPostSchema), async (c) => {
  try {
    // TODO: Add authentication middleware to get current user ID
    // const userId = c.get('userId');
    
    return c.json({ message: 'Create post - coming soon (needs auth middleware)' });
  } catch (error) {
    console.error('Create post error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Manage users (protected - admin only)
admin.get('/users', async (c) => {
  try {
    // TODO: Add authentication middleware to verify admin role
    
    const allUsers = await db
      .select({
        id: users.id,
        email: users.email,
        username: users.username,
        displayName: users.displayName,
        role: users.role,
        isEmailVerified: users.isEmailVerified,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));
    
    return c.json({
      success: true,
      data: allUsers,
    });
  } catch (error) {
    console.error('Get admin users error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Manage comments (protected - admin/editor)
admin.get('/comments', async (c) => {
  try {
    // TODO: Add authentication middleware
    
    const allComments = await db
      .select({
        comment: comments,
        post: {
          id: posts.id,
          title: posts.title,
          slug: posts.slug,
        },
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
        },
      })
      .from(comments)
      .leftJoin(posts, eq(comments.postId, posts.id))
      .leftJoin(users, eq(comments.authorId, users.id))
      .orderBy(desc(comments.createdAt));
    
    return c.json({
      success: true,
      data: allComments,
    });
  } catch (error) {
    console.error('Get admin comments error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Approve comment (protected - admin/editor)
admin.put('/comments/:id/approve', async (c) => {
  try {
    // TODO: Add authentication middleware
    
    const commentId = c.req.param('id');
    
    await db
      .update(comments)
      .set({ isApproved: true })
      .where(eq(comments.id, commentId));
    
    return c.json({
      success: true,
      message: 'Comment approved',
    });
  } catch (error) {
    console.error('Approve comment error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Site settings (protected - admin only)
admin.get('/settings', async (c) => {
  try {
    // TODO: Add authentication middleware to verify admin role
    
    const siteSettings = await db
      .select()
      .from(settings)
      .orderBy(settings.key);
    
    return c.json({
      success: true,
      data: siteSettings,
    });
  } catch (error) {
    console.error('Get settings error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update setting (protected - admin only)
admin.put('/settings/:key', zValidator('json', updateSettingSchema), async (c) => {
  try {
    // TODO: Add authentication middleware to verify admin role
    
    const key = c.req.param('key');
    const { value } = c.req.valid('json');
    
    await db
      .update(settings)
      .set({ value, updatedAt: new Date() })
      .where(eq(settings.key, key));
    
    return c.json({
      success: true,
      message: 'Setting updated',
    });
  } catch (error) {
    console.error('Update setting error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default admin;
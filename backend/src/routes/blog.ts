import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { db } from '../db/connection.js';
import { posts, users, categories, tags, postTags, comments, analytics } from '../db/schema.js';
import { eq, desc, and, like, sql } from 'drizzle-orm';
import { createPostSchema, updatePostSchema, postQuerySchema, createCommentSchema } from '../../../shared/validations.js';
import { generateSlug, calculateReadingTime } from '../../../shared/utils.js';

const blog = new Hono();

// Get all posts (public)
blog.get('/', zValidator('query', postQuerySchema), async (c) => {
  try {
    const query = c.req.valid('query');
    const { page, limit, search, categoryId, tag, status, authorId, sortBy, sortOrder } = query;
    
    let whereConditions = [];
    
    // Only show published posts for public access
    whereConditions.push(eq(posts.status, 'published'));
    
    // Add search condition
    if (search) {
      whereConditions.push(
        sql`${posts.title} ILIKE ${`%${search}%`} OR ${posts.content} ILIKE ${`%${search}%`}`
      );
    }
    
    // Add category filter
    if (categoryId) {
      whereConditions.push(eq(posts.categoryId, categoryId));
    }
    
    // Add author filter
    if (authorId) {
      whereConditions.push(eq(posts.authorId, authorId));
    }
    
    // Calculate offset
    const offset = (page - 1) * limit;
    
    // Get posts with author and category info
    const postsData = await db
      .select({
        post: posts,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatar: users.avatar,
        },
        category: categories,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(and(...whereConditions))
      .orderBy(sortOrder === 'desc' ? desc(posts[sortBy]) : posts[sortBy])
      .limit(limit)
      .offset(offset);
    
    // Get total count
    const totalResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(posts)
      .where(and(...whereConditions));
    
    const total = totalResult[0].count;
    const pages = Math.ceil(total / limit);
    
    return c.json({
      success: true,
      data: postsData,
      pagination: {
        page,
        limit,
        total,
        pages,
      },
    });
  } catch (error) {
    console.error('Get posts error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get single post by slug (public)
blog.get('/post/:slug', async (c) => {
  try {
    const slug = c.req.param('slug');
    
    // Get post with author, category, and tags
    const postData = await db
      .select({
        post: posts,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatar: users.avatar,
          bio: users.bio,
        },
        category: categories,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(and(eq(posts.slug, slug), eq(posts.status, 'published')))
      .limit(1);
    
    if (postData.length === 0) {
      return c.json({ error: 'Post not found' }, 404);
    }
    
    const post = postData[0];
    
    // Get post tags
    const postTagsData = await db
      .select({ tag: tags })
      .from(postTags)
      .leftJoin(tags, eq(postTags.tagId, tags.id))
      .where(eq(postTags.postId, post.post.id));
    
    // Get approved comments
    const commentsData = await db
      .select({
        comment: comments,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatar: users.avatar,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.authorId, users.id))
      .where(and(eq(comments.postId, post.post.id), eq(comments.isApproved, true)))
      .orderBy(comments.createdAt);
    
    // Increment view count
    await db
      .update(posts)
      .set({ viewCount: sql`${posts.viewCount} + 1` })
      .where(eq(posts.id, post.post.id));
    
    // Track analytics
    await db.insert(analytics).values({
      postId: post.post.id,
      event: 'post_view',
      ipAddress: c.req.header('x-forwarded-for') || c.req.header('remote-addr') || 'unknown',
      userAgent: c.req.header('user-agent') || 'unknown',
    });
    
    return c.json({
      success: true,
      data: {
        ...post,
        tags: postTagsData.map(pt => pt.tag),
        comments: commentsData,
      },
    });
  } catch (error) {
    console.error('Get post error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Create comment on post
blog.post('/post/:slug/comments', zValidator('json', createCommentSchema), async (c) => {
  try {
    const slug = c.req.param('slug');
    const commentData = c.req.valid('json');
    
    // Find post
    const post = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
    if (post.length === 0) {
      return c.json({ error: 'Post not found' }, 404);
    }
    
    // Create comment (requires approval by default)
    const newComment = await db.insert(comments).values({
      content: commentData.content,
      postId: post[0].id,
      parentId: commentData.parentId,
      authorName: commentData.authorName,
      authorEmail: commentData.authorEmail,
      isApproved: false, // Requires admin approval
    }).returning();
    
    // Increment comment count
    await db
      .update(posts)
      .set({ commentCount: sql`${posts.commentCount} + 1` })
      .where(eq(posts.id, post[0].id));
    
    return c.json({
      success: true,
      data: newComment[0],
      message: 'Comment submitted for approval',
    }, 201);
  } catch (error) {
    console.error('Create comment error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get categories (public)
blog.get('/categories', async (c) => {
  try {
    const categoriesData = await db
      .select()
      .from(categories)
      .orderBy(categories.name);
    
    return c.json({
      success: true,
      data: categoriesData,
    });
  } catch (error) {
    console.error('Get categories error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get tags (public)
blog.get('/tags', async (c) => {
  try {
    const tagsData = await db
      .select()
      .from(tags)
      .orderBy(desc(tags.postCount));
    
    return c.json({
      success: true,
      data: tagsData,
    });
  } catch (error) {
    console.error('Get tags error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Search posts (public)
blog.get('/search', zValidator('query', postQuerySchema), async (c) => {
  try {
    const query = c.req.valid('query');
    const { search } = query;
    
    if (!search) {
      return c.json({ error: 'Search query is required' }, 400);
    }
    
    // Full-text search in title and content
    const searchResults = await db
      .select({
        post: posts,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatar: users.avatar,
        },
        category: categories,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(
        and(
          eq(posts.status, 'published'),
          sql`${posts.title} ILIKE ${`%${search}%`} OR ${posts.content} ILIKE ${`%${search}%`} OR ${posts.excerpt} ILIKE ${`%${search}%`}`
        )
      )
      .orderBy(desc(posts.publishedAt))
      .limit(20);
    
    return c.json({
      success: true,
      data: searchResults,
    });
  } catch (error) {
    console.error('Search error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default blog;
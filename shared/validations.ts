import { z } from 'zod';

// User Validations
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be less than 30 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, hyphens, and underscores'),
  displayName: z.string()
    .min(2, 'Display name must be at least 2 characters')
    .max(50, 'Display name must be less than 50 characters'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
});

export const updateProfileSchema = z.object({
  displayName: z.string()
    .min(2, 'Display name must be at least 2 characters')
    .max(50, 'Display name must be less than 50 characters')
    .optional(),
  bio: z.string()
    .max(500, 'Bio must be less than 500 characters')
    .optional(),
  avatar: z.string().url('Invalid avatar URL').optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
});

// Post Validations
export const createPostSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  slug: z.string()
    .min(1, 'Slug is required')
    .max(200, 'Slug must be less than 200 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  content: z.string().min(1, 'Content is required'),
  excerpt: z.string()
    .max(500, 'Excerpt must be less than 500 characters')
    .optional(),
  coverImage: z.string().url('Invalid cover image URL').optional(),
  categoryId: z.string().uuid('Invalid category ID').optional(),
  tags: z.array(z.string()).optional().default([]),
  status: z.enum(['draft', 'published', 'scheduled', 'archived']).default('draft'),
  publishedAt: z.string().datetime().optional(),
  scheduledAt: z.string().datetime().optional(),
  seoTitle: z.string()
    .max(60, 'SEO title must be less than 60 characters')
    .optional(),
  seoDescription: z.string()
    .max(160, 'SEO description must be less than 160 characters')
    .optional(),
});

export const updatePostSchema = createPostSchema.partial();

// Category Validations
export const createCategorySchema = z.object({
  name: z.string()
    .min(1, 'Category name is required')
    .max(100, 'Category name must be less than 100 characters'),
  slug: z.string()
    .min(1, 'Slug is required')
    .max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  color: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Color must be a valid hex color')
    .optional(),
  parentId: z.string().uuid('Invalid parent category ID').optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

// Tag Validations
export const createTagSchema = z.object({
  name: z.string()
    .min(1, 'Tag name is required')
    .max(50, 'Tag name must be less than 50 characters'),
  slug: z.string()
    .min(1, 'Slug is required')
    .max(50, 'Slug must be less than 50 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  color: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Color must be a valid hex color')
    .optional(),
});

export const updateTagSchema = createTagSchema.partial();

// Comment Validations
export const createCommentSchema = z.object({
  content: z.string()
    .min(1, 'Comment content is required')
    .max(2000, 'Comment must be less than 2000 characters'),
  postId: z.string().uuid('Invalid post ID'),
  parentId: z.string().uuid('Invalid parent comment ID').optional(),
  authorName: z.string()
    .min(1, 'Author name is required')
    .max(100, 'Author name must be less than 100 characters')
    .optional(),
  authorEmail: z.string().email('Invalid email address').optional(),
});

export const updateCommentSchema = z.object({
  content: z.string()
    .min(1, 'Comment content is required')
    .max(2000, 'Comment must be less than 2000 characters'),
});

// Media Validations
export const uploadMediaSchema = z.object({
  filename: z.string().min(1, 'Filename is required'),
  mimeType: z.string().min(1, 'MIME type is required'),
  size: z.number().min(1, 'File size must be greater than 0'),
  alt: z.string()
    .max(200, 'Alt text must be less than 200 characters')
    .optional(),
  caption: z.string()
    .max(500, 'Caption must be less than 500 characters')
    .optional(),
});

// Newsletter Validations
export const subscribeNewsletterSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Settings Validations
export const updateSettingSchema = z.object({
  value: z.string().min(1, 'Setting value is required'),
});

// Query Validations
export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

export const postQuerySchema = paginationSchema.extend({
  search: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  tag: z.string().optional(),
  status: z.enum(['draft', 'published', 'scheduled', 'archived']).optional(),
  authorId: z.string().uuid().optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'publishedAt', 'viewCount', 'likeCount']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const userQuerySchema = paginationSchema.extend({
  search: z.string().optional(),
  role: z.enum(['admin', 'editor', 'author', 'subscriber']).optional(),
  isEmailVerified: z.coerce.boolean().optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'displayName']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Export all types
export type LoginSchema = z.infer<typeof loginSchema>;
export type RegisterSchema = z.infer<typeof registerSchema>;
export type UpdateProfileSchema = z.infer<typeof updateProfileSchema>;
export type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;
export type CreatePostSchema = z.infer<typeof createPostSchema>;
export type UpdatePostSchema = z.infer<typeof updatePostSchema>;
export type CreateCategorySchema = z.infer<typeof createCategorySchema>;
export type UpdateCategorySchema = z.infer<typeof updateCategorySchema>;
export type CreateTagSchema = z.infer<typeof createTagSchema>;
export type UpdateTagSchema = z.infer<typeof updateTagSchema>;
export type CreateCommentSchema = z.infer<typeof createCommentSchema>;
export type UpdateCommentSchema = z.infer<typeof updateCommentSchema>;
export type UploadMediaSchema = z.infer<typeof uploadMediaSchema>;
export type SubscribeNewsletterSchema = z.infer<typeof subscribeNewsletterSchema>;
export type UpdateSettingSchema = z.infer<typeof updateSettingSchema>;
export type PaginationSchema = z.infer<typeof paginationSchema>;
export type PostQuerySchema = z.infer<typeof postQuerySchema>;
export type UserQuerySchema = z.infer<typeof userQuerySchema>;
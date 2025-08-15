import { pgTable, text, timestamp, boolean, integer, pgEnum, uuid, varchar, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { createId } from '@paralleldrive/cuid2';

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'editor', 'author', 'subscriber']);
export const postStatusEnum = pgEnum('post_status', ['draft', 'published', 'scheduled', 'archived']);
export const settingTypeEnum = pgEnum('setting_type', ['string', 'number', 'boolean', 'json']);
export const analyticsEventEnum = pgEnum('analytics_event', ['page_view', 'post_view', 'post_like', 'comment_create', 'user_register', 'user_login']);

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: varchar('email', { length: 255 }).notNull().unique(),
  username: varchar('username', { length: 100 }).notNull().unique(),
  displayName: varchar('display_name', { length: 100 }).notNull(),
  passwordHash: text('password_hash').notNull(),
  avatar: text('avatar'),
  bio: text('bio'),
  role: userRoleEnum('role').notNull().default('subscriber'),
  isEmailVerified: boolean('is_email_verified').notNull().default(false),
  emailVerificationToken: text('email_verification_token'),
  passwordResetToken: text('password_reset_token'),
  passwordResetExpires: timestamp('password_reset_expires'),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  emailIdx: index('users_email_idx').on(table.email),
  usernameIdx: index('users_username_idx').on(table.username),
  roleIdx: index('users_role_idx').on(table.role),
}));

// Categories table
export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  description: text('description'),
  color: varchar('color', { length: 7 }),
  parentId: uuid('parent_id').references(() => categories.id),
  postCount: integer('post_count').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  slugIdx: index('categories_slug_idx').on(table.slug),
  parentIdx: index('categories_parent_idx').on(table.parentId),
}));

// Tags table
export const tags = pgTable('tags', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: varchar('name', { length: 50 }).notNull().unique(),
  slug: varchar('slug', { length: 50 }).notNull().unique(),
  color: varchar('color', { length: 7 }),
  postCount: integer('post_count').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  nameIdx: index('tags_name_idx').on(table.name),
  slugIdx: index('tags_slug_idx').on(table.slug),
}));

// Posts table
export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: varchar('title', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  content: text('content').notNull(),
  excerpt: text('excerpt'),
  coverImage: text('cover_image'),
  status: postStatusEnum('status').notNull().default('draft'),
  authorId: uuid('author_id').notNull().references(() => users.id),
  categoryId: uuid('category_id').references(() => categories.id),
  publishedAt: timestamp('published_at'),
  scheduledAt: timestamp('scheduled_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  viewCount: integer('view_count').notNull().default(0),
  likeCount: integer('like_count').notNull().default(0),
  commentCount: integer('comment_count').notNull().default(0),
  readingTime: integer('reading_time').notNull().default(1),
  seoTitle: varchar('seo_title', { length: 60 }),
  seoDescription: varchar('seo_description', { length: 160 }),
}, (table) => ({
  slugIdx: index('posts_slug_idx').on(table.slug),
  authorIdx: index('posts_author_idx').on(table.authorId),
  categoryIdx: index('posts_category_idx').on(table.categoryId),
  statusIdx: index('posts_status_idx').on(table.status),
  publishedIdx: index('posts_published_idx').on(table.publishedAt),
  viewsIdx: index('posts_views_idx').on(table.viewCount),
}));

// Post Tags junction table
export const postTags = pgTable('post_tags', {
  postId: uuid('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
  tagId: uuid('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, (table) => ({
  postIdx: index('post_tags_post_idx').on(table.postId),
  tagIdx: index('post_tags_tag_idx').on(table.tagId),
}));

// Comments table
export const comments = pgTable('comments', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  content: text('content').notNull(),
  postId: uuid('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
  authorId: uuid('author_id').references(() => users.id),
  authorName: varchar('author_name', { length: 100 }),
  authorEmail: varchar('author_email', { length: 255 }),
  parentId: uuid('parent_id').references(() => comments.id),
  isApproved: boolean('is_approved').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  postIdx: index('comments_post_idx').on(table.postId),
  authorIdx: index('comments_author_idx').on(table.authorId),
  parentIdx: index('comments_parent_idx').on(table.parentId),
  approvedIdx: index('comments_approved_idx').on(table.isApproved),
}));

// Media table
export const media = pgTable('media', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  filename: varchar('filename', { length: 255 }).notNull(),
  originalName: varchar('original_name', { length: 255 }).notNull(),
  mimeType: varchar('mime_type', { length: 100 }).notNull(),
  size: integer('size').notNull(),
  url: text('url').notNull(),
  alt: varchar('alt', { length: 200 }),
  caption: text('caption'),
  uploadedBy: uuid('uploaded_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  filenameIdx: index('media_filename_idx').on(table.filename),
  uploaderIdx: index('media_uploader_idx').on(table.uploadedBy),
  mimeTypeIdx: index('media_mime_type_idx').on(table.mimeType),
}));

// Settings table
export const settings = pgTable('settings', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  key: varchar('key', { length: 100 }).notNull().unique(),
  value: text('value').notNull(),
  type: settingTypeEnum('type').notNull().default('string'),
  isPublic: boolean('is_public').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  keyIdx: index('settings_key_idx').on(table.key),
  publicIdx: index('settings_public_idx').on(table.isPublic),
}));

// Newsletter subscriptions table
export const newsletters = pgTable('newsletters', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: varchar('email', { length: 255 }).notNull().unique(),
  isSubscribed: boolean('is_subscribed').notNull().default(true),
  subscribedAt: timestamp('subscribed_at').notNull().defaultNow(),
  unsubscribedAt: timestamp('unsubscribed_at'),
  verificationToken: text('verification_token'),
  isVerified: boolean('is_verified').notNull().default(false),
}, (table) => ({
  emailIdx: index('newsletters_email_idx').on(table.email),
  subscribedIdx: index('newsletters_subscribed_idx').on(table.isSubscribed),
}));

// Analytics table
export const analytics = pgTable('analytics', {
  id: uuid('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  postId: uuid('post_id').references(() => posts.id),
  userId: uuid('user_id').references(() => users.id),
  event: analyticsEventEnum('event').notNull(),
  metadata: text('metadata'),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  postIdx: index('analytics_post_idx').on(table.postId),
  userIdx: index('analytics_user_idx').on(table.userId),
  eventIdx: index('analytics_event_idx').on(table.event),
  dateIdx: index('analytics_date_idx').on(table.createdAt),
}));

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
  comments: many(comments),
  media: many(media),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
  }),
  children: many(categories),
  posts: many(posts),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  postTags: many(postTags),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [posts.categoryId],
    references: [categories.id],
  }),
  comments: many(comments),
  postTags: many(postTags),
  analytics: many(analytics),
}));

export const postTagsRelations = relations(postTags, ({ one }) => ({
  post: one(posts, {
    fields: [postTags.postId],
    references: [posts.id],
  }),
  tag: one(tags, {
    fields: [postTags.tagId],
    references: [tags.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  post: one(posts, {
    fields: [comments.postId],
    references: [posts.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
  }),
  children: many(comments),
}));

export const mediaRelations = relations(media, ({ one }) => ({
  uploader: one(users, {
    fields: [media.uploadedBy],
    references: [users.id],
  }),
}));

export const analyticsRelations = relations(analytics, ({ one }) => ({
  post: one(posts, {
    fields: [analytics.postId],
    references: [posts.id],
  }),
  user: one(users, {
    fields: [analytics.userId],
    references: [users.id],
  }),
}));
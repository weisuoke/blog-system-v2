# Blog System API Documentation

## Overview

This document describes the REST API endpoints for the Blog System v2. The API is built with Hono.js and provides endpoints for authentication, blog management, user profiles, and administrative functions.

## Base URL

```
http://localhost:8000/api
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow a consistent format:

```json
{
  "success": true,
  "data": {},
  "message": "Optional message",
  "error": "Error message if success is false"
}
```

Paginated responses include additional pagination metadata:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

## Endpoints

### Authentication (`/api/auth`)

#### POST `/auth/register`
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "displayName": "John Doe",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "username": "johndoe",
      "displayName": "John Doe",
      "role": "subscriber"
    },
    "token": "jwt-token"
  }
}
```

#### POST `/auth/login`
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { /* user object */ },
    "token": "jwt-token"
  }
}
```

#### GET `/auth/me`
Get current authenticated user information. **(Protected)**

#### POST `/auth/logout`
Logout current user. **(Protected)**

### Blog (`/api/blog`)

#### GET `/blog/`
Get all published blog posts with optional filtering and pagination.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10, max: 100)
- `search` (string): Search in title and content
- `categoryId` (uuid): Filter by category
- `tag` (string): Filter by tag slug
- `sortBy` (string): Sort field (createdAt, publishedAt, viewCount, likeCount)
- `sortOrder` (string): Sort direction (asc, desc)

#### GET `/blog/post/:slug`
Get a single blog post by slug.

**Response includes:**
- Post data with author and category info
- Post tags
- Approved comments
- Increments view count

#### POST `/blog/post/:slug/comments`
Create a comment on a blog post.

**Request Body:**
```json
{
  "content": "Great article!",
  "parentId": "uuid", // Optional for replies
  "authorName": "John Doe", // Required for anonymous comments
  "authorEmail": "john@example.com" // Required for anonymous comments
}
```

#### GET `/blog/categories`
Get all categories.

#### GET `/blog/tags`
Get all tags ordered by post count.

#### GET `/blog/search`
Search blog posts.

**Query Parameters:**
- `search` (string): Search query (required)

### Users (`/api/user`)

#### GET `/user/:username`
Get public user profile and their published posts.

#### PUT `/user/profile`
Update current user profile. **(Protected)**

**Request Body:**
```json
{
  "displayName": "New Display Name",
  "bio": "User bio",
  "avatar": "https://example.com/avatar.jpg"
}
```

#### PUT `/user/password`
Change current user password. **(Protected)**

**Request Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}
```

#### GET `/user/stats`
Get current user statistics. **(Protected)**

### Admin (`/api/admin`)

All admin endpoints require admin or appropriate role permissions.

#### GET `/admin/dashboard`
Get dashboard statistics. **(Protected - Admin)**

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalPosts": 100,
      "totalUsers": 50,
      "totalComments": 200,
      "publishedPosts": 80
    },
    "recentPosts": [],
    "pendingComments": []
  }
}
```

#### GET `/admin/posts`
Get all posts for management. **(Protected - Admin/Editor)**

#### POST `/admin/posts`
Create a new blog post. **(Protected - Admin/Editor/Author)**

#### GET `/admin/users`
Get all users for management. **(Protected - Admin)**

#### GET `/admin/comments`
Get all comments for management. **(Protected - Admin/Editor)**

#### PUT `/admin/comments/:id/approve`
Approve a comment. **(Protected - Admin/Editor)**

#### GET `/admin/settings`
Get site settings. **(Protected - Admin)**

#### PUT `/admin/settings/:key`
Update a site setting. **(Protected - Admin)**

**Request Body:**
```json
{
  "value": "new-setting-value"
}
```

## User Roles

- **subscriber**: Can view content and comment
- **author**: Can create and manage own posts
- **editor**: Can create posts and manage others' posts and comments
- **admin**: Full access to all features and settings

## Error Codes

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate-limited to prevent abuse:
- Authentication endpoints: 5 requests per minute
- General endpoints: 100 requests per minute
- Admin endpoints: 200 requests per minute

## Validation

All request data is validated using Zod schemas. Validation errors return detailed error messages indicating which fields are invalid and why.

## File Uploads

File uploads are handled through separate media endpoints (to be documented in future versions).

## Webhooks

Webhook support for external integrations (to be documented in future versions).
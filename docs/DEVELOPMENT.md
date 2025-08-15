# Development Guide

## Getting Started

### Prerequisites

- Node.js 18 or higher
- PostgreSQL 12 or higher
- Git

### Initial Setup

1. **Clone the repository:**
```bash
git clone <repository-url>
cd blog-system-v2
```

2. **Install dependencies:**
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install shared dependencies
cd ../shared
npm install
```

3. **Set up environment variables:**
```bash
# Copy example environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

4. **Update environment variables with your local settings**

5. **Start PostgreSQL database:**
```bash
# Using Docker (recommended)
docker run --name postgres-blog \
  -e POSTGRES_DB=blog_system_v2 \
  -e POSTGRES_USER=blog_user \
  -e POSTGRES_PASSWORD=blog_password \
  -p 5432:5432 \
  -d postgres:16-alpine
```

6. **Run database migrations:**
```bash
cd backend
npm run db:migrate
```

7. **Start development servers:**
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

8. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Health Check: http://localhost:8000/health

## Development Workflow

### Project Structure

```
blog-system-v2/
├── frontend/           # Next.js frontend application
│   ├── src/
│   │   ├── app/       # Next.js app router pages
│   │   ├── components/# React components
│   │   ├── lib/       # Utility functions
│   │   └── hooks/     # Custom React hooks
│   ├── public/        # Static assets
│   └── package.json
├── backend/           # Hono.js backend API
│   ├── src/
│   │   ├── routes/    # API route handlers
│   │   ├── db/        # Database schema and connection
│   │   ├── middleware/# Custom middleware
│   │   ├── services/  # Business logic
│   │   └── utils/     # Utility functions
│   ├── drizzle/       # Database migrations
│   └── package.json
├── shared/            # Shared types and utilities
│   ├── types.ts       # TypeScript type definitions
│   ├── validations.ts # Zod validation schemas
│   └── utils.ts       # Shared utility functions
├── database/          # Database initialization
├── docker/            # Docker configurations
└── docs/              # Documentation
```

### Code Style and Standards

#### TypeScript

- Use strict TypeScript configuration
- Define proper types for all data structures
- Avoid `any` type unless absolutely necessary
- Use meaningful variable and function names

#### React/Next.js (Frontend)

- Use functional components with hooks
- Implement proper error boundaries
- Follow React best practices for performance
- Use TypeScript for all components and pages

#### Hono.js (Backend)

- Follow RESTful API design principles
- Implement proper error handling
- Use Zod for request validation
- Write descriptive API documentation

### Database Development

#### Schema Changes

1. **Create migration:**
```bash
cd backend
npm run db:generate
```

2. **Review generated migration files in `drizzle/` directory**

3. **Apply migration:**
```bash
npm run db:migrate
```

4. **Update TypeScript types if needed**

#### Database Tools

- **Drizzle Studio:** Visual database browser
```bash
cd backend
npm run db:studio
# Access at http://localhost:4983
```

- **Direct SQL access:**
```bash
psql postgresql://blog_user:blog_password@localhost:5432/blog_system_v2
```

### Testing

#### Backend Testing

```bash
cd backend
npm test
```

#### Frontend Testing

```bash
cd frontend
npm test
```

#### Integration Testing

```bash
# Run all tests
npm run test:all
```

### API Development

#### Adding New Endpoints

1. **Define validation schemas in `shared/validations.ts`**
2. **Add route handler in appropriate `backend/src/routes/` file**
3. **Update API documentation in `docs/API.md`**
4. **Test the endpoint using:**
   - Postman/Insomnia
   - curl commands
   - Frontend integration

#### Example: Adding a New Endpoint

```typescript
// shared/validations.ts
export const createExampleSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
});

// backend/src/routes/example.ts
import { zValidator } from '@hono/zod-validator';
import { createExampleSchema } from '../../../shared/validations.js';

app.post('/example', zValidator('json', createExampleSchema), async (c) => {
  const data = c.req.valid('json');
  // Implementation here
  return c.json({ success: true, data });
});
```

### Frontend Development

#### Component Development

- Create reusable components in `src/components/`
- Use TypeScript interfaces for props
- Implement proper loading and error states
- Follow accessibility best practices

#### State Management

- Use React hooks for local state
- Consider Zustand or Redux Toolkit for global state
- Implement proper data fetching patterns

#### Styling

- Use Tailwind CSS for styling
- Create consistent design system
- Implement responsive design
- Follow mobile-first approach

### Environment Variables

#### Backend Environment Variables

```env
NODE_ENV=development
PORT=8000
DATABASE_URL=postgresql://blog_user:blog_password@localhost:5432/blog_system_v2
REDIS_URL=redis://localhost:6379
JWT_SECRET=development-secret-key
FRONTEND_URL=http://localhost:3000
```

#### Frontend Environment Variables

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=development-nextauth-secret
DATABASE_URL=postgresql://blog_user:blog_password@localhost:5432/blog_system_v2
```

### Debugging

#### Backend Debugging

- Use console.log for simple debugging
- Implement proper error logging
- Use debugger statements and IDE debugging
- Monitor database queries with Drizzle logging

#### Frontend Debugging

- React Developer Tools browser extension
- Next.js built-in debugging features
- Browser developer tools
- Network tab for API debugging

### Performance Optimization

#### Backend Performance

- Implement database query optimization
- Use connection pooling
- Add response caching
- Monitor API response times

#### Frontend Performance

- Optimize bundle size
- Implement lazy loading
- Use Next.js image optimization
- Minimize re-renders

### Common Development Tasks

#### Adding a New Feature

1. **Plan the feature requirements**
2. **Design database schema changes if needed**
3. **Create/update shared types and validations**
4. **Implement backend API endpoints**
5. **Create frontend components and pages**
6. **Add proper error handling and loading states**
7. **Write tests**
8. **Update documentation**

#### Updating Dependencies

```bash
# Check for outdated packages
npm outdated

# Update specific package
npm update package-name

# Update all packages (be careful)
npm update
```

#### Database Reset (Development Only)

```bash
# Drop and recreate database
dropdb blog_system_v2
createdb blog_system_v2

# Run migrations
cd backend
npm run db:migrate
```

### Git Workflow

#### Commit Message Convention

```
type(scope): description

feat(auth): add password reset functionality
fix(blog): resolve pagination bug
docs(api): update authentication endpoints
style(ui): improve responsive design
refactor(db): optimize query performance
```

#### Branch Naming

- `feature/feature-name`
- `fix/bug-description`
- `hotfix/urgent-fix`
- `docs/documentation-update`

### Troubleshooting

#### Common Issues

1. **Database connection errors:**
   - Verify PostgreSQL is running
   - Check connection string format
   - Ensure database exists

2. **TypeScript errors:**
   - Clear TypeScript cache
   - Restart TypeScript service in IDE
   - Check for missing type definitions

3. **Build errors:**
   - Clear node_modules and reinstall
   - Check for conflicting dependencies
   - Verify environment variables

4. **CORS errors:**
   - Check CORS configuration in backend
   - Verify frontend and backend URLs match

#### Getting Help

- Check existing documentation
- Look for similar issues in the codebase
- Ask team members for assistance
- Create detailed bug reports with reproduction steps
# Blog System V2

A modern, full-featured blog system built with Next.js, Hono.js, and PostgreSQL.

## Tech Stack

- **Frontend**: Next.js 14+ with TypeScript and Tailwind CSS
- **Backend**: Hono.js with Bun runtime
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: NextAuth.js
- **File Storage**: Local + S3 compatible
- **Caching**: Redis
- **Containerization**: Docker

## Project Structure

```
blog-system-v2/
├── frontend/          # Next.js frontend application
├── backend/           # Hono.js/Bun API server
├── shared/            # Shared types, utilities, validations
├── database/          # Database migrations, seeds, schemas
├── docker/            # Docker configurations
├── docs/              # API documentation
└── scripts/           # Build and deployment scripts
```

## Features

- ✅ Content Management (Posts, Pages, Drafts, Scheduling)
- ✅ User Management (Authentication, Roles, Profiles)
- ✅ Media Management (Upload, Optimization, CDN)
- ✅ Comments & Social Features
- ✅ SEO Optimization
- ✅ Admin Dashboard
- ✅ Search & Filtering
- ✅ Email Newsletters
- ✅ Internationalization
- ✅ Performance Optimization

## Quick Start

### Automated Setup (Recommended)

```bash
git clone <repository-url>
cd blog-system-v2
./scripts/setup.sh
./scripts/dev.sh
```

### Manual Setup

1. **Prerequisites:**
   - Node.js 18+
   - PostgreSQL 12+

2. **Clone and Install:**
```bash
git clone <repository-url>
cd blog-system-v2

# Install dependencies
cd backend && npm install
cd ../frontend && npm install
cd ../shared && npm install
```

3. **Database Setup:**
```bash
# Create database
createdb blog_system_v2

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Run migrations
cd backend && npm run db:migrate
```

4. **Start Development Servers:**
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend  
cd frontend && npm run dev
```

5. **Access Application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - Health Check: http://localhost:8000/health

### Docker Setup (Alternative)

```bash
docker-compose up -d
```

## Documentation

- [API Documentation](docs/API.md)
- [Development Guide](docs/DEVELOPMENT.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## Architecture Overview

The system follows a modern, scalable architecture:

- **Frontend (Next.js 14)**: Server-side rendering, App Router, TypeScript
- **Backend (Hono.js)**: Fast, lightweight API with Node.js runtime
- **Database (PostgreSQL)**: Robust relational database with Drizzle ORM
- **Shared Package**: Common types, validations, and utilities
- **Docker**: Containerized deployment for all environments

## Key Features Implemented

### ✅ Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Editor, Author, Subscriber)
- User registration and login
- Password reset functionality

### ✅ Content Management
- Rich text editor for post creation
- Draft and scheduling system
- Categories and tags
- SEO optimization (meta tags, sitemaps)
- Media upload and management

### ✅ Social Features
- Threaded comments system
- Like/reaction system
- Social sharing
- User profiles

### ✅ Admin Dashboard
- Analytics and statistics
- User management
- Content moderation
- Site settings

### ✅ Performance & Scalability
- Database query optimization
- Caching with Redis
- Image optimization
- CDN integration ready

## Tech Stack Details

| Component | Technology | Purpose |
|-----------|------------|---------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS | Modern React framework with SSR |
| Backend | Hono.js, Node.js | Lightweight, fast API server |
| Database | PostgreSQL, Drizzle ORM | Reliable relational database |
| Auth | NextAuth.js, JWT | Secure authentication system |
| Validation | Zod | Type-safe runtime validation |
| Styling | Tailwind CSS | Utility-first CSS framework |
| Containerization | Docker, Docker Compose | Consistent deployment environments |

## Development Workflow

1. **Feature Development**: Create feature branch, implement changes
2. **Testing**: Write and run tests for new features
3. **Code Review**: Submit PR for team review
4. **Deployment**: Automated deployment on merge to main

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## Roadmap

- [ ] Real-time notifications
- [ ] Advanced search with Elasticsearch
- [ ] Multi-language support
- [ ] Email newsletter system
- [ ] Analytics dashboard
- [ ] Mobile app API

## Support

For questions and support:
- Check the [documentation](docs/)
- Create an issue on GitHub
- Contact the development team

## License

MIT License - see [LICENSE](LICENSE) file for details
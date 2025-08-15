# Deployment Guide

## Overview

This guide covers deploying the Blog System v2 to various environments including development, staging, and production.

## Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- Redis 6+ (optional, for caching)
- Docker and Docker Compose (for containerized deployment)

## Environment Setup

### 1. Database Setup

**PostgreSQL:**
```sql
CREATE DATABASE blog_system_v2;
CREATE USER blog_user WITH PASSWORD 'your-secure-password';
GRANT ALL PRIVILEGES ON DATABASE blog_system_v2 TO blog_user;
```

**Redis (Optional):**
Redis is used for session storage and caching. If not available, the system will work without it but with reduced performance.

### 2. Environment Variables

Create `.env` files in both `frontend` and `backend` directories based on the provided `.env.example` files.

**Backend (.env):**
```env
NODE_ENV=production
PORT=8000
DATABASE_URL=postgresql://blog_user:password@localhost:5432/blog_system_v2
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-very-secure-jwt-secret-key
FRONTEND_URL=https://yourdomain.com
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=your-very-secure-nextauth-secret-key
DATABASE_URL=postgresql://blog_user:password@localhost:5432/blog_system_v2
```

## Deployment Options

### Option 1: Docker Deployment (Recommended)

1. **Clone the repository:**
```bash
git clone <repository-url>
cd blog-system-v2
```

2. **Update environment variables in `docker-compose.yml`**

3. **Build and start services:**
```bash
docker-compose up -d
```

4. **Run database migrations:**
```bash
docker-compose exec backend npm run db:migrate
```

5. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Database Admin (Adminer): http://localhost:8080

### Option 2: Manual Deployment

#### Backend Deployment

1. **Install dependencies:**
```bash
cd backend
npm ci --production
```

2. **Build the application:**
```bash
npm run build
```

3. **Run database migrations:**
```bash
npm run db:migrate
```

4. **Start the server:**
```bash
npm start
```

#### Frontend Deployment

1. **Install dependencies:**
```bash
cd frontend
npm ci --production
```

2. **Build the application:**
```bash
npm run build
```

3. **Start the server:**
```bash
npm start
```

### Option 3: Cloud Platform Deployment

#### Vercel (Frontend)

1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on git push

#### Railway/Heroku (Backend)

1. Create new app on platform
2. Connect repository
3. Set environment variables
4. Deploy

#### Database Hosting

**Recommended cloud PostgreSQL providers:**
- Neon
- Supabase
- PlanetScale
- Railway PostgreSQL
- AWS RDS
- Google Cloud SQL

## Production Optimizations

### 1. Security

**Environment Variables:**
- Use strong, unique secrets for JWT and NextAuth
- Enable HTTPS in production
- Set secure CORS origins
- Use environment variables for all sensitive data

**Database:**
- Use connection pooling
- Enable SSL connections
- Regular backups
- Monitor for suspicious activity

### 2. Performance

**Backend:**
- Enable Redis caching
- Use CDN for static assets
- Implement rate limiting
- Database query optimization
- Enable compression

**Frontend:**
- Enable Next.js production optimizations
- Use image optimization
- Implement lazy loading
- Set up CDN
- Enable caching headers

### 3. Monitoring

**Application Monitoring:**
- Set up error tracking (Sentry, Bugsnag)
- Monitor API performance
- Set up uptime monitoring
- Log aggregation

**Infrastructure Monitoring:**
- Database performance monitoring
- Server resource monitoring
- CDN performance tracking

## SSL Certificate Setup

### Let's Encrypt with Nginx

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /api {
        proxy_pass http://localhost:8000/api;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Backup Strategy

### Database Backups

**Daily automated backup:**
```bash
#!/bin/bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
# Upload to cloud storage
aws s3 cp backup_*.sql s3://your-backup-bucket/
```

### File Backups

- Back up uploaded media files
- Back up environment configuration
- Version control all code changes

## Scaling Considerations

### Horizontal Scaling

- Use load balancer for multiple backend instances
- Implement sticky sessions or stateless authentication
- Use Redis for shared session storage
- Database read replicas for improved performance

### Vertical Scaling

- Monitor resource usage
- Scale database resources as needed
- Increase server capacity based on traffic patterns

## Troubleshooting

### Common Issues

1. **Database connection errors:**
   - Check DATABASE_URL format
   - Verify database server is running
   - Check firewall settings

2. **Build failures:**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Verify all environment variables are set

3. **Performance issues:**
   - Enable database query logging
   - Monitor slow queries
   - Check Redis connection
   - Analyze bundle size

### Logs

**Backend logs location:**
- Development: Console output
- Production: `/var/log/blog-backend/`

**Frontend logs:**
- Browser console for client-side issues
- Server logs for SSR issues

## Maintenance

### Regular Tasks

- Update dependencies monthly
- Monitor security advisories
- Perform database maintenance
- Review and rotate secrets annually
- Monitor disk space usage
- Update SSL certificates before expiry

### Updates

1. Test updates in staging environment
2. Create database backup before updates
3. Deploy during low-traffic periods
4. Monitor application after deployment
5. Be prepared to rollback if issues occur
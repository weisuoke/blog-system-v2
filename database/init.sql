-- Initialize database with extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enable full text search
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Create initial settings
INSERT INTO settings (key, value, type, is_public) VALUES 
('site_title', 'My Blog', 'string', true),
('site_description', 'A modern blog built with Next.js and Hono.js', 'string', true),
('site_url', 'http://localhost:3000', 'string', true),
('posts_per_page', '10', 'number', true),
('allow_comments', 'true', 'boolean', true),
('require_comment_approval', 'true', 'boolean', false),
('email_from', 'noreply@localhost', 'string', false),
('smtp_host', '', 'string', false),
('smtp_port', '587', 'number', false),
('smtp_user', '', 'string', false),
('smtp_password', '', 'string', false)
ON CONFLICT (key) DO NOTHING;
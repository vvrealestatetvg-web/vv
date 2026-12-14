# Deployment, Database Backup & Custom Domain Guide — V.V Real Estate

## 1. Railway Production Deployment

1. Create a new Railway project and provision a **MySQL** service.
2. Add two GitHub-connected services:
   - **Backend service** (Root Directory: `backend`, uses `backend/Dockerfile` and `backend/railway.toml`).
   - **Frontend service** (Root Directory: `frontend`, uses `frontend/Dockerfile` and `frontend/railway.toml`).
3. Configure Backend environment variables in Railway:
   - `SPRING_PROFILES_ACTIVE=prod`
   - `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD` (linked from Railway MySQL variables)
   - `JWT_SECRET` (minimum 64 random characters)
   - `COOKIE_SECURE=true`
   - `COOKIE_SAME_SITE=None` (if frontend and backend are on different domains) or `Lax` (if behind the same custom domain/reverse proxy)
   - `ALLOWED_ORIGINS=https://your-domain.com`
   - `APP_PUBLIC_BASE_URL=https://your-domain.com`
   - `ADMIN_INIT_USERNAME` and `ADMIN_INIT_PASSWORD` (for initial startup only; remove `ADMIN_INIT_PASSWORD` after first login)
4. Configure Frontend environment / build variables:
   - `VITE_API_BASE_URL=https://your-backend-domain/api` (or `/api` if proxied under the same domain)
   - `VITE_SITE_URL=https://your-domain.com`

## 2. Database Migrations (Flyway)

Flyway runs automatically on backend startup from `backend/src/main/resources/db/migration/`:
- `V1__init_schema.sql`: Creates all 14 normalized tables, foreign keys, unique constraints, and indexes.
- `V2__seed_data.sql`: Seeds confirmed V.V Real Estate business information, working hours, service areas, services, and budget ranges.

Never edit an already-applied migration file in production; add `V3__...sql` for future schema changes.

## 3. MySQL Backup & Restore

### Backup
```bash
mysqldump -h <HOST> -P <PORT> -u <USER> -p --single-transaction --routines --triggers vv_real_estate > vv_backup_$(date +%Y%m%d_%H%M%S).sql
```

### Restore
```bash
mysql -h <HOST> -P <PORT> -u <USER> -p vv_real_estate < vv_backup_YYYYMMDD_HHMMSS.sql
```

## 4. Custom Domain & HTTPS

1. Point your domain (`vvrealestate.in` or `www.vvrealestate.in`) CNAME/A record to your Railway frontend domain (or Cloudflare / Nginx reverse proxy).
2. Enable automatic TLS/SSL in Railway.
3. Update `ALLOWED_ORIGINS`, `APP_PUBLIC_BASE_URL`, `VITE_SITE_URL`, and `frontend/public/sitemap.xml` to use your production HTTPS domain.

# GetKnowledge - Pre-Deployment Checklist

Use this checklist to ensure everything is ready for production deployment.

---

## 📋 Pre-Deployment Requirements

### DigitalOcean Account & Infrastructure
- [ ] DigitalOcean account created and verified
- [ ] Payment method added to account
- [ ] API token generated (`Settings → API`)
- [ ] doctl CLI installed and authenticated
- [ ] Project created in DigitalOcean (or using default)

### Domain & DNS
- [ ] Custom domain registered (or will use *.ondigitalocean.app)
- [ ] Domain registrar account access
- [ ] DNS records planned:
  - [ ] A record for main domain
  - [ ] CNAME record for API subdomain
  - [ ] MX records (for email, if applicable)

### GitHub Repository
- [ ] Repository created and code committed
- [ ] Repository is public (or DigitalOcean has access)
- [ ] GitHub account authenticated with DigitalOcean
- [ ] Correct branch selected (main/master)

---

## 🔧 Code & Configuration Files

### Required Files Present
- [ ] `app.yaml` - DigitalOcean App Platform config
- [ ] `.env.production` - Environment variables template
- [ ] `docker/Dockerfile` - Backend Docker config
- [ ] `deployment/migrate.sql` - Database migration script
- [ ] `backend/package.json` - With build & start scripts
- [ ] `backend/tsconfig.json` - TypeScript configuration
- [ ] `frontend/package.json` - With build script

### Backend Configuration
- [ ] `backend/server.ts` - Main server file configured
- [ ] Database connection uses environment variables
- [ ] CORS configured for production domain
- [ ] Error handling implemented
- [ ] Health check endpoint at `/health`
- [ ] Authentication middleware active
- [ ] Rate limiting configured (if applicable)

### Frontend Configuration
- [ ] `frontend/src/App.tsx` - Main app component
- [ ] API client uses `REACT_APP_API_URL` environment variable
- [ ] Build script in package.json: `"build": "react-scripts build"`
- [ ] Output directory is `build/`
- [ ] No hardcoded API URLs (uses environment variables)
- [ ] HTTPS enforced in production

### Database Schema
- [ ] `deployment/migrate.sql` contains:
  - [ ] All required tables
  - [ ] Proper indexes for query performance
  - [ ] Foreign key relationships
  - [ ] Audit logging tables
  - [ ] Views for analytics

---

## 🔐 Security & Secrets Management

### Environment Variables
- [ ] All secrets generated and stored securely:
  - [ ] JWT_SECRET (32-char hex)
  - [ ] SESSION_SECRET (32-char hex)
  - [ ] DB_PASSWORD (strong password)
  - [ ] ADMIN_PASSWORD (temporary admin password)
- [ ] `.env.production` file NOT committed to Git
- [ ] `.env.production` added to `.gitignore`
- [ ] Secrets stored in DigitalOcean App Platform console
- [ ] No secrets in `app.yaml` file

### Code Security
- [ ] SQL injection prevention (using parameterized queries)
- [ ] XSS protection enabled
- [ ] CSRF protection configured
- [ ] Password hashing using bcrypt
- [ ] JWT tokens properly signed and verified
- [ ] API authentication middleware implemented
- [ ] Rate limiting configured for login endpoints

### SSL/TLS
- [ ] Let's Encrypt SSL configured
- [ ] HTTPS forced (HTTP → HTTPS redirect)
- [ ] Certificate auto-renewal enabled
- [ ] HSTS headers configured (if applicable)

---

## 💾 Database Preparation

### PostgreSQL Cluster Setup
- [ ] DigitalOcean Managed PostgreSQL cluster created
- [ ] Cluster region selected (NYC3, SFO3, LON1, etc.)
- [ ] Cluster size appropriate for load (db-s-2vcpu-4gb minimum)
- [ ] 3-node cluster for high availability
- [ ] Backups enabled (daily, 30-day retention)
- [ ] Automated failover enabled

### Database Configuration
- [ ] Database name: `getknowledge_prod`
- [ ] Database user: `getknowledge_user`
- [ ] Database password: Strong, 32+ characters
- [ ] Connection string obtained and saved
- [ ] Connection pooling configured (if needed)
- [ ] ICMP ping enabled for health checks

### Migration Readiness
- [ ] Migration script reviewed (`deployment/migrate.sql`)
- [ ] All SQL syntax valid
- [ ] Indexes optimized for expected queries
- [ ] Views created for analytics
- [ ] Triggers for audit logging functional

---

## 📝 API & Backend Validation

### Endpoints Configuration
- [ ] All admin routes configured in `backend/routes/adminRoutes.ts`
- [ ] Authentication routes working:
  - [ ] POST `/api/admin/auth/login`
  - [ ] GET `/api/admin/auth/me`
  - [ ] POST `/api/admin/auth/logout`
- [ ] Dashboard endpoints working
- [ ] User management endpoints working
- [ ] Content management endpoints working
- [ ] Revenue/subscription endpoints working
- [ ] Error handling returns proper HTTP status codes

### API Validation
- [ ] Input validation implemented
- [ ] Output serialization correct
- [ ] Error messages don't expose sensitive data
- [ ] Response times acceptable (<500ms)
- [ ] Pagination implemented for list endpoints
- [ ] Sorting and filtering implemented

### Health Checks
- [ ] Health check endpoint at `/health` returns JSON
- [ ] Database connection tested
- [ ] Dependencies check for availability

---

## 🎨 Frontend Validation

### Build Process
- [ ] Frontend builds without errors: `npm run build`
- [ ] Build output in `frontend/build/` directory
- [ ] No console errors during build
- [ ] No console warnings (or documented)
- [ ] Bundle size reasonable for production

### Runtime Configuration
- [ ] API URLs use environment variables
- [ ] Environment variables injected at build time
- [ ] App works with production API domain
- [ ] Login flow tested and working
- [ ] All pages load correctly
- [ ] No hardcoded localhost references

### Browser Compatibility
- [ ] Works in Chrome (latest)
- [ ] Works in Firefox (latest)
- [ ] Works in Safari (latest)
- [ ] Works on iOS Safari (if applicable)
- [ ] Responsive design tested on mobiledimensions

---

## 📋 Deployment Configuration (app.yaml)

### Backend Service
- [ ] Service name: `api`
- [ ] GitHub repo: Correct repository
- [ ] Build command: `npm install && npm run build`
- [ ] Run command: `npm start`
- [ ] HTTP port: `5000`
- [ ] Source directory: `backend/`
- [ ] Node.js version: `20` or later
- [ ] Auto-scaling: `min_instance_count: 1`, `max_instance_count: 3`
- [ ] Instance size: `basic-s` (starting point)
- [ ] All environment variables defined
- [ ] Health check endpoint configured
- [ ] CORS origins configured for production domain

### Frontend Service
- [ ] Service name: `web`
- [ ] GitHub repo: Correct repository
- [ ] Build command: `npm install && npm run build`
- [ ] Source directory: `frontend/`
- [ ] Static site output: `frontend/build/`
- [ ] Environment variables defined (REACT_APP_*)

### Database Configuration
- [ ] Database engine: PostgreSQL
- [ ] Database version: `15`
- [ ] Database name: `getknowledge_prod`
- [ ] Database user: `getknowledge_user`
- [ ] Production flag: `true`
- [ ] Backups configured
- [ ] Region matches app platform region

### Domain Configuration
- [ ] Primary domain: `getknowledge.your-domain.com`
- [ ] API subdomain: `api.getknowledge.your-domain.com` (if separate)
- [ ] DNS configuration prepared

---

## 🚀 Pre-Launch Verification

### Local Testing
- [ ] Backend starts locally: `npm run dev` (backend directory)
- [ ] Frontend starts locally: `npm start` (frontend directory)
- [ ] Local database connection works
- [ ] Can login with test admin credentials
- [ ] All core features tested
- [ ] No errors in browser console
- [ ] No errors in server logs

### Docker Testing (Optional)
- [ ] Backend Docker image builds: `docker build -f docker/Dockerfile`
- [ ] Docker image runs successfully
- [ ] Health check works in Docker container
- [ ] Database connection works in Docker

### Git Setup
- [ ] All files committed: `git status` (should be clean)
- [ ] Latest version pushed to main branch
- [ ] No uncommitted secrets in working directory
- [ ] `.gitignore` includes `.env*` files

---

## 📊 Monitoring & Alerting Setup

### DigitalOcean Monitoring
- [ ] App Platform monitoring enabled
- [ ] Database monitoring enabled
- [ ] CPU threshold alerts configured (>80%)
- [ ] Memory threshold alerts configured (>80%)
- [ ] HTTP 5xx error alerts configured
- [ ] Low disk space alerts configured

### External Monitoring (Optional)
- [ ] Datadog account created (if using)
- [ ] API key generated
- [ ] APM agent configured
- [ ] Log collection configured
- [ ] Alerts created for critical errors

### Log Aggregation
- [ ] DigitalOcean app logs accessible
- [ ] Database logs accessible
- [ ] Log retention configured
- [ ] Search/filtering tested

---

## 📧 Communication & Documentation

### Team Communication
- [ ] Team informed of deployment date/time
- [ ] Maintenance window communicated (if needed)
- [ ] Rollback plan documented
- [ ] Escalation contacts identified

### Documentation
- [ ] Deployment guide completed
- [ ] Runbook created for common issues
- [ ] Database backup/restore procedure documented
- [ ] Monitoring dashboards created
- [ ] Access credentials securely stored

---

## 🔍 Final Pre-Deployment Review

### Code Review
- [ ] Code reviewed for production readiness
- [ ] No debug statements left in code
- [ ] No console.log statements in production code
- [ ] Error logging properly configured
- [ ] Performance optimizations applied

### Architecture Review
- [ ] Scaling strategy defined
- [ ] Failover procedures tested
- [ ] Disaster recovery plan in place
- [ ] Backup retention policy defined

### Security Review
- [ ] All secrets in environment variables (not code)
- [ ] HTTPS enforced everywhere
- [ ] SSL certificate validation enabled
- [ ] Authentication required for sensitive endpoints
- [ ] Authorization checks implemented
- [ ] SQL injection prevention confirmed
- [ ] CORS properly configured

---

## ✅ Ready to Deploy?

**All items checked?** Proceed to [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

**Issues found?** Address them before deploying.

**Questions?** See [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## Post-Deployment Verification

After deployment, verify:

- [ ] App is accessible at `https://getknowledge.your-domain.com`
- [ ] Backend API responds at `https://api.getknowledge.your-domain.com/health`
- [ ] Database connection is working
- [ ] Can login with admin credentials
- [ ] SSL certificate is valid (no warnings)
- [ ] Monitoring dashboards show healthy status
- [ ] No errors in application logs

---

**Deployment Checklist Version**: 1.0.0  
**Last Updated**: January 2024

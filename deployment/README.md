# GetKnowledge Production Deployment

Complete production-ready deployment setup for DigitalOcean App Platform.

---

## 📦 What's Included

This deployment package contains everything needed to deploy the GetKnowledge admin dashboard to production:

### Configuration Files
- **app.yaml** - DigitalOcean App Platform configuration for backend + frontend + database
- **.env.production** - Environment variables template for production
- **docker/Dockerfile** - Optimized Docker container for backend (optional)

### Database
- **deployment/migrate.sql** - Production database schema and migration script

### Documentation
- **deployment/DEPLOYMENT_GUIDE.md** - Step-by-step deployment instructions (START HERE)
- **deployment/SETUP_CHECKLIST.md** - Pre-deployment verification checklist
- **deployment/MONITORING.md** - Health checks and monitoring setup
- **deployment/TROUBLESHOOTING.md** - Common issues and solutions

### Scripts
- **scripts/deploy.sh** - Automated deployment script (optional)
- **nginx.conf** - Nginx reverse proxy configuration (optional, for advanced setups)

---

## 🚀 Quick Start (5 Steps)

### 1. **Read the Deployment Guide**
```bash
# Start here - complete step-by-step instructions
cat deployment/DEPLOYMENT_GUIDE.md
```

### 2. **Complete the Checklist**
```bash
# Ensure everything is ready before deploying
cat deployment/SETUP_CHECKLIST.md
```

### 3. **Configure Environment**
```bash
# Copy and fill in your production settings
cp .env.production .env.production.local
# Edit with your secure values:
nano .env.production.local
```

### 4. **Run Database Migration**
```bash
# Connect to your DigitalOcean PostgreSQL cluster and run:
psql "postgresql://user:password@host:25060/getknowledge_prod" < deployment/migrate.sql
```

### 5. **Deploy to DigitalOcean**
```bash
# Option A: Using automated script
chmod +x scripts/deploy.sh
./scripts/deploy.sh production

# Option B: Manual deployment via DigitalOcean console
# 1. Go to https://cloud.digitalocean.com/apps
# 2. Click "Create App"
# 3. Select GitHub repository
# 4. Upload app.yaml configuration
# 5. Click "Create Resources"
```

---

## 📋 Deployment Checklist Summary

Before deploying, verify:

- [ ] DigitalOcean account with payment method
- [ ] GitHub repository connected to DigitalOcean
- [ ] Managed PostgreSQL cluster created (3-node for HA)
- [ ] Database migration script ready to run
- [ ] Environment variables filled in
- [ ] Local builds working (`npm run build`)
- [ ] No uncommitted secrets in code
- [ ] Custom domain (or ready for *.ondigitalocean.app)
- [ ] All DNS records configured
- [ ] SSL certificate auto-renewal enabled

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│         DigitalOcean App Platform (Managed)              │
├──────────────────┬──────────────────┬──────────────────┤
│   Frontend       │  Backend API     │  Database        │
│   (React)        │  (Node.js)       │  (PostgreSQL)    │
│   Static Site    │  Express         │  3-Node Cluster  │
│   CDN Enabled    │  Port 5000       │  Auto Backup     │
│   Auto SSL       │  Auto SSL        │  Replicas        │
│                  │  Health Check    │  SSL Enabled     │
└──────────────────┴──────────────────┴──────────────────┘
                           ↑
                      DNS Records
                           ↑
                    Let's Encrypt SSL
                   (Auto-Renewing)
```

---

## 🔑 Key Features

✅ **High Availability**
- 3-node PostgreSQL cluster with automatic failover
- Auto-scaling backend (1-3 instances)
- Automatic restart on failure

✅ **Security**
- Let's Encrypt SSL/TLS (auto-renewing)
- JWT authentication
- CORS configured for production domain
- bcrypt password hashing
- Rate limiting on sensitive endpoints
- Security headers configured

✅ **Performance**
- Database connection pooling
- Optimized indexes for common queries
- Gzip compression enabled
- CDN-delivered static assets
- HTTP/2 enabled

✅ **Reliability**
- Automated daily backups (30-day retention)
- Point-in-time recovery capability
- Health checks every 30 seconds
- Error logging and monitoring
- Audit trail for admin actions

✅ **Cost-Effective**
- Starting cost: ~$75/month
- Auto-scaling reduces waste
- DigitalOcean managed services (no ops overhead)
- Included SSL certificates (Let's Encrypt)

---

## 📊 Monitoring & Maintenance

After deployment, set up monitoring:

```bash
# View real-time logs
doctl apps logs <app-id> --follow

# Check app status
doctl apps get <app-id>

# View metrics dashboard
# Go to: Apps → Your App → Metrics
```

See [deployment/MONITORING.md](deployment/MONITORING.md) for detailed monitoring setup.

---

## 🔧 Environment Variables

Required variables (fill in `.env.production`):

| Variable | Purpose | Example |
|----------|---------|---------|
| NODE_ENV | Environment mode | production |
| DB_HOST | Database hostname | db-xyz.db.ondigitalocean.com |
| DB_USER | Database user | getknowledge_user |
| DB_PASSWORD | Database password | Strong_Secure_Password |
| JWT_SECRET | Token signing key | 32-char hex string |
| CORS_ORIGIN | Frontend domain | https://getknowledge.com |

---

## 🚨 Troubleshooting

Common issues and solutions:

| Issue | Solution |
|-------|----------|
| Deploy fails on build | Run `npm run build` locally, check for errors |
| 502 Bad Gateway | Check backend logs, verify database connection |
| 503 Service Unavailable | Restart service, check health endpoint |
| CORS errors | Verify CORS_ORIGIN matches exact frontend domain |
| Database connection fails | Check DB_HOST, DB_PORT (25060), DB_PASSWORD |

See [deployment/TROUBLESHOOTING.md](deployment/TROUBLESHOOTING.md) for comprehensive troubleshooting guide.

---

## 📖 Documentation Structure

```
deployment/
├── DEPLOYMENT_GUIDE.md       ← Start here! Complete step-by-step
├── SETUP_CHECKLIST.md        ← Pre-deployment verification
├── MONITORING.md             ← Health checks & monitoring setup
├── TROUBLESHOOTING.md        ← Common issues & solutions
└── migrate.sql               ← Database migration script

scripts/
└── deploy.sh                 ← Automated deployment script

Configuration Files:
├── app.yaml                  ← DigitalOcean App Platform config
├── .env.production           ← Environment variables template
├── docker/Dockerfile         ← Backend container definition
└── nginx.conf                ← Nginx reverse proxy config (optional)
```

---

## 🎯 Next Steps

### Immediate (Before Deployment)

1. **Read** [deployment/DEPLOYMENT_GUIDE.md](deployment/DEPLOYMENT_GUIDE.md)
2. **Complete** [deployment/SETUP_CHECKLIST.md](deployment/SETUP_CHECKLIST.md)
3. **Prepare** `.env.production` with all required values
4. **Run** database migration script

### During Deployment

1. **Create** DigitalOcean App Platform app
2. **Configure** environment variables
3. **Deploy** using app.yaml
4. **Wait** for deployment to complete (~15 minutes)
5. **Verify** app is accessible and working

### After Deployment

1. **Login** to admin dashboard
2. **Configure** application settings
3. **Load** initial data (courses, questions, etc.)
4. **Setup** monitoring alerts
5. **Test** backup and restore process
6. **Configure** custom domain (if different from default)

---

## 📞 Support

### DigitalOcean Resources
- [App Platform Docs](https://docs.digitalocean.com/products/app-platform/)
- [PostgreSQL Docs](https://docs.digitalocean.com/products/databases/postgresql/)
- [Support Portal](https://www.digitalocean.com/support)

### Troubleshooting
- See [deployment/TROUBLESHOOTING.md](deployment/TROUBLESHOOTING.md)
- Check DigitalOcean app logs: `doctl apps logs <app-id>`
- Review email notifications from DigitalOcean

### Common Commands

```bash
# View app status
doctl apps get <app-id>

# View recent deployments
doctl apps deployment list <app-id>

# Restart app
doctl apps restart <app-id>

# View logs
doctl apps logs <app-id> --follow

# Revert to previous deployment
doctl apps deployment list <app-id>
doctl apps deployment get <deployment-id>
```

---

## 💰 Cost Estimate

**Monthly Costs (approximate)**:
- Backend (Node.js App): $12-24 (auto-scaling)
- Database (PostgreSQL 3 nodes): $60 (starting)
- Domain: $10-15 (your registrar)
- **Total: ~$75-100/month**

Costs scale with usage. Larger databases and more backend instances will cost more.

---

## 🔒 Security Checklist

Verify before going to production:

- [ ] All secrets in environment variables (not in code)
- [ ] `.env.production` added to `.gitignore`
- [ ] HTTPS enforced (HTTP → HTTPS redirect)
- [ ] SSL certificate auto-renewal enabled
- [ ] Strong JWT_SECRET (32+ characters)
- [ ] Strong database password
- [ ] Admin user password securely stored
- [ ] CORS configured for production domain only
- [ ] Rate limiting enabled
- [ ] Error messages don't expose sensitive data
- [ ] Database backups enabled and tested
- [ ] Audit logging enabled

---

## 📈 Scaling Guide

As your app grows:

**Database Scaling** (increase size):
- Small: db-s-2vcpu-4gb (current)
- Medium: db-m-4vcpu-16gb (~$180/mo)
- Large: db-l-8vcpu-32gb (~$360/mo)

**Backend Scaling** (happens automatically with auto-scale):
- Min instances: 1
- Max instances: 3 (current)
- Increase to 5-10 for high traffic

**Performance Optimization**:
- Add database indexes for slow queries
- Implement caching (Redis)
- CDN for static files
- Load testing before scaling

---

## 🎓 Learning Resources

- [DigitalOcean App Platform Tutorial](https://docs.digitalocean.com/products/app-platform/getting-started/)
- [PostgreSQL Performance Tuning](https://www.postgresql.org/docs/current/runtime-config.html)
- [Express.js Production Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [React Deployment Guide](https://create-react-app.dev/docs/deployment/)

---

## 📝 Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | Jan 2024 | Initial production deployment setup |

---

## 📄 License

This deployment configuration is provided as-is for use with the GetKnowledge project.

---

**Ready to deploy?** Start with [deployment/DEPLOYMENT_GUIDE.md](deployment/DEPLOYMENT_GUIDE.md)

**Questions?** Check [deployment/TROUBLESHOOTING.md](deployment/TROUBLESHOOTING.md)

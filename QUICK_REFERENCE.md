# GetKnowledge Deployment - Quick Reference Card

Print this or save it for quick reference during deployment!

---

## 🚀 5-MINUTE DEPLOYMENT START

### What You Need
- [ ] DigitalOcean account (https://www.digitalocean.com)
- [ ] GitHub account with repository access
- [ ] Domain name (or use *.ondigitalocean.app)
- [ ] All environment variables prepared

### Key Information to Keep Handy
```
GitHub Username: ____________________
Repository: getknowledge
Domain: ____________________
Admin Email: ____________________
DigitalOcean API Token: ____________________
PostgreSQL Password: ____________________
JWT Secret: ____________________
```

---

## 📋 QUICK CHECKLIST

### Before Deployment
- [ ] `deployment/SETUP_CHECKLIST.md` completed
- [ ] `.env.production` filled with production values
- [ ] DigitalOcean PostgreSQL cluster created
- [ ] Database migration run: `psql < deployment/migrate.sql`
- [ ] Code pushed to main branch
- [ ] `app.yaml` updated with your GitHub username

### During Deployment
- [ ] In DigitalOcean: Connect GitHub
- [ ] In DigitalOcean: Upload `app.yaml`
- [ ] In DigitalOcean: Set environment variables
- [ ] Click "Create Resources"
- [ ] Wait ~15 minutes for deployment
- [ ] Check logs for errors

### After Deployment
- [ ] Test: `curl https://api.your-domain.com/health` (should return 200)
- [ ] Test: Open frontend in browser
- [ ] Test: Login with admin credentials
- [ ] Configure: Custom domain (if needed)
- [ ] Configure: Monitoring and alerts
- [ ] Load: Initial data (courses, questions)

---

## 🔑 ESSENTIAL COMMANDS

```bash
# View deployment guide
cat deployment/DEPLOYMENT_GUIDE.md

# Check DigitalOcean app status
doctl apps get <app-id>

# View real-time logs
doctl apps logs <app-id> --follow

# Test API health
curl https://api.your-domain.com/health

# Restart app
doctl apps restart <app-id>

# Check database connection
psql "postgresql://user:pass@host:25060/db"
```

---

## 📊 EXPECTED OUTCOMES

| What | Where | Expected |
|-----|-------|----------|
| Frontend | https://getknowledge.your-domain.com | 200 OK |
| Backend Health | https://api.getknowledge.your-domain.com/health | {"status":"ok"} |
| Login Endpoint | https://api.getknowledge.your-domain.com/api/admin/auth/login | 401 (no token) |
| Certificate | Browser address bar | 🔒 (green lock) |
| Logs | DigitalOcean Console | No ERROR entries |

---

## 🆘 QUICK FIXES

### "503 Service Unavailable"
1. Check database connection in logs: `doctl apps logs <app-id>`
2. Verify `DB_HOST`, `DB_PORT`, `DB_PASSWORD` in environment
3. Restart app: `doctl apps restart <app-id>`

### "CORS Error"
1. Verify `CORS_ORIGIN` matches frontend domain exactly
2. Check `app.yaml` cors section
3. Ensure no typos (http vs https, www, etc.)

### "502 Bad Gateway"
1. Check backend logs: `doctl apps logs <app-id>`
2. Verify database is running
3. Check health endpoint: `curl https://api.your-domain.com/health`

### "Cannot Connect to Database"
1. Verify cluster is ACTIVE: `doctl databases get <cluster-id>`
2. Check connection string format
3. Port should be 25060 (not 5432)

---

## 📞 RESOURCES

| Resource | URL |
|----------|-----|
| Deployment Guide | [deployment/DEPLOYMENT_GUIDE.md](deployment/DEPLOYMENT_GUIDE.md) |
| Troubleshooting | [deployment/TROUBLESHOOTING.md](deployment/TROUBLESHOOTING.md) |
| Monitoring | [deployment/MONITORING.md](deployment/MONITORING.md) |
| DigitalOcean Docs | https://docs.digitalocean.com/ |
| DigitalOcean Support | https://www.digitalocean.com/support |

---

## ⏱️ TIME ESTIMATES

| Task | Time |
|------|------|
| Reading deployment guide | 30 min |
| Setup checklist | 20 min |
| Environment preparation | 15 min |
| Database creation & migration | 20 min |
| Deployment (automated) | 15 min |
| Verification & testing | 15 min |
| **Total** | **2 hours** |

---

## 💡 PRO TIPS

1. **Test locally first**: `docker-compose up`
2. **Save credentials**: Store DB password & JWT secret securely
3. **Monitor early**: Setup alerts before going live
4. **Backup test**: Test backup/restore immediately after deploy
5. **Document changes**: Note any customizations for future reference

---

## 📖 DOCUMENTATION FILES

```
deployment/
├── README.md              ← Overview
├── DEPLOYMENT_GUIDE.md    ← Complete guide (START HERE)
├── SETUP_CHECKLIST.md     ← Verification checklist
├── MONITORING.md          ← Health & monitoring
├── TROUBLESHOOTING.md     ← Issue solutions
└── migrate.sql            ← Database schema

Root/
├── app.yaml               ← App configuration
├── .env.production        ← Variables template
├── Makefile               ← Helper commands
└── docker-compose.yml     ← Local testing
```

---

## 🎯 DEPLOYMENT DECISION TREE

```
START
  ↓
Have you read DEPLOYMENT_GUIDE.md?
  NO → Read it now
  YES ↓
Have you completed SETUP_CHECKLIST.md?
  NO → Complete it now
  YES ↓
Have you created PostgreSQL cluster?
  NO → Create it in DigitalOcean
  YES ↓
Have you run database migration?
  NO → Run: psql < deployment/migrate.sql
  YES ↓
Have you filled .env.production?
  NO → Fill it in with secure values
  YES ↓
Are you ready to deploy?
  NO → Review the guide again
  YES ↓
DEPLOY:
  Option A: Use script: ./scripts/deploy.sh
  Option B: Manual: DigitalOcean console
  ↓
Wait for deployment (~15 minutes)
  ↓
VERIFY:
  - Test health endpoint
  - Test frontend
  - Test login
  - Check SSL
  ↓
COMPLETE! ✅
```

---

## 🔐 SECURITY CHECKLIST

- [ ] No secrets in code (use .env.production)
- [ ] `.env.production` in .gitignore
- [ ] Strong JWT_SECRET (32+ chars)
- [ ] Strong DB password
- [ ] HTTPS enforced
- [ ] CORS configured for production domain only
- [ ] SSL certificate valid
- [ ] Rate limiting enabled

---

## 📱 ON YOUR PHONE

**Save these links for quick reference:**

Main Guide: `deployment/DEPLOYMENT_GUIDE.md`
Troubleshooting: `deployment/TROUBLESHOOTING.md`
DigitalOcean: `https://cloud.digitalocean.com`

---

## ✨ WHAT YOU GET

✅ Automatic SSL with Let's Encrypt
✅ Auto-scaling backend
✅ 3-node high-availability database
✅ Daily automated backups
✅ Health checks every 30 seconds
✅ Performance monitoring
✅ Error alerting
✅ Estimated cost: ~$75/month

---

## 📝 IMPORTANT: SAVE THESE

**Write these down or save securely:**

```
Admin Email: ________________________
Admin Password: ____________________
Database User: getknowledge_user
Database Password: __________________
JWT Secret: ______________________
Domain: ___________________________
DigitalOcean API Token: ____________
AWS/S3 Keys (if using): _____________
```

Keep this information safe!

---

## 🎓 LEARNING ORDER

1. Read this card (you are here)
2. Read: deployment/DEPLOYMENT_GUIDE.md
3. Complete: deployment/SETUP_CHECKLIST.md
4. Deploy using the guide
5. If issues: deployment/TROUBLESHOOTING.md
6. After deploy: deployment/MONITORING.md

---

## ✅ LAST CHECKLIST BEFORE CLICKING "DEPLOY"

- [ ] All environment variables filled
- [ ] Database migration run successfully
- [ ] GitHub repository connected to DigitalOcean
- [ ] app.yaml updated with your GitHub username
- [ ] `.env.production` NOT committed to Git
- [ ] SSL domain ready
- [ ] DigitalOcean account verified
- [ ] PostgreSQL cluster created and healthy

If ALL checked → **YOU'RE READY TO DEPLOY!** ✅

---

## 📊 DEPLOYMENT PROGRESS TRACKER

```
Phase 1: Preparation
  ☐ Account setup
  ☐ Read documentation
  ☐ Complete checklist

Phase 2: Configuration
  ☐ Environment variables
  ☐ Database setup
  ☐ App configuration

Phase 3: Deployment
  ☐ Code ready
  ☐ Database migrated
  ☐ App deployed
  ☐ Services running

Phase 4: Verification
  ☐ Frontend accessible
  ☐ API responding
  ☐ Login working
  ☐ SSL valid

Phase 5: Monitoring
  ☐ Health checks
  ☐ Alerts configured
  ☐ Backups tested
  
                    ✅ COMPLETE!
```

---

**Your Quick Reference Card is ready!**

Save this file or print it for your deployment.

Good luck! 🚀

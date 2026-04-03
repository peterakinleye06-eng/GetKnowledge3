# GetKnowledge - Troubleshooting Guide

Common issues and their solutions during and after deployment.

---

## Table of Contents

- [Deployment Issues](#deployment-issues)
- [Runtime Issues](#runtime-issues)
- [Database Issues](#database-issues)
- [Performance Issues](#performance-issues)
- [SSL/TLS Issues](#ssltls-issues)
- [CORS & Authentication Issues](#cors--authentication-issues)
- [Rollback Procedures](#rollback-procedures)

---

## Deployment Issues

### Issue: Deployment Fails During Build

**Error Message**:
```
Build failed: npm ERR! code ERESOLVE
ERR! ERESOLVE unable to resolve dependency tree
```

**Causes**:
- Package dependency conflicts
- Missing peer dependencies
- Incompatible Node.js versions

**Solutions**:

1. **Check Node.js Version**
   ```bash
   # Local version should match app.yaml
   node --version
   # Should be 20 or later
   
   # Update app.yaml if needed:
   engines:
     node:
       node_version: "20"
   ```

2. **Fix Dependency Issues**
   ```bash
   # Clear node_modules and reinstall
   rm -rf backend/node_modules frontend/node_modules
   npm install --legacy-peer-deps  # If necessary
   
   # Update package-lock.json
   npm ci
   ```

3. **Test Build Locally**
   ```bash
   cd backend
   npm run build
   # Should complete without errors
   
   cd ../frontend
   npm run build
   # Should create build/ directory
   ```

4. **Commit and Push**
   ```bash
   git add -A
   git commit -m "fix: resolve dependency conflicts"
   git push origin main
   ```

---

### Issue: Deployment Fails - Build Script Error

**Error Message**:
```
error: npm run build exited with code 1
tsc: not found
```

**Solutions**:

1. **Verify TypeScript is Installed**
   ```bash
   # In backend directory
   npm list typescript
   # Should show typescript@^5.1.3
   ```

2. **Check tsconfig.json**
   ```bash
   cat backend/tsconfig.json
   # Should have proper configuration
   ```

3. **Rebuild Scripts**
   ```bash
   cd backend
   npm install
   npm run build
   # Should compile without errors
   ```

4. **Check for TypeScript Errors**
   ```bash
   npx tsc --noEmit
   # Shows any TypeScript compilation errors
   ```

---

### Issue: App Appears Deployed but Not Accessible

**Error Message**: Site cannot be reached / Connection timeout

**Solutions**:

1. **Check Deployment Status**
   ```bash
   doctl apps get <app-id>
   # Should show status: ACTIVE
   ```

2. **Check Service Status**
   ```bash
   doctl app component list <app-id>
   # Both 'api' and 'web' should show ACTIVE
   ```

3. **Check Logs for Errors**
   ```bash
   doctl apps logs <app-id>
   # Look for ERROR entries
   ```

4. **Verify from Console**
   - Go to DigitalOcean Apps → Your App
   - Check "Runtime Logs" for errors
   - Check Services tab - both should be ACTIVE
   - Check if database is connected

5. **Common Causes**:
   - Database connection failed (check DB_HOST, DB_PASSWORD)
   - Port 5000 not exposed properly
   - Environment variables missing
   - Health check failing

---

### Issue: "Service Unavailable" Error

**Error**: HTTP 503 Service Unavailable

**Solutions**:

1. **Check Health Endpoint**
   ```bash
   curl https://api.getknowledge.your-domain.com/health -v
   # Should return 200 with JSON response
   ```

2. **Restart Service**
   ```bash
   # Via DigitalOcean console:
   # Apps → Your App → Manage → Restart
   
   # Or via CLI:
   doctl apps restart <app-id>
   ```

3. **Check Database Connection**
   ```bash
   # Verify database is running
   doctl databases get <cluster-id>
   # Should show status: available
   
   # Check connection string in environment variables
   # Should be: postgresql://user:password@host:25060/db
   ```

4. **Force Redeploy**
   ```bash
   # Go to console → Apps → Your App → Actions → Force Rebuild & Deploy
   ```

---

## Runtime Issues

### Issue: 502 Bad Gateway

**Error**: "Bad Gateway" from browser

**Solutions**:

1. **Check Backend Logs**
   ```bash
   doctl apps logs <app-id> --follow
   # Look for crash or error entries
   ```

2. **Common Causes**:
   - Backend service crashed
   - Dysfunctional middleware
   - Unhandled promise rejection

3. **Fix**:
   ```bash
   # Check server.ts for errors
   # Ensure all middleware is properly configured
   # Add error boundary logging
   
   # Redeploy
   git push origin main
   ```

---

### Issue: "Cannot GET /" (Frontend Not Loading)

**Error**: Blank page or "Cannot GET /" message

**Solutions**:

1. **Verify Frontend Build**
   ```bash
   ls -la frontend/build/
   # Should contain index.html and other static files
   ```

2. **Check Frontend Build Command**
   ```yaml
   # In app.yaml
   - name: web
     build_command: npm install && npm run build
     source_dir: frontend
   ```

3. **Verify HTML Output**
   ```bash
   # Check if build created proper structure
   cat frontend/build/index.html | head -20
   # Should have proper HTML structure
   ```

4. **Test Build Locally**
   ```bash
   cd frontend
   npm run build
   # Verify build/ directory created with files
   ```

---

### Issue: "API is not defined" or Connection Refused

**Error**: Frontend throws API connection error

**Solutions**:

1. **Check API URL Configuration**
   ```bash
   # In frontend app logs or console
   # API_URL should be: https://api.getknowledge.your-domain.com/api/admin
   
   # Verify in frontend environment:
   echo $REACT_APP_API_URL
   ```

2. **Update Frontend Build Variables**
   ```yaml
   # In app.yaml frontend service
   envs:
     - key: REACT_APP_API_URL
       value: https://api.getknowledge.your-domain.com/api/admin
   ```

3. **Verify API Endpoint**
   ```bash
   curl https://api.getknowledge.your-domain.com/api/admin/auth/me
   # Should return 401 Unauthorized (not 502/503)
   ```

4. **Redeploy Frontend**
   ```bash
   # Update app.yaml and push
   git push origin main
   # Or manually trigger rebuild in console
   ```

---

## Database Issues

### Issue: "Cannot connect to database" Error

**Error**: `Error: connect ECONNREFUSED` or similar

**Solutions**:

1. **Verify PostgreSQL Cluster is Running**
   ```bash
   doctl databases get <cluster-id>
   # Status should be: available
   ```

2. **Check Connection String**
   ```bash
   # Format should be:
   # postgresql://user:password@host:port/database
   
   # Common mistakes:
   # - Typo in password
   # - Wrong host (should be from DigitalOcean, not localhost)
   # - Port 5432 instead of 25060 (DigitalOcean uses 25060)
   ```

3. **Test Connection Manually**
   ```bash
   psql "postgresql://getknowledge_user:password@db-xyz.db.ondigitalocean.com:25060/getknowledge_prod"
   # Should connect to psql prompt
   ```

4. **Verify Database Exists**
   ```sql
   \list
   # Should show getknowledge_prod database
   ```

5. **Update Environment Variables**
   ```bash
   # Go to DigitalOcean console → Apps → Your App → Settings → Environment
   # Update:
   DB_HOST (correct host)
   DB_PORT (should be 25060, not 5432)
   DB_NAME (should be getknowledge_prod)
   DB_USER (should be getknowledge_user)
   DB_PASSWORD (correct password)
   ```

6. **Redeploy**
   ```bash
   doctl apps restart <app-id>
   ```

---

### Issue: "Tables don't exist" Error

**Error**: `relation "admin_users" does not exist`

**Solutions**:

1. **Check Migration Status**
   ```sql
   -- Connect to database
   psql "postgresql://getknowledge_user:password@host:25060/getknowledge_prod"
   
   -- List all tables
   \dt
   # If empty, migrations haven't run
   ```

2. **Run Migration Script**
   ```bash
   # From your local machine
   psql "postgresql://getknowledge_user:password@host:25060/getknowledge_prod" < deployment/migrate.sql
   ```

3. **Or via DigitalOcean Console**
   - Go to Databases → Your Cluster → Databases
   - Click "Connect" → "PgAdmin"
   - Create new query
   - Copy contents of deployment/migrate.sql
   - Execute

4. **Verify Tables Created**
   ```sql
   \dt
   \dt+  -- for more details
   ```

---

### Issue: "SSL SYSCALL error: No certificate" 

**Error**: SSL certificate verification error

**Solutions**:

1. **Enable SSL in Connection String**
   ```bash
   # Your connection string should include SSL mode
   # By default, DigitalOcean PostgreSQL uses:
   postgresql://user:password@host:25060/db?sslmode=require
   ```

2. **Update Database Connection Config**
   ```typescript
   // In backend/config/database.ts
   const pool = new Pool({
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     host: process.env.DB_HOST,
     port: parseInt(process.env.DB_PORT),
     database: process.env.DB_NAME,
     ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
   });
   ```

3. **Update Environment Variable**
   ```bash
   # In .env.production
   DB_SSL=true
   ```

---

### Issue: "Too Many Connections" Error

**Error**: `FATAL: too many connections for role`

**Solutions**:

1. **Terminate Idle Connections**
   ```sql
   SELECT pg_terminate_backend(pid) 
   FROM pg_stat_activity 
   WHERE state = 'idle in transaction' 
   AND query_start < NOW() - INTERVAL '10 minutes';
   ```

2. **Configure Connection Pool**
   ```typescript
   // backend/config/database.ts
   const pool = new Pool({
     max: 20,  // Max connections
     idleTimeoutMillis: 30000,  // Close idle after 30s
     connectionTimeoutMillis: 2000,  // Timeout after 2s
   });
   ```

3. **Upgrade Database Size**
   - Larger instances support more connections
   - Go to DigitalOcean → Databases → Your Cluster → Resize

---

## Performance Issues

### Issue: Slow API Response Times

**Symptoms**: API endpoints take > 2 seconds to respond

**Solutions**:

1. **Check Query Performance**
   ```sql
   SELECT query, mean_time, calls, total_time 
   FROM pg_stat_statements 
   WHERE mean_time > 100 
   ORDER BY mean_time DESC LIMIT 10;
   ```

2. **Add Indexes**
   ```sql
   -- Identify missing indexes
   SELECT schemaname, tablename, indexname, idx_scan 
   FROM pg_stat_user_indexes 
   WHERE idx_scan = 0;
   
   -- Add indexes as needed
   CREATE INDEX idx_users_email ON users(email);
   CREATE INDEX idx_admin_users_created_at ON admin_users(created_at DESC);
   ```

3. **Optimize Queries**
   ```sql
   EXPLAIN ANALYZE 
   SELECT * FROM practice_sessions 
   WHERE completedAt > NOW() - INTERVAL '7 days';
   -- Review the EXPLAIN output for improvements
   ```

---

### Issue: High Memory Usage

**Symptoms**: App memory > 85%, slow performance

**Solutions**:

1. **Identify Memory Leak (if Node.js)**
   ```bash
   # Add debugging to backend:
   const used = process.memoryUsage();
   console.log(`Memory: RSS=${Math.round(used.rss/1024/1024)}MB`);
   ```

2. **Optimize Database Queries**
   - Reduce query result sets with LIMIT
   - Use pagination
   - Cache results

3. **Reduce Connection Pool Size**
   ```typescript
   const pool = new Pool({
     max: 10,  // Reduced from 20
     idleTimeoutMillis: 20000,
   });
   ```

4. **Scale Up Instance Size**
   - Current: basic-s (512MB)
   - Upgrade to: basic-m or basic-l

---

### Issue: 504 Gateway Timeout

**Error**: Request times out after 60+ seconds

**Solutions**:

1. **Check Long-Running Queries**
   ```sql
   SELECT query, query_start, state 
   FROM pg_stat_activity 
   WHERE now() - query_start > INTERVAL '10 seconds';
   ```

2. **Optimize Query**
   ```sql
   -- Example: Add pagination
   SELECT * FROM practice_sessions 
   WHERE userId = $1 
   LIMIT 100 
   OFFSET (page - 1) * 100;
   ```

3. **Implement Caching**
   - Cache frequently accessed data
   - Use Redis if available
   - Cache dashboard metrics

4. **Increase Timeout (Not Recommended)**
   - Better to optimize queries than increase timeouts

---

## SSL/TLS Issues

### Issue: "Invalid Certificate" or "Untrusted"

**Symptoms**: Browser shows SSL warning

**Solutions**:

1. **Verify Certificate Status**
   ```bash
   openssl s_client -connect api.getknowledge.your-domain.com:443
   # Look for: "verify return:1" and expiry date
   ```

2. **Check Certificate Expiry**
   ```bash
   curl --silent --insecure https://api.getknowledge.your-domain.com/health | \
   openssl s_client -connect api.getknowledge.your-domain.com:443 2>/dev/null | \
   grep "Not After"
   ```

3. **Manually Renew Certificate**
   - Go to Apps → Your App → Settings → Domains
   - Click "Manage" on your domain
   - Click "Renew Certificate"
   - Wait 5-10 minutes for renewal

4. **Verify Domain DNS**
   ```bash
   dig getknowledge.your-domain.com
   # Should resolve to DigitalOcean App IP
   ```

---

### Issue: "Certificate Mismatch" Error

**Error**: Certificate doesn't match domain

**Solutions**:

1. **Check Domain Configuration**
   - Apps → Your App → Domains
   - Ensure domain exactly matches certificate

2. **Regenerate Certificate**
   - Remove and re-add domain
   - DigitalOcean will generate new certificate

3. **Verify Domain Points to App**
   ```bash
   dig api.getknowledge.your-domain.com
   # Should show DigitalOcean app IP, not your own IP
   ```

---

## CORS & Authentication Issues

### Issue: CORS Error from Frontend

**Error**: 
```
Access to XMLHttpRequest at 'https://api...' from origin 'https://...' 
has been blocked by CORS policy
```

**Solutions**:

1. **Check CORS Configuration**
   ```bash
   # In app.yaml, verify:
   cors:
     allow_origins:
       - prefix: https://getknowledge.your-domain.com
     allow_credentials: true
   ```

2. **Verify Frontend Origin**
   ```bash
   # Frontend domain must match exactly
   # Should be: https://getknowledge.your-domain.com
   # NOT: http://getknowledge.your-domain.com (no https)
   # NOT: getknowledge.your-domain.com:3000 (different port)
   ```

3. **Check Backend CORS**
   ```typescript
   // In backend/server.ts
   app.use(cors({
     origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
     credentials: true
   }));
   ```

4. **Update Environment Variables**
   ```bash
   # In DigitalOcean console environment:
   CORS_ORIGIN=https://getknowledge.your-domain.com
   ```

5. **Test CORS Header**
   ```bash
   curl -H "Origin: https://getknowledge.your-domain.com" \
     -H "Access-Control-Request-Method: POST" \
     -X OPTIONS \
     https://api.getknowledge.your-domain.com/api/admin/auth/login \
     -v
   # Should see: Access-Control-Allow-Origin header
   ```

---

### Issue: "401 Unauthorized" on All Requests

**Error**: Every API call returns 401

**Solutions**:

1. **Check JWT Configuration**
   ```bash
   # Verify JWT_SECRET exists:
   # Apps → Your App → Settings → Environment
   # JWT_SECRET should have 32+ character value
   ```

2. **Clear Browser Storage**
   ```javascript
   // In browser console:
   localStorage.clear();
   sessionStorage.clear();
   // Then reload page
   ```

3. **Verify Login Endpoint Works**
   ```bash
   curl -X POST https://api.getknowledge.your-domain.com/api/admin/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@getknowledge.com","password":"password"}'
   # Should return JWT token
   ```

4. **Check Token Expiry**
   ```bash
   # Decode JWT (use jwt.io)
   # Check expiry claim: "exp" timestamp
   # Should be in the future
   ```

---

### Issue: "Token Invalid" or "Token Expired"

**Error**: Login works, but subsequent requests fail with invalid token

**Solutions**:

1. **Check Token Expiry**
   ```bash
   # Go to jwt.io and decode token
   # Check "exp" claim
   # If past current timestamp, token is expired
   ```

2. **Sync Server Time**
   ```bash
   # If server time is off, tokens appear expired
   # This is rarely an issue on DigitalOcean (NTP enabled)
   ```

3. **Verify JWT Secret Consistency**
   ```bash
   # If JWT_SECRET changed, all existing tokens invalid
   # Only affects tokens generated before change
   # Solution: Users must re-login
   ```

---

## Rollback Procedures

### Scenario 1: Deployment Failed, Need Previous Version

```bash
# Option 1: Via Git
git revert HEAD
git push origin main
# DigitalOcean will redeploy previous version

# Option 2: Via DigitalOcean Console
# Apps → Your App → Deployments
# Click "Revert" on previous deployment
```

### Scenario 2: Deployed Version Has Critical Bug

```bash
# Fix the bug locally
git commit -am "fix: critical issue"
git push origin main
# Deploy fixed version immediately
```

### Scenario 3: Database Migration Broken Data

```bash
# If migration corrupted data:

# 1. Create backup (DigitalOcean does this automatically)
# 2. Stop the application
# 3. Restore from backup

# Via CLI:
doctl databases backups list <cluster-id>
doctl databases backup create <cluster-id>  # Create new backup

# Then restore by contacting DigitalOcean support
# Or create a fork and test restore process
```

### Scenario 4: Complete Rollback to Last Known Good State

```bash
# 1. Identify last known good commit
git log --oneline | head -20

# 2. Check out that version
git checkout <previous-commit-sha>

# 3. Force push (DANGEROUS - only if authorized)
git push origin main --force

# 4. DigitalOcean will redeploy

# 5. Return to main branch
git checkout main
```

---

## Emergency Contacts

| Issue | When to Contact |
|-------|-----------------|
| App completely down | Immediately |
| Database connection lost | Immediately |
| SSL certificate expired | Within 24 hours |
| High error rate (>5%) | Within 1 hour |
| Slow performance (>2s) | Within 2 hours |
| Disk usage >90% | Within 24 hours |

---

## Additional Resources

- [DigitalOcean Support](https://www.digitalocean.com/support)
- [DigitalOcean Docs](https://docs.digitalocean.com/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Express.js Docs](https://expressjs.com/)

---

**Last Updated**: January 2024  
**Version**: 1.0.0

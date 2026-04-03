# GetKnowledge - Monitoring & Health Checks

Complete guide for monitoring and maintaining your production deployment.

---

## Table of Contents

- [Health Checks](#health-checks)
- [Application Monitoring](#application-monitoring)
- [Database Monitoring](#database-monitoring)
- [Performance Monitoring](#performance-monitoring)
- [Logging & Alerting](#logging--alerting)
- [Dashboard Setup](#dashboard-setup)
- [Troubleshooting Common Issues](#troubleshooting-common-issues)

---

## Health Checks

### Built-in Health Endpoints

#### Backend Health Check
```bash
# Endpoint: GET /health

curl https://api.getknowledge.your-domain.com/health

# Response:
{
  "status": "ok",
  "timestamp": "2024-01-10T15:30:45.123Z"
}
```

**Expected Response**:
- Status Code: `200 OK`
- Response Time: < 100ms
- Body: JSON with `status` field

#### Database Connection Health
```bash
# Check if database connection is active
# Monitor logs for connection errors

# Expected log entry:
# "Database connected successfully"
```

### Health Check Configuration (app.yaml)

```yaml
health_check:
  http_path: /health
  # DigitalOcean will check this endpoint every 30 seconds
  # If service becomes unhealthy, it's automatically restarted
```

### Manual Health Verification

```bash
#!/bin/bash
# Health check script

API_URL="https://api.getknowledge.your-domain.com"
WEB_URL="https://getknowledge.your-domain.com"

echo "Checking Backend Health..."
curl -s -o /dev/null -w "HTTP Status: %{http_code}\n" "$API_URL/health"

echo "Checking Frontend Health..."
curl -s -o /dev/null -w "HTTP Status: %{http_code}\n" "$WEB_URL"

echo "Checking API Endpoint..."
curl -s -o /dev/null -w "HTTP Status: %{http_code}\n" "$API_URL/api/admin/dashboard/metrics"
```

---

## Application Monitoring

### DigitalOcean App Platform Monitoring

#### Access Monitoring Dashboard

1. **Go to DigitalOcean Console**
   - Apps → Your App → Metrics

2. **Available Metrics**:
   - CPU Usage (%)
   - Memory Usage (%)
   - Request Count
   - HTTP Status Codes (4xx, 5xx)
   - Response Times
   - Errors

#### Enable App Monitoring

```bash
# Via DigitalOcean CLI
doctl apps monitoring enable <app-id>

# Then view metrics
doctl apps get <app-id> --format id,metrics
```

### Application Logs

#### View Real-Time Logs

```bash
# Using DigitalOcean CLI
doctl apps logs <app-id> --follow

# Using DigitalOcean Console
# Apps → Your App → Runtime Logs
```

#### Log Processing

1. **Log Level Configuration** (in your backend)
   ```env
   LOG_LEVEL=info
   LOG_FORMAT=json
   ```

2. **Expected Log Entries**:
   ```
   [2024-01-10T15:30:45.123Z] INFO: Server starting on port 5000
   [2024-01-10T15:30:46.456Z] INFO: Database connected successfully
   [2024-01-10T15:30:47.789Z] INFO: Admin login successful - user@example.com
   [2024-01-10T15:30:48.000Z] ERROR: Database connection timeout
   ```

3. **Set Alert Thresholds**:
   - ERROR level: Alert immediately
   - WARN level: Monitor for patterns
   - INFO level: Log for audit trail

### Key Metrics to Monitor

| Metric | Healthy Range | Alert Threshold |
|--------|---------------|-----------------|
| CPU Usage | < 50% | > 80% |
| Memory Usage | < 60% | > 85% |
| Response Time (p99) | < 500ms | > 2000ms |
| Error Rate (5xx) | 0-0.1% | > 1% |
| Error Rate (4xx) | < 1% | > 5% |
| HTTP 200 Success Rate | > 99% | < 95% |
| Database Connection Pool | < 50% used | > 90% used |
| Active Connections | Varies | > 100 |

---

## Database Monitoring

### DigitalOcean Managed PostgreSQL Monitoring

#### Access Database Monitoring

1. **Go to DigitalOcean Console**
   - Databases → Your Cluster → Metrics

2. **Available Metrics**:
   - CPU Usage
   - Memory Usage
   - Disk Usage
   - Connections (active/max)
   - Query Performance
   - Replication Lag
   - IOPS (input/output operations)

### Database Health Queries

```sql
-- Check active connections
SELECT count(*) as active_connections 
FROM pg_stat_activity 
WHERE state = 'active';

-- Check database size
SELECT pg_database.datname,
  pg_size_pretty(pg_database_size(pg_database.datname)) as size
FROM pg_database 
WHERE datname = 'getknowledge_prod';

-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
WHERE mean_time > 100 
ORDER BY mean_time DESC 
LIMIT 10;

-- Check index usage
SELECT schemaname, tablename, indexname, idx_scan 
FROM pg_stat_user_indexes 
WHERE idx_scan = 0 
ORDER BY tablename;

-- Check replication status (3-node cluster)
SELECT slot_name, restart_lsn, confirmed_flush_lsn 
FROM pg_replication_slots;
```

### Database Backup Verification

```bash
# View available backups
doctl databases backup list <cluster-id>

# Test restore (optional)
# Create a fork of production for testing
doctl databases fork create <cluster-id> --name getknowledge-test

# Then test the restore
```

---

## Performance Monitoring

### Response Time Monitoring

```bash
#!/bin/bash
# Monitor API response times

ENDPOINT="https://api.getknowledge.your-domain.com/api/admin/dashboard/metrics"
TOKEN="your_jwt_token_here"

for i in {1..10}; do
  curl -w "Request $i - Time: %{time_total}s, Status: %{http_code}\n" \
    -H "Authorization: Bearer $TOKEN" \
    -s -o /dev/null \
    "$ENDPOINT"
  sleep 1
done
```

### Database Query Performance

```sql
-- Analyze query performance
EXPLAIN ANALYZE
SELECT COUNT(*) as user_count 
FROM practice_sessions 
WHERE completedAt > NOW() - INTERVAL '7 days' 
GROUP BY userId;

-- Reset statistics
SELECT pg_stat_statements_reset();
```

### Frontend Performance

```bash
# Check frontend bundle size
gzip -c frontend/build/main.js | wc -c
# Goal: < 500KB gzipped

# Check for unused CSS/JS
# Use DevTools → Coverage tab in browser
```

---

## Logging & Alerting

### Set Up DigitalOcean Alerts

1. **Email Alerts**
   - Go to Control Panel → Account → Monitoring Alerts
   - Create alerts for:
     - High CPU usage (> 80%)
     - High memory usage (> 85%)
     - Billing alerts

2. **App-Level Alerts**
   - Apps → Your App → Alerts
   - Configure notifications for:
     - Deployment failures
     - Health check failures
     - Resource exhaustion

### External Logging Services

#### Option 1: DataDog Integration

```bash
# 1. Create DataDog account
# 2. Go to Integrations → Infrastructure (PostgreSQL)
# 3. Get API key

# 3. Update app.yaml
log_destinations:
  - name: datadog
    datadog:
      api_key: ${DATADOG_API_KEY}
      env: production

# 4. Install Datadog agent (optional)
```

#### Option 2: Sentry (Error Tracking)

```bash
# 1. Create Sentry account
# 2. Create new project for PostgreSQL

# 3. Update .env.production
SENTRY_DSN=https://your-key@sentry.io/project-id

# 4. Configure in backend (if implemented)
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: 'production',
  tracesSampleRate: 0.1,
});
```

#### Option 3: CloudWatch (AWS)

```bash
# 1. Setup AWS CloudWatch
# 2. Create log groups

# 3. Update environment
AWS_REGION=us-east-1
CLOUDWATCH_LOG_GROUP=/getknowledge/production
```

### Alert Rules

**Configure alerts for:**

```
ERROR when:
  - HTTP 5xx errors > 10 per minute
  - Database connection fails
  - Server restart occurs
  - Health check fails 3+ times

WARNING when:
  - Response time > 2 seconds
  - CPU > 75%
  - Memory > 80%
  - Disk > 85%
  - HTTP error rate > 1%

INFO when:
  - Deployment starts
  - Deployment completes
  - Daily summary of metrics
```

---

## Dashboard Setup

### Create DigitalOcean Monitoring Dashboard

```bash
# 1. Go to Monitoring → Create Dashboard
# 2. Add the following widgets:

Widgets to Add:
├── CPU Usage (Backend)
├── Memory Usage (Backend)
├── HTTP Requests per second
├── HTTP 5xx Errors
├── Database CPU
├── Database Memory
├── Active Connections (Database)
├── Response Time Distribution
├── Request Success Rate
└── Error Rate Trend
```

### Sample DataDog Dashboard

```python
# If using DataDog, create dashboard with:
- Request latency (p50, p95, p99)
- Error rate and types
- Database performance metrics
- Resource utilization
- Custom events (deployments, errors)
```

---

## Troubleshooting Common Issues

### High CPU Usage

**Symptoms**: CPU > 80% consistently

**Check**:
```sql
-- Find slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC LIMIT 5;

-- Analyze expensive queries
EXPLAIN ANALYZE <query>;
```

**Solutions**:
1. Add missing indexes
2. Optimize query logic
3. Cache frequently accessed data
4. Scale up instance size

### High Memory Usage

**Symptoms**: Memory > 85% persistently

**Check**:
```bash
# View memory usage by component
top -o %MEM

# Check for memory leaks in Node.js
# Add debugging
```

**Solutions**:
1. Restart service (triggers garbage collection)
2. Optimize database queries
3. Reduce connection pool size
4. Scale up instance size

### Database Connection Errors

**Symptoms**: Frequent "connection timeout" errors

**Check**:
```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check connection pool status
SELECT datname, count(*) 
FROM pg_stat_activity 
GROUP BY datname;
```

**Solutions**:
1. Reduce max connections in pool
2. Increase database cluster size
3. Enable connection pooling (PgBouncer)
4. Close idle connections

### Slow Queries/Timeouts

**Symptoms**: Response times > 2 seconds

**Check**:
```bash
# Monitor response times
curl -w "Time: %{time_starttransfer}s" <api-endpoint>

# Check query logs
SELECT * FROM pg_stat_statements ORDER BY mean_time DESC;
```

**Solutions**:
1. Add indexes to frequently queried columns
2. Optimize query logic
3. Cache results
4. Use materialized views for complex queries

### API Gateway/CORS Issues

**Symptoms**: Frontend shows "CORS error" or "403 Forbidden"

**Check**:
```bash
# Test CORS headers
curl -H "Origin: https://getknowledge.your-domain.com" \
  -H "Access-Control-Request-Method: POST" \
  -X OPTIONS \
  https://api.getknowledge.your-domain.com/api/admin/auth/login \
  -v
```

**Solutions**:
1. Verify CORS configuration in backend (server.ts)
2. Check `CORS_ORIGIN` environment variable
3. Ensure domain matches exactly (including www if applicable)
4. Clear browser cache and cookies

### SSL Certificate Issues

**Symptoms**: Browser warning about invalid certificate

**Check**:
```bash
# Verify certificate
openssl s_client -connect getknowledge.your-domain.com:443

# Check certificate expiry
curl --silent --insecure | openssl s_client -connect api.getknowledge.your-domain.com:443 | \
grep -A5 "^subject="
```

**Solutions**:
1. Wait for DigitalOcean auto-renewal (happens 30 days before expiry)
2. Manual renewal: Go to Apps → Domains → Manage
3. Check domain DNS configuration
4. Verify domain ownership

---

## Monitoring Checklist (Daily)

- [ ] Check app health dashboard
- [ ] Review error logs for anomalies
- [ ] Check database connection count
- [ ] Monitor response times
- [ ] Verify backups completed successfully
- [ ] Check SSL certificate expiry date

---

## Monitoring Checklist (Weekly)

- [ ] Review performance trends
- [ ] Analyze slow query logs
- [ ] Check unused indexes
- [ ] Review error patterns
- [ ] Test database failover procedures
- [ ] Monitor disk usage growth

---

## Monitoring Checklist (Monthly)

- [ ] Capacity planning review
- [ ] Security audit (access logs)
- [ ] Backup restore test
- [ ] Performance optimization review
- [ ] Cost analysis and optimization
- [ ] Update monitoring alerts as needed

---

## Key Contacts & Escalation

| Issue | Contact | Response Time |
|-------|---------|----------------|
| App Down | Tech Lead | 15 minutes |
| Database Down | DBA | 15 minutes |
| SSL Issues | DevOps | 30 minutes |
| Performance Issues | Tech Lead | 1 hour |
| Security Issues | Security Team | Immediate |

---

## Additional Resources

- [DigitalOcean Monitoring Docs](https://docs.digitalocean.com/products/monitoring/how-to/enable/)
- [PostgreSQL Monitoring](https://www.postgresql.org/docs/current/monitoring.html)
- [Express.js Performance Tips](https://expressjs.com/en/advanced/best-practice-performance.html)

---

**Last Updated**: January 2024  
**Version**: 1.0.0

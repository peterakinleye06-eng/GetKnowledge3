# Admin Dashboard - Project Structure & Implementation Guide

## Complete Project Structure

```
GetKnowlege New/
├── backend/
│   ├── config/
│   │   ├── database.ts        # PostgreSQL connection pool
│   │   └── database.sql       # Database schema & migrations
│   ├── middleware/
│   │   └── adminAuth.ts       # JWT & role-based auth middleware
│   ├── types/
│   │   └── admin.ts           # TypeScript interfaces
│   ├── controllers/
│   │   ├── adminAuthController.ts        # Login/logout logic
│   │   ├── dashboardController.ts        # Analytics & metrics
│   │   ├── userManagementController.ts   # User operations
│   │   ├── contentManagementController.ts # Courses/Questions/Books
│   │   ├── revenueController.ts          # Subscriptions & revenue
│   │   └── settingsController.ts         # Configuration & settings
│   ├── routes/
│   │   └── adminRoutes.ts    # All API route definitions
│   ├── server.ts             # Express app & server setup
│   ├── package.json          # Backend dependencies
│   ├── .env.example          # Environment variables template
│   └── tsconfig.json         # TypeScript configuration
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.tsx              # Navigation sidebar
│   │   │   ├── Sidebar.css
│   │   │   ├── AdminLayout.tsx          # Protected layout wrapper
│   │   │   └── AdminLayout.css
│   │   ├── pages/
│   │   │   ├── AdminLogin.tsx           # Login page
│   │   │   ├── AdminLogin.css
│   │   │   ├── Dashboard.tsx            # Main dashboard
│   │   │   ├── Dashboard.css
│   │   │   ├── UserManagement.tsx       # User management
│   │   │   ├── UserManagement.css
│   │   │   ├── ContentManagement.tsx    # Content CRUD
│   │   │   ├── ContentManagement.css
│   │   │   ├── Revenue.tsx              # Revenue & subscriptions
│   │   │   ├── Revenue.css
│   │   │   ├── Settings.tsx             # System settings
│   │   │   └── Settings.css
│   │   ├── services/
│   │   │   └── api.ts                   # API client & endpoints
│   │   ├── store/
│   │   │   └── adminStore.ts            # Zustand state management
│   │   ├── types/
│   │   │   └── admin.ts                 # TypeScript interfaces
│   │   ├── App.tsx                      # Main app router
│   │   ├── App.css
│   │   └── index.tsx                    # React entry point
│   ├── package.json
│   ├── .env.example
│   └── tsconfig.json
│
├── index.ts                 # Shared types (existing)
├── ADMIN_DASHBOARD_SETUP.md # Detailed setup instructions
├── PROJECT_STRUCTURE.md     # This file
└── GetKnowlege New.code-workspace
```

## Backend Implementation Details

### Database Schema (12 Tables)
1. **admin_users** - Admin accounts with JWT support
2. **users** - Student/parent database
3. **courses** - Exam course definitions
4. **practice_questions** - MCQ question bank
5. **practice_sessions** - User practice session records
6. **user_answers** - Detailed answer tracking for analytics
7. **daily_challenges** - Daily challenge data
8. **streaks** - User streak tracking
9. **library_books** - Digital library
10. **user_library_progress** - Book reading progress
11. **subscriptions** - Subscription/payment tracking
12. **system_config** - App configuration
13. **email_templates** - Email template storage
14. **admin_logs** - Activity audit trail

### API Endpoints (40+)

**Auth (3 endpoints)**
- POST `/auth/login` - Admin login
- GET `/auth/me` - Current admin info
- POST `/auth/logout` - Logout

**Dashboard Analytics (5 endpoints)**
- GET `/dashboard/metrics` - Key platform metrics
- GET `/dashboard/analytics` - Time-series data
- GET `/dashboard/performance` - Performance by subject
- GET `/dashboard/exam-stats` - Exam statistics
- GET `/dashboard/top-performers` - Top students

**User Management (6 endpoints)**
- GET `/users` - List with pagination/filters
- GET `/users/:userId` - User details
- GET `/users/:userId/stats` - User statistics
- POST `/users/:userId/suspend` - Suspend account
- POST `/users/:userId/unsuspend` - Unsuspend account
- DELETE `/users/:userId` - Delete user

**Content Management (9 endpoints)**
- GET `/courses`, POST `/courses` - Courses list/create
- PUT `/courses/:courseId`, DELETE - Update/delete
- GET `/questions`, POST `/questions` - Questions list/create
- PUT `/questions/:questionId`, DELETE - Update/delete
- GET `/books`, POST `/books` - Books list/create
- PUT `/books/:bookId`, DELETE - Update/delete

**Revenue & Subscriptions (6 endpoints)**
- GET `/subscriptions` - List subscriptions
- GET `/revenue/metrics` - Revenue summary
- GET `/revenue/over-time` - Revenue trends
- POST `/subscriptions` - Create subscription
- POST `/subscriptions/:id/cancel` - Cancel
- POST `/subscriptions/:id/renew` - Renew

**Settings & Configuration (9 endpoints)**
- GET `/config`, POST `/config` - System config
- GET `/email-templates`, POST - Email templates
- PUT `/email-templates/:id`, DELETE
- POST `/maintenance` - Toggle maintenance mode
- GET `/maintenance` - Maintenance status
- GET `/logs` - Admin activity logs

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (admin, super_admin, moderator)
- Middleware for protected routes
- Activity logging for audit trail

### Key Features
✅ Pagination (20 items per page, configurable)
✅ Search & filtering (users, content, etc.)
✅ Role-based restrictions (super_admin only for deletions)
✅ Admin activity logging
✅ Transaction support for data consistency
✅ Indexes for performance optimization

## Frontend Implementation Details

### Pages & Features

**Login Page**
- Email/password authentication
- Error handling
- Redirect on successful login
- Persistent session with localStorage

**Dashboard**
- 6 key metric cards (users, sessions, questions, accuracy, revenue, subscriptions)
- Line chart for sessions over time
- Bar chart for performance by subject
- Top performers table with sorting
- Real-time refresh capability

**User Management**
- Paginated user list (20 per page)
- Search by name/email
- Filter by user type (student/parent) and status
- User profile sidebar with detailed stats
- Suspend/unsuspend functionality
- Delete user with confirmation
- Last login tracking

**Content Management**
- Tab-based interface (Courses, Questions, Books)
- Create/edit/delete operations
- Inline form with validation
- Pagination support
- Course question count tracking

**Revenue & Subscriptions**
- Period selector (week/month/year)
- Revenue metrics (total, new, active, cancelled)
- Revenue over time chart
- Revenue by plan breakdown
- Subscription management (renew, cancel)
- Status badges

**Settings**
- General configuration
- Email template management
- Maintenance mode toggle
- Admin activity logs
- CRUD operations for templates

### State Management (Zustand)
```typescript
useAdminStore: {
  admin, token, isAuthenticated
  setAdmin(), setToken(), logout()
}

useUIStore: {
  sidebarOpen, currentPage
  setSidebarOpen(), setCurrentPage()
}
```

### UI/UX Features
- Responsive design (desktop, tablet, mobile)
- Sidebar navigation with hover effects
- Consistent color scheme (purple gradient)
- Data tables with sorting/pagination
- Modal dialogs for confirmations
- Error banners & validation
- Loading states
- Toast notifications ready

## Integration Points

### Database Connection
```typescript
// backend/config/database.ts
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});
```

### API Client Configuration
```typescript
// frontend/src/services/api.ts
const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Auto-attach JWT token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Protected Routes
```typescript
// frontend/src/components/AdminLayout.tsx
if (!isAuthenticated) {
  return <Navigate to="/login" replace />;
}
```

## Testing the Admin Dashboard

### 1. Start Backend
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:5000
```

### 2. Start Frontend
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

### 3. Login
```
Email: admin@getknowledge.com
Password: (Your hashed password from DB)
```

### 4. Test Workflows
- Create a new course
- Add practice questions
- Suspend a user
- View analytics
- Test revenue tracking
- Update email template
- Toggle maintenance mode

## Performance Optimizations

✅ Database indexes on frequently queried columns
✅ JWT caching in localStorage
✅ Pagination to limit data transfer
✅ Lazy loading of components
✅ Efficient re-renders with Zustand
✅ GZIP compression ready
✅ Query optimization with specific SELECT fields

## Security Measures

✅ Password hashing with bcrypt
✅ JWT token expiration
✅ CORS configuration
✅ SQL injection protection (parameterized queries)
✅ Role-based access control
✅ Activity audit logging
✅ Admin-only routes middleware

## Deployment Checklist

- [ ] Set production environment variables
- [ ] Configure PostgreSQL backup strategy
- [ ] Set up SSL/TLS certificates
- [ ] Enable CORS for production domain
- [ ] Configure database connection pooling
- [ ] Set up monitoring & alerting
- [ ] Implement rate limiting
- [ ] Enable request logging
- [ ] Schedule database backups
- [ ] Set up automated deployments

## Next Steps

1. **Email Service Integration**
   - Configure SMTP for email templates
   - Test welcome/notification emails

2. **File Upload**
   - Add PDF upload for library books
   - Implement file validation

3. **Payment Integration**
   - Connect payment gateway (Paystack, Stripe)
   - Handle subscription webhooks

4. **Real-time Features**
   - WebSocket for live metrics
   - Admin notifications

5. **Advanced Analytics**
   - Export reports to PDF/Excel
   - Custom date range analytics
   - Comparison views

6. **Performance Features**
   - Caching layer (Redis)
   - Search optimization (Elasticsearch)
   - Background jobs (Bull queue)

## Support & Maintenance

- Monitor admin logs regularly
- Keep backups up-to-date
- Review security logs weekly
- Update dependencies monthly
- Test disaster recovery quarterly

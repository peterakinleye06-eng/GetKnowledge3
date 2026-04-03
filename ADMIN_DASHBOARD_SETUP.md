# GetKnowledge Admin Dashboard - Setup Instructions

## Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install express cors dotenv pg jsonwebtoken bcrypt typescript ts-node
```

### 2. Environment Variables
Create `.env` file in backend root:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=getknowledge
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_key_min_32_chars
NODE_ENV=development
```

### 3. Database Setup
```bash
# Connect to PostgreSQL and run the schema
psql -U postgres -d getknowledge -f config/database.sql

# Or run migrations using a migration tool
```

### 4. Create Initial Admin User
```sql
INSERT INTO admin_users (email, password_hash, firstName, lastName, role, status)
VALUES (
  'admin@getknowledge.com',
  '$2b$10$your_bcrypted_password_hash', -- Generate with bcrypt
  'Admin',
  'User',
  'super_admin',
  'active'
);
```

### 5. Build and Run
```bash
npm run build
npm start
```

Server runs on `http://localhost:5000`

## Frontend Setup

### 1. Create React App
```bash
npx create-react-app admin-dashboard --template typescript
cd admin-dashboard
```

### 2. Install Dependencies
```bash
npm install react-router-dom zustand axios recharts
```

### 3. Copy Frontend Files
Copy all files from `frontend/src/` into your React app's `src/` directory

### 4. Environment Variables
Create `.env` file:
```env
REACT_APP_API_URL=http://localhost:5000/api/admin
```

### 5. Run Development Server
```bash
npm start
```

App runs on `http://localhost:3000`

## API Endpoints Summary

### Authentication
- `POST /api/admin/auth/login` - Admin login
- `GET /api/admin/auth/me` - Get current admin
- `POST /api/admin/auth/logout` - Logout

### Dashboard
- `GET /api/admin/dashboard/metrics` - Get dashboard metrics
- `GET /api/admin/dashboard/analytics` - Get analytics data
- `GET /api/admin/dashboard/performance` - Performance by subject
- `GET /api/admin/dashboard/exam-stats` - Exam statistics
- `GET /api/admin/dashboard/top-performers` - Top students

### User Management
- `GET /api/admin/users` - List users (with pagination/filters)
- `GET /api/admin/users/:userId` - Get user details
- `POST /api/admin/users/:userId/suspend` - Suspend user
- `POST /api/admin/users/:userId/unsuspend` - Unsuspend user
- `DELETE /api/admin/users/:userId` - Delete user
- `GET /api/admin/users/:userId/stats` - User statistics

### Content Management
- `GET/POST /api/admin/courses` - Manage courses
- `PUT/DELETE /api/admin/courses/:courseId` - Update/delete course
- `GET/POST /api/admin/questions` - Manage questions
- `PUT/DELETE /api/admin/questions/:questionId` - Update/delete question
- `GET/POST /api/admin/books` - Manage books
- `PUT/DELETE /api/admin/books/:bookId` - Update/delete book

### Revenue & Subscriptions
- `GET /api/admin/subscriptions` - List subscriptions
- `GET /api/admin/revenue/metrics` - Revenue metrics
- `GET /api/admin/revenue/over-time` - Revenue over time
- `POST /api/admin/subscriptions` - Create subscription
- `POST /api/admin/subscriptions/:id/cancel` - Cancel subscription
- `POST /api/admin/subscriptions/:id/renew` - Renew subscription

### Settings
- `GET/POST /api/admin/config` - System configuration
- `GET/POST /api/admin/email-templates` - Email templates
- `POST /api/admin/maintenance` - Toggle maintenance mode
- `GET /api/admin/logs` - Admin activity logs

## Features Implemented

✅ Admin Authentication with JWT
✅ Dashboard with key metrics and charts
✅ User Management with suspension/deletion
✅ Content Management (Courses, Questions, Books)
✅ Revenue tracking and subscription management
✅ System settings and email templates
✅ Admin activity logging
✅ Maintenance mode
✅ Pagination and filtering
✅ Role-based access control
✅ Responsive design
✅ Production-ready code

## Database Schema

Tables created:
- `admin_users` - Admin accounts
- `users` - Student/parent accounts
- `courses` - Exam courses
- `practice_questions` - MCQ questions
- `practice_sessions` - User practice sessions
- `user_answers` - Detailed answer tracking
- `daily_challenges` - Daily challenge data
- `library_books` - Digital library books
- `subscriptions` - User subscriptions
- `system_config` - Configuration settings
- `email_templates` - Email templates
- `admin_logs` - Activity audit trail

## Authentication Flow

1. Admin logs in with email/password on `/login`
2. Backend validates credentials and returns JWT token
3. Token stored in localStorage
4. Token sent with all API requests in Authorization header
5. Protected routes check token validity

## Next Steps

1. Deploy PostgreSQL database
2. Set up email service for email templates
3. Configure payment gateway integration
4. Set up file storage for uploads
5. Implement real-time notifications
6. Add analytics export functionality
7. Set up automated backups

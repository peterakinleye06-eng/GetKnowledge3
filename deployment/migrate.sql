-- ============================================================================
-- GetKnowledge Production Database Migration Script
-- ============================================================================
-- This script sets up the production database from scratch
-- Run this after connecting to your DigitalOcean Managed PostgreSQL cluster
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- Admin User Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on email for login performance
CREATE INDEX idx_admin_users_email ON admin_users(email);
CREATE INDEX idx_admin_users_status ON admin_users(status);
CREATE INDEX idx_admin_users_created_at ON admin_users(created_at DESC);

-- ============================================================================
-- Users Table (Students and Parents)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  userType VARCHAR(20) NOT NULL,
  schoolName VARCHAR(255),
  state VARCHAR(100),
  examTarget VARCHAR(50),
  profileImageUrl VARCHAR(500),
  bio TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  account_suspended BOOLEAN DEFAULT FALSE,
  suspension_reason TEXT,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_userType ON users(userType);
CREATE INDEX idx_users_examTarget ON users(examTarget);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_search ON users USING GIN (to_tsvector('english', firstName || ' ' || lastName || ' ' || email));

-- ============================================================================
-- Courses Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  examType VARCHAR(50) NOT NULL,
  iconUrl VARCHAR(500),
  total_questions INT DEFAULT 0,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_courses_examType ON courses(examType);
CREATE INDEX idx_courses_active ON courses(active);
CREATE INDEX idx_courses_created_at ON courses(created_at DESC);

-- ============================================================================
-- Practice Questions Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS practice_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  courseId UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  questionText TEXT NOT NULL,
  options JSONB NOT NULL,
  correctAnswer VARCHAR(1) NOT NULL,
  examYear INT NOT NULL,
  examType VARCHAR(50) NOT NULL,
  difficultyLevel VARCHAR(20) NOT NULL,
  questionNumber INT NOT NULL,
  subject VARCHAR(100),
  explanation TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for query performance
CREATE INDEX idx_practice_questions_courseId ON practice_questions(courseId);
CREATE INDEX idx_practice_questions_examType ON practice_questions(examType, examYear);
CREATE INDEX idx_practice_questions_difficulty ON practice_questions(difficultyLevel);
CREATE INDEX idx_practice_questions_subject ON practice_questions(subject);
CREATE INDEX idx_practice_questions_created_at ON practice_questions(created_at DESC);

-- ============================================================================
-- Practice Sessions Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS practice_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  courseId UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  courseTitle VARCHAR(255) NOT NULL,
  score DECIMAL(5, 2) NOT NULL,
  correctAnswers INT NOT NULL,
  totalQuestions INT NOT NULL,
  durationMinutes INT NOT NULL,
  startedAt TIMESTAMP NOT NULL,
  completedAt TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for analytics queries
CREATE INDEX idx_practice_sessions_userId ON practice_sessions(userId);
CREATE INDEX idx_practice_sessions_courseId ON practice_sessions(courseId);
CREATE INDEX idx_practice_sessions_completedAt ON practice_sessions(completedAt DESC);
CREATE INDEX idx_practice_sessions_userId_completedAt ON practice_sessions(userId, completedAt DESC);

-- ============================================================================
-- User Answers Table (For Detailed Tracking)
-- ============================================================================
CREATE TABLE IF NOT EXISTS user_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sessionId UUID NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
  questionId UUID NOT NULL REFERENCES practice_questions(id) ON DELETE CASCADE,
  userAnswer VARCHAR(1),
  isCorrect BOOLEAN NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_user_answers_sessionId ON user_answers(sessionId);
CREATE INDEX idx_user_answers_questionId ON user_answers(questionId);

-- ============================================================================
-- Daily Challenges Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS daily_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  courseId UUID NOT NULL REFERENCES courses(id),
  challengeType VARCHAR(50) NOT NULL,
  questionText TEXT NOT NULL,
  description TEXT,
  difficultyLevel VARCHAR(20) NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_daily_challenges_date ON daily_challenges(date DESC);
CREATE INDEX idx_daily_challenges_active ON daily_challenges(active);

-- ============================================================================
-- Admin Activity Audit Log
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES admin_users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  resource_id UUID,
  changes JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  status VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for audit queries
CREATE INDEX idx_admin_audit_log_admin_id ON admin_audit_log(admin_id);
CREATE INDEX idx_admin_audit_log_action ON admin_audit_log(action);
CREATE INDEX idx_admin_audit_log_created_at ON admin_audit_log(created_at DESC);
CREATE INDEX idx_admin_audit_log_resource ON admin_audit_log(resource_type, resource_id);

-- ============================================================================
-- User Activity Log (For Analytics)
-- ============================================================================
CREATE TABLE IF NOT EXISTS user_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_type VARCHAR(50) NOT NULL,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_user_activity_log_userId ON user_activity_log(userId);
CREATE INDEX idx_user_activity_log_activity_type ON user_activity_log(activity_type);
CREATE INDEX idx_user_activity_log_created_at ON user_activity_log(created_at DESC);

-- ============================================================================
-- Subscriptions & Payments Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID NOT NULL REFERENCES users(id),
  plan_name VARCHAR(100),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  price DECIMAL(10, 2),
  start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  end_date TIMESTAMP,
  renewable BOOLEAN DEFAULT TRUE,
  payment_method VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_subscriptions_userId ON subscriptions(userId);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_end_date ON subscriptions(end_date);

-- ============================================================================
-- Payment History Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS payment_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriptionId UUID REFERENCES subscriptions(id),
  userId UUID NOT NULL REFERENCES users(id),
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  payment_method VARCHAR(50),
  transaction_id VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_payment_history_userId ON payment_history(userId);
CREATE INDEX idx_payment_history_subscriptionId ON payment_history(subscriptionId);
CREATE INDEX idx_payment_history_status ON payment_history(status);
CREATE INDEX idx_payment_history_created_at ON payment_history(created_at DESC);

-- ============================================================================
-- Create or Replace Functions
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_admin_users_updated_at
BEFORE UPDATE ON admin_users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at
BEFORE UPDATE ON courses
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_practice_questions_updated_at
BEFORE UPDATE ON practice_questions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at
BEFORE UPDATE ON subscriptions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Create Analytic Views for Dashboards
-- ============================================================================

-- Daily active users view
CREATE OR REPLACE VIEW daily_active_users AS
SELECT 
  DATE(created_at) as date,
  COUNT(DISTINCT userId) as active_users
FROM practice_sessions
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- Course performance view
CREATE OR REPLACE VIEW course_performance AS
SELECT 
  c.id,
  c.title,
  COUNT(DISTINCT ps.userId) as user_count,
  COUNT(ps.id) as session_count,
  ROUND(AVG(ps.score)::numeric, 2) as avg_score,
  ROUND(STDDEV(ps.score)::numeric, 2) as score_stddev,
  MAX(ps.completedAt) as last_attempt
FROM courses c
LEFT JOIN practice_sessions ps ON c.id = ps.courseId
GROUP BY c.id, c.title;

-- Exam type statistics view
CREATE OR REPLACE VIEW exam_type_statistics AS
SELECT 
  pq.examType,
  pq.examYear,
  COUNT(DISTINCT pq.id) as total_questions,
  COUNT(DISTINCT ps.userId) as users_attempted,
  ROUND(AVG(ps.score)::numeric, 2) as avg_score,
  COUNT(DISTINCT ps.id) as session_count
FROM practice_questions pq
LEFT JOIN practice_sessions ps ON pq.courseId = ps.courseId
GROUP BY pq.examType, pq.examYear;

-- ============================================================================
-- Sample Data (Optional - Remove in production)
-- ============================================================================

-- Only run this if starting fresh and need sample data
-- Uncomment these lines to add sample data for testing

/*
-- Create a sample admin user (password: admin123, run this in app to hash)
INSERT INTO admin_users (email, firstName, lastName, password_hash, role, status)
VALUES ('admin@getknowledge.com', 'Admin', 'User', '$2b$10$...', 'admin', 'active');

-- Create a sample course
INSERT INTO courses (title, description, examType)
VALUES ('JEE Main 2024', 'Complete JEE Main Practice Course', 'JEE_MAIN');
*/

-- ============================================================================
-- End of Migration Script
-- ============================================================================

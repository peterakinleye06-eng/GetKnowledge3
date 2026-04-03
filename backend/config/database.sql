-- Admin User Table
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

-- Users table (students and parents) - extended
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

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  examType VARCHAR(50) NOT NULL,
  iconUrl VARCHAR(500),
  total_questions INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Practice Questions table
CREATE TABLE IF NOT EXISTS practice_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  courseId UUID REFERENCES courses(id),
  questionText TEXT NOT NULL,
  options JSONB NOT NULL,
  correctAnswer VARCHAR(1) NOT NULL,
  examYear INT NOT NULL,
  examType VARCHAR(50) NOT NULL,
  difficultyLevel VARCHAR(20) NOT NULL,
  questionNumber INT NOT NULL,
  subject VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Practice Sessions table
CREATE TABLE IF NOT EXISTS practice_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES users(id),
  courseId UUID REFERENCES courses(id),
  courseTitle VARCHAR(255) NOT NULL,
  score DECIMAL(5, 2) NOT NULL,
  correctAnswers INT NOT NULL,
  totalQuestions INT NOT NULL,
  durationMinutes INT NOT NULL,
  startedAt TIMESTAMP NOT NULL,
  completedAt TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Answers table (for detailed tracking)
CREATE TABLE IF NOT EXISTS user_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sessionId UUID REFERENCES practice_sessions(id),
  questionId UUID REFERENCES practice_questions(id),
  userAnswer VARCHAR(1),
  isCorrect BOOLEAN NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Daily Challenges table
CREATE TABLE IF NOT EXISTS daily_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  courseId UUID REFERENCES courses(id),
  challengeType VARCHAR(50) NOT NULL,
  questionText TEXT NOT NULL,
  description TEXT,
  difficultyLevel VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Daily Challenge Completion
CREATE TABLE IF NOT EXISTS user_daily_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES users(id),
  challengeId UUID REFERENCES daily_challenges(id),
  isCompleted BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(userId, challengeId)
);

-- Streaks table
CREATE TABLE IF NOT EXISTS streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES users(id) UNIQUE,
  currentStreak INT DEFAULT 0,
  longestStreak INT DEFAULT 0,
  lastCompletedDate DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Library Books table
CREATE TABLE IF NOT EXISTS library_books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  coverImageUrl VARCHAR(500),
  subject VARCHAR(100) NOT NULL,
  examType VARCHAR(50) NOT NULL,
  fileSizeMb INT,
  filePath VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Library Progress
CREATE TABLE IF NOT EXISTS user_library_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES users(id),
  bookId UUID REFERENCES library_books(id),
  progressPercentage INT DEFAULT 0,
  isCompleted BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(userId, bookId)
);

-- Subscriptions/Membership table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID REFERENCES users(id),
  planType VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  startDate TIMESTAMP NOT NULL,
  endDate TIMESTAMP,
  price DECIMAL(10, 2) NOT NULL,
  paymentMethod VARCHAR(50),
  transactionId VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System Configuration table
CREATE TABLE IF NOT EXISTS system_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  configKey VARCHAR(255) UNIQUE NOT NULL,
  configValue TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Email Templates table
CREATE TABLE IF NOT EXISTS email_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  templateName VARCHAR(255) UNIQUE NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  variables JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin Activity Logs
CREATE TABLE IF NOT EXISTS admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  adminId UUID REFERENCES admin_users(id),
  action VARCHAR(100) NOT NULL,
  entityType VARCHAR(50),
  entityId UUID,
  changes JSONB,
  ipAddress VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Creating indexes for better query performance
CREATE INDEX idx_practice_sessions_userId ON practice_sessions(userId);
CREATE INDEX idx_practice_sessions_courseId ON practice_sessions(courseId);
CREATE INDEX idx_practice_sessions_createdAt ON practice_sessions(created_at);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_courses_examType ON courses(examType);
CREATE INDEX idx_practice_questions_courseId ON practice_questions(courseId);
CREATE INDEX idx_admin_users_email ON admin_users(email);
CREATE INDEX idx_daily_challenges_date ON daily_challenges(date);
CREATE INDEX idx_subscriptions_userId ON subscriptions(userId);
CREATE INDEX idx_admin_logs_createdAt ON admin_logs(created_at);

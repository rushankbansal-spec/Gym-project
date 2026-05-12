-- GymPro Database Schema
-- SQLite DDL

-- Users table (authentication)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin', 'trainer', 'member')),
  full_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Members table
CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  age INTEGER,
  gender TEXT CHECK(gender IN ('male', 'female', 'other')),
  height_cm REAL,
  weight_kg REAL,
  contact_phone TEXT,
  contact_email TEXT,
  membership_id TEXT UNIQUE NOT NULL,
  membership_type TEXT NOT NULL CHECK(membership_type IN ('basic', 'standard', 'premium', 'personal_training')),
  membership_start TEXT NOT NULL,
  membership_expiry TEXT NOT NULL,
  payment_status TEXT DEFAULT 'pending' CHECK(payment_status IN ('paid', 'pending', 'overdue')),
  fitness_goals TEXT,
  bmi REAL,
  profile_photo TEXT,
  trainer_id TEXT REFERENCES trainers(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'expired')),
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Trainers table
CREATE TABLE IF NOT EXISTS trainers (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  specialization TEXT,
  experience_years INTEGER DEFAULT 0,
  contact_phone TEXT,
  contact_email TEXT,
  schedule TEXT, -- JSON string
  profile_photo TEXT,
  bio TEXT,
  rating REAL DEFAULT 4.5,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Membership plans table
CREATE TABLE IF NOT EXISTS membership_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  duration_months INTEGER NOT NULL,
  features TEXT, -- JSON string array
  tier_order INTEGER NOT NULL,
  is_popular INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Meal plans table
CREATE TABLE IF NOT EXISTS meal_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  goal_type TEXT NOT NULL CHECK(goal_type IN ('weight_loss', 'muscle_gain', 'maintenance')),
  breakfast TEXT, -- JSON string
  lunch TEXT,
  snacks TEXT,
  dinner TEXT,
  total_calories INTEGER,
  protein_g INTEGER,
  carbs_g INTEGER,
  fats_g INTEGER,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Workout plans table
CREATE TABLE IF NOT EXISTS workout_plans (
  id TEXT PRIMARY KEY,
  trainer_id TEXT REFERENCES trainers(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  muscle_group TEXT NOT NULL,
  day_of_week TEXT NOT NULL,
  exercises TEXT NOT NULL, -- JSON array [{name, sets, reps, rest_seconds, icon}]
  difficulty TEXT DEFAULT 'intermediate' CHECK(difficulty IN ('beginner', 'intermediate', 'advanced')),
  duration_minutes INTEGER DEFAULT 60,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  check_in TEXT NOT NULL,
  check_out TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  amount REAL NOT NULL,
  payment_date TEXT NOT NULL,
  status TEXT DEFAULT 'completed' CHECK(status IN ('completed', 'pending', 'failed', 'refunded')),
  plan_id TEXT REFERENCES membership_plans(id),
  payment_method TEXT DEFAULT 'card',
  created_at TEXT DEFAULT (datetime('now'))
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK(type IN ('info', 'success', 'warning', 'error')),
  is_read INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Progress logs table
CREATE TABLE IF NOT EXISTS progress_logs (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  log_date TEXT NOT NULL,
  weight_kg REAL,
  bmi REAL,
  body_fat_pct REAL,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_members_membership_type ON members(membership_type);
CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
CREATE INDEX IF NOT EXISTS idx_members_payment_status ON members(payment_status);
CREATE INDEX IF NOT EXISTS idx_members_trainer_id ON members(trainer_id);
CREATE INDEX IF NOT EXISTS idx_members_membership_id ON members(membership_id);
CREATE INDEX IF NOT EXISTS idx_attendance_member_id ON attendance(member_id);
CREATE INDEX IF NOT EXISTS idx_attendance_check_in ON attendance(check_in);
CREATE INDEX IF NOT EXISTS idx_payments_member_id ON payments(member_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_logs_member_id ON progress_logs(member_id);
CREATE INDEX IF NOT EXISTS idx_workout_plans_muscle_group ON workout_plans(muscle_group);
CREATE INDEX IF NOT EXISTS idx_meal_plans_goal_type ON meal_plans(goal_type);

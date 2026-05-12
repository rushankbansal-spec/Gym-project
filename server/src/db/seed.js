import initSqlJs from 'sql.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'gympro.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

// Ensure data dir
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Delete existing DB for clean seed
if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);

const SQL = await initSqlJs();
const rawDb = new SQL.Database();
rawDb.run('PRAGMA foreign_keys = ON');

const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
rawDb.run(schema);

// Wrapper to mimic better-sqlite3 API
const db = {
  prepare(sql) {
    return {
      get(...params) {
        const stmt = rawDb.prepare(sql);
        if (params.length > 0) stmt.bind(params);
        if (stmt.step()) {
          const cols = stmt.getColumnNames();
          const vals = stmt.get();
          const row = {};
          cols.forEach((col, i) => { row[col] = vals[i]; });
          stmt.free();
          return row;
        }
        stmt.free();
        return undefined;
      },
      all(...params) {
        const results = [];
        const stmt = rawDb.prepare(sql);
        if (params.length > 0) stmt.bind(params);
        while (stmt.step()) {
          const cols = stmt.getColumnNames();
          const vals = stmt.get();
          const row = {};
          cols.forEach((col, i) => { row[col] = vals[i]; });
          results.push(row);
        }
        stmt.free();
        return results;
      },
      run(...params) {
        rawDb.run(sql, params);
        return { changes: rawDb.getRowsModified() };
      }
    };
  },
  close() {
    const data = rawDb.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
    rawDb.close();
  }
};

console.log('🌱 Seeding GymPro database...\n');

const salt = bcrypt.genSaltSync(10);
const hash = (pw) => bcrypt.hashSync(pw, salt);

// ========== USERS ==========
const users = [
  { id: uuidv4(), email: 'admin@gympro.com', password_hash: hash('admin123'), role: 'admin', full_name: 'Arjun Mehta' },
  { id: uuidv4(), email: 'trainer1@gympro.com', password_hash: hash('trainer123'), role: 'trainer', full_name: 'Vikram Singh' },
  { id: uuidv4(), email: 'trainer2@gympro.com', password_hash: hash('trainer123'), role: 'trainer', full_name: 'Priya Sharma' },
  { id: uuidv4(), email: 'trainer3@gympro.com', password_hash: hash('trainer123'), role: 'trainer', full_name: 'Rahul Kapoor' },
  { id: uuidv4(), email: 'trainer4@gympro.com', password_hash: hash('trainer123'), role: 'trainer', full_name: 'Ananya Desai' },
  { id: uuidv4(), email: 'trainer5@gympro.com', password_hash: hash('trainer123'), role: 'trainer', full_name: 'Karan Patel' },
];

const insertUser = db.prepare('INSERT INTO users (id, email, password_hash, role, full_name) VALUES (?, ?, ?, ?, ?)');
users.forEach(u => insertUser.run(u.id, u.email, u.password_hash, u.role, u.full_name));
console.log(`✅ ${users.length} users created`);

// ========== TRAINERS ==========
const trainerData = [
  { full_name: 'Vikram Singh', specialization: 'Strength & Conditioning', experience_years: 8, contact_phone: '+91 98765 43210', contact_email: 'trainer1@gympro.com', bio: 'Former national-level powerlifter with expertise in strength training and athletic conditioning.', rating: 4.9 },
  { full_name: 'Priya Sharma', specialization: 'Yoga & Flexibility', experience_years: 6, contact_phone: '+91 98765 43211', contact_email: 'trainer2@gympro.com', bio: 'Certified yoga instructor specializing in Hatha and Vinyasa with focus on flexibility and mindfulness.', rating: 4.8 },
  { full_name: 'Rahul Kapoor', specialization: 'HIIT & Cardio', experience_years: 5, contact_phone: '+91 98765 43212', contact_email: 'trainer3@gympro.com', bio: 'High-intensity interval training specialist with a passion for cardiovascular fitness.', rating: 4.7 },
  { full_name: 'Ananya Desai', specialization: 'Nutrition & Weight Loss', experience_years: 7, contact_phone: '+91 98765 43213', contact_email: 'trainer4@gympro.com', bio: 'Certified nutritionist and weight management coach helping clients achieve sustainable results.', rating: 4.8 },
  { full_name: 'Karan Patel', specialization: 'Bodybuilding', experience_years: 10, contact_phone: '+91 98765 43214', contact_email: 'trainer5@gympro.com', bio: 'Competitive bodybuilder with a decade of experience in muscle hypertrophy and contest preparation.', rating: 4.9 },
];

const scheduleTemplates = [
  { monday: '6:00 AM - 12:00 PM', tuesday: '6:00 AM - 12:00 PM', wednesday: '6:00 AM - 12:00 PM', thursday: '6:00 AM - 12:00 PM', friday: '6:00 AM - 12:00 PM', saturday: '8:00 AM - 1:00 PM' },
  { monday: '2:00 PM - 9:00 PM', tuesday: '2:00 PM - 9:00 PM', wednesday: '2:00 PM - 9:00 PM', thursday: '2:00 PM - 9:00 PM', friday: '2:00 PM - 9:00 PM', saturday: '10:00 AM - 3:00 PM' },
];

const trainerIds = [];
const insertTrainer = db.prepare('INSERT INTO trainers (id, user_id, full_name, specialization, experience_years, contact_phone, contact_email, schedule, bio, rating) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
trainerData.forEach((t, i) => {
  const id = uuidv4();
  trainerIds.push(id);
  insertTrainer.run(id, users[i + 1].id, t.full_name, t.specialization, t.experience_years, t.contact_phone, t.contact_email, JSON.stringify(scheduleTemplates[i % 2]), t.bio, t.rating);
});
console.log(`✅ ${trainerIds.length} trainers created`);

// ========== MEMBERSHIP PLANS ==========
const plans = [
  { id: uuidv4(), name: 'Basic', price: 999, duration_months: 1, tier_order: 1, is_popular: 0, features: JSON.stringify(['Access to gym floor', 'Locker room access', 'Free WiFi', 'Basic equipment usage', 'Open gym hours']) },
  { id: uuidv4(), name: 'Standard', price: 2499, duration_months: 3, tier_order: 2, is_popular: 1, features: JSON.stringify(['Everything in Basic', 'Group fitness classes', 'Cardio zone access', 'Nutrition guidance', 'Progress tracking', 'Sauna access']) },
  { id: uuidv4(), name: 'Premium', price: 4999, duration_months: 6, tier_order: 3, is_popular: 0, features: JSON.stringify(['Everything in Standard', 'Personal trainer (2x/week)', 'Custom meal plan', 'Body composition analysis', 'Priority booking', 'Supplement discounts', 'Guest passes (2/month)']) },
  { id: uuidv4(), name: 'Personal Training', price: 9999, duration_months: 3, tier_order: 4, is_popular: 0, features: JSON.stringify(['Everything in Premium', 'Dedicated personal trainer', 'Daily workout plans', 'Weekly progress review', '24/7 trainer support', 'Competition preparation', 'Recovery sessions', 'Premium supplements']) },
];

const insertPlan = db.prepare('INSERT INTO membership_plans (id, name, price, duration_months, features, tier_order, is_popular) VALUES (?, ?, ?, ?, ?, ?, ?)');
plans.forEach(p => insertPlan.run(p.id, p.name, p.price, p.duration_months, p.features, p.tier_order, p.is_popular));
console.log(`✅ ${plans.length} membership plans created`);

// ========== MEMBERS (60) ==========
const firstNames = ['Aarav','Vivaan','Aditya','Sai','Arjun','Reyansh','Ayaan','Krishna','Ishaan','Shaurya','Diya','Ananya','Aadhya','Saanvi','Myra','Ira','Anika','Riya','Kavya','Zara','Rohan','Varun','Nikhil','Deepak','Suresh','Amit','Raj','Manish','Pooja','Neha','Sneha','Divya','Akshay','Siddharth','Pranav','Gaurav','Harsh','Mohit','Tushar','Kunal','Sakshi','Pallavi','Tanvi','Meera','Swati','Komal','Nidhi','Shruti','Geeta','Radha','Vijay','Ravi','Ashwin','Dev','Aryan','Kartik','Lakshmi','Parvati','Suman','Rekha'];
const lastNames = ['Patel','Shah','Kumar','Singh','Gupta','Sharma','Verma','Joshi','Mehta','Desai','Reddy','Nair','Iyer','Rao','Kapoor','Malhotra','Chauhan','Thakur','Bhatia','Agarwal'];
const fitnessGoals = ['Weight Loss', 'Muscle Gain', 'General Fitness', 'Flexibility', 'Endurance', 'Strength Training', 'Body Toning', 'Athletic Performance', 'Stress Relief', 'Rehabilitation'];
const memberTypes = ['basic', 'standard', 'premium', 'personal_training'];
const genders = ['male', 'female'];
const payStatuses = ['paid', 'paid', 'paid', 'pending', 'overdue'];
const statuses = ['active', 'active', 'active', 'active', 'inactive', 'expired'];

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDate(d) {
  return d.toISOString().split('T')[0];
}

const memberIds = [];
const insertMember = db.prepare(`INSERT INTO members (id, full_name, age, gender, height_cm, weight_kg, contact_phone, contact_email, membership_id, membership_type, membership_start, membership_expiry, payment_status, fitness_goals, bmi, trainer_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

for (let i = 0; i < 60; i++) {
  const id = uuidv4();
  memberIds.push(id);
  const fn = firstNames[i % firstNames.length];
  const ln = lastNames[i % lastNames.length];
  const full_name = `${fn} ${ln}`;
  const age = 18 + Math.floor(Math.random() * 42);
  const gender = genders[Math.floor(Math.random() * genders.length)];
  const height = 150 + Math.floor(Math.random() * 40);
  const weight = 50 + Math.floor(Math.random() * 50);
  const bmi = Math.round((weight / ((height / 100) ** 2)) * 10) / 10;
  const phone = `+91 ${90000 + Math.floor(Math.random() * 9999)} ${10000 + Math.floor(Math.random() * 89999)}`;
  const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@email.com`;
  const memId = `GYM-${100001 + i}`;
  const memType = memberTypes[Math.floor(Math.random() * memberTypes.length)];
  const start = randomDate(new Date('2025-06-01'), new Date('2026-04-01'));
  const durationMap = { basic: 1, standard: 3, premium: 6, personal_training: 3 };
  const expiry = new Date(start);
  expiry.setMonth(expiry.getMonth() + durationMap[memType]);
  const payStatus = payStatuses[Math.floor(Math.random() * payStatuses.length)];
  const goals = fitnessGoals[Math.floor(Math.random() * fitnessGoals.length)];
  const trainerId = trainerIds[Math.floor(Math.random() * trainerIds.length)];
  const status = expiry < new Date() ? 'expired' : statuses[Math.floor(Math.random() * statuses.length)];

  insertMember.run(id, full_name, age, gender, height, weight, phone, email, memId, memType, formatDate(start), formatDate(expiry), payStatus, goals, bmi, trainerId, status);
}
console.log(`✅ ${memberIds.length} members created`);

// ========== MEAL PLANS ==========
const mealPlansData = [
  { name: 'Lean Cut Plan', goal_type: 'weight_loss', breakfast: ['Oatmeal with berries', 'Green tea', 'Egg white omelette'], lunch: ['Grilled chicken salad', 'Quinoa bowl', 'Steamed vegetables'], snacks: ['Protein shake', 'Almonds (10 pcs)', 'Apple'], dinner: ['Grilled fish', 'Brown rice (small)', 'Stir-fried veggies'], total_calories: 1600, protein_g: 120, carbs_g: 150, fats_g: 45 },
  { name: 'Fat Burner Plan', goal_type: 'weight_loss', breakfast: ['Greek yogurt parfait', 'Black coffee', 'Whole wheat toast'], lunch: ['Turkey wrap', 'Mixed greens', 'Lemon water'], snacks: ['Celery with peanut butter', 'Boiled eggs (2)'], dinner: ['Baked salmon', 'Asparagus', 'Sweet potato'], total_calories: 1500, protein_g: 130, carbs_g: 120, fats_g: 50 },
  { name: 'Keto Shred', goal_type: 'weight_loss', breakfast: ['Avocado eggs', 'Bulletproof coffee'], lunch: ['Caesar salad (no croutons)', 'Grilled paneer'], snacks: ['Cheese cubes', 'Walnuts'], dinner: ['Butter chicken (no rice)', 'Cauliflower mash'], total_calories: 1400, protein_g: 100, carbs_g: 30, fats_g: 100 },
  { name: 'Mass Gainer', goal_type: 'muscle_gain', breakfast: ['6 egg omelette', 'Banana shake', 'Whole wheat parathas (2)'], lunch: ['Chicken breast (200g)', 'Brown rice', 'Dal', 'Curd'], snacks: ['Mass gainer shake', 'Peanut butter sandwich', 'Banana'], dinner: ['Mutton curry', 'Roti (3)', 'Paneer bhurji'], total_calories: 3200, protein_g: 200, carbs_g: 350, fats_g: 90 },
  { name: 'Clean Bulk Plan', goal_type: 'muscle_gain', breakfast: ['Protein pancakes', 'Milk (500ml)', 'Mixed nuts'], lunch: ['Grilled chicken (250g)', 'Pasta', 'Broccoli'], snacks: ['Protein bar', 'Sweet potato', 'Whey shake'], dinner: ['Steak', 'Mashed potatoes', 'Green beans'], total_calories: 3000, protein_g: 180, carbs_g: 320, fats_g: 85 },
  { name: 'Veg Bulk Plan', goal_type: 'muscle_gain', breakfast: ['Paneer paratha (3)', 'Lassi', 'Sprouts'], lunch: ['Rajma rice', 'Paneer tikka', 'Raita'], snacks: ['Soy protein shake', 'Trail mix', 'Banana'], dinner: ['Chole', 'Roti (3)', 'Palak paneer'], total_calories: 2800, protein_g: 140, carbs_g: 380, fats_g: 75 },
  { name: 'Balanced Life Plan', goal_type: 'maintenance', breakfast: ['Muesli with milk', 'Fresh fruit', 'Boiled egg (2)'], lunch: ['Grilled chicken wrap', 'Salad', 'Buttermilk'], snacks: ['Fruit smoothie', 'Nuts (handful)'], dinner: ['Dal tadka', 'Roti (2)', 'Sabzi', 'Curd'], total_calories: 2200, protein_g: 110, carbs_g: 260, fats_g: 65 },
  { name: 'Active Lifestyle Plan', goal_type: 'maintenance', breakfast: ['Poha with peanuts', 'Chai', 'Boiled eggs (2)'], lunch: ['Fish curry', 'Steamed rice', 'Salad'], snacks: ['Protein balls', 'Coconut water'], dinner: ['Grilled tofu', 'Quinoa', 'Sautéed veggies'], total_calories: 2100, protein_g: 105, carbs_g: 240, fats_g: 70 },
  { name: 'Weekend Warrior', goal_type: 'maintenance', breakfast: ['Smoothie bowl', 'Toast with avocado'], lunch: ['Biryani (small portion)', 'Raita', 'Salad'], snacks: ['Dark chocolate (2 pcs)', 'Almonds'], dinner: ['Soup', 'Grilled sandwich', 'Fruit'], total_calories: 2000, protein_g: 90, carbs_g: 250, fats_g: 60 },
];

const insertMeal = db.prepare('INSERT INTO meal_plans (id, name, goal_type, breakfast, lunch, snacks, dinner, total_calories, protein_g, carbs_g, fats_g) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
mealPlansData.forEach(m => {
  insertMeal.run(uuidv4(), m.name, m.goal_type, JSON.stringify(m.breakfast), JSON.stringify(m.lunch), JSON.stringify(m.snacks), JSON.stringify(m.dinner), m.total_calories, m.protein_g, m.carbs_g, m.fats_g);
});
console.log(`✅ ${mealPlansData.length} meal plans created`);

// ========== WORKOUT PLANS ==========
const workoutData = [
  { name: 'Chest Blast', muscle_group: 'Chest', day_of_week: 'Monday', difficulty: 'intermediate', duration_minutes: 60, exercises: [{ name: 'Bench Press', sets: 4, reps: 10, rest_seconds: 90 }, { name: 'Incline Dumbbell Press', sets: 3, reps: 12, rest_seconds: 60 }, { name: 'Cable Flyes', sets: 3, reps: 15, rest_seconds: 60 }, { name: 'Push-ups', sets: 3, reps: 20, rest_seconds: 45 }, { name: 'Dips', sets: 3, reps: 12, rest_seconds: 60 }] },
  { name: 'Back Attack', muscle_group: 'Back', day_of_week: 'Tuesday', difficulty: 'intermediate', duration_minutes: 65, exercises: [{ name: 'Deadlift', sets: 4, reps: 8, rest_seconds: 120 }, { name: 'Pull-ups', sets: 4, reps: 10, rest_seconds: 90 }, { name: 'Barbell Rows', sets: 3, reps: 12, rest_seconds: 60 }, { name: 'Lat Pulldown', sets: 3, reps: 12, rest_seconds: 60 }, { name: 'Face Pulls', sets: 3, reps: 15, rest_seconds: 45 }] },
  { name: 'Leg Day', muscle_group: 'Legs', day_of_week: 'Wednesday', difficulty: 'advanced', duration_minutes: 70, exercises: [{ name: 'Squats', sets: 5, reps: 8, rest_seconds: 120 }, { name: 'Leg Press', sets: 4, reps: 12, rest_seconds: 90 }, { name: 'Romanian Deadlift', sets: 3, reps: 10, rest_seconds: 90 }, { name: 'Leg Curls', sets: 3, reps: 15, rest_seconds: 60 }, { name: 'Calf Raises', sets: 4, reps: 20, rest_seconds: 45 }] },
  { name: 'Shoulder Sculpt', muscle_group: 'Shoulders', day_of_week: 'Thursday', difficulty: 'intermediate', duration_minutes: 55, exercises: [{ name: 'Overhead Press', sets: 4, reps: 10, rest_seconds: 90 }, { name: 'Lateral Raises', sets: 4, reps: 15, rest_seconds: 45 }, { name: 'Front Raises', sets: 3, reps: 12, rest_seconds: 45 }, { name: 'Rear Delt Flyes', sets: 3, reps: 15, rest_seconds: 45 }, { name: 'Shrugs', sets: 3, reps: 15, rest_seconds: 60 }] },
  { name: 'Arm Day', muscle_group: 'Arms', day_of_week: 'Friday', difficulty: 'beginner', duration_minutes: 50, exercises: [{ name: 'Barbell Curls', sets: 4, reps: 12, rest_seconds: 60 }, { name: 'Tricep Pushdown', sets: 4, reps: 12, rest_seconds: 60 }, { name: 'Hammer Curls', sets: 3, reps: 12, rest_seconds: 45 }, { name: 'Skull Crushers', sets: 3, reps: 10, rest_seconds: 60 }, { name: 'Wrist Curls', sets: 3, reps: 20, rest_seconds: 30 }] },
  { name: 'Core Crusher', muscle_group: 'Core', day_of_week: 'Saturday', difficulty: 'intermediate', duration_minutes: 40, exercises: [{ name: 'Plank', sets: 3, reps: 60, rest_seconds: 30 }, { name: 'Russian Twists', sets: 3, reps: 20, rest_seconds: 30 }, { name: 'Leg Raises', sets: 3, reps: 15, rest_seconds: 30 }, { name: 'Mountain Climbers', sets: 3, reps: 30, rest_seconds: 30 }, { name: 'Ab Wheel Rollouts', sets: 3, reps: 10, rest_seconds: 45 }] },
];

const insertWorkout = db.prepare('INSERT INTO workout_plans (id, trainer_id, name, muscle_group, day_of_week, exercises, difficulty, duration_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
workoutData.forEach((w, i) => {
  insertWorkout.run(uuidv4(), trainerIds[i % trainerIds.length], w.name, w.muscle_group, w.day_of_week, JSON.stringify(w.exercises), w.difficulty, w.duration_minutes);
});
console.log(`✅ ${workoutData.length} workout plans created`);

// ========== ATTENDANCE (last 60 days) ==========
let attCount = 0;
const insertAttendance = db.prepare('INSERT INTO attendance (id, member_id, check_in, check_out) VALUES (?, ?, ?, ?)');
for (let day = 0; day < 60; day++) {
  const date = new Date();
  date.setDate(date.getDate() - day);
  const ds = formatDate(date);
  const numMembers = 15 + Math.floor(Math.random() * 30);
  const shuffled = [...memberIds].sort(() => Math.random() - 0.5).slice(0, numMembers);
  shuffled.forEach(mid => {
    const hour = 5 + Math.floor(Math.random() * 14);
    const checkIn = `${ds}T${String(hour).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`;
    const checkOut = `${ds}T${String(hour + 1 + Math.floor(Math.random() * 2)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`;
    insertAttendance.run(uuidv4(), mid, checkIn, checkOut);
    attCount++;
  });
}
console.log(`✅ ${attCount} attendance records created`);

// ========== PAYMENTS (last 6 months) ==========
let payCount = 0;
const priceMap = { basic: 999, standard: 2499, premium: 4999, personal_training: 9999 };
const insertPayment = db.prepare('INSERT INTO payments (id, member_id, amount, payment_date, status, payment_method) VALUES (?, ?, ?, ?, ?, ?)');
const members = db.prepare('SELECT id, membership_type FROM members').all();
members.forEach(m => {
  const numPayments = 1 + Math.floor(Math.random() * 3);
  for (let p = 0; p < numPayments; p++) {
    const date = randomDate(new Date('2025-11-01'), new Date());
    const methods = ['card', 'upi', 'cash', 'bank_transfer'];
    const statuses = ['completed', 'completed', 'completed', 'pending'];
    insertPayment.run(uuidv4(), m.id, priceMap[m.membership_type], formatDate(date), statuses[Math.floor(Math.random() * statuses.length)], methods[Math.floor(Math.random() * methods.length)]);
    payCount++;
  }
});
console.log(`✅ ${payCount} payment records created`);

// ========== PROGRESS LOGS ==========
let progCount = 0;
const insertProgress = db.prepare('INSERT INTO progress_logs (id, member_id, log_date, weight_kg, bmi, body_fat_pct, notes) VALUES (?, ?, ?, ?, ?, ?, ?)');
const membersForProgress = db.prepare('SELECT id, weight_kg, bmi FROM members').all();
membersForProgress.forEach(m => {
  if (!m.weight_kg) return;
  let w = m.weight_kg;
  for (let month = 5; month >= 0; month--) {
    const date = new Date();
    date.setMonth(date.getMonth() - month);
    w += (Math.random() - 0.55) * 2;
    const bmi = Math.round((w / (1.7 * 1.7)) * 10) / 10;
    const bf = Math.round((15 + Math.random() * 15) * 10) / 10;
    insertProgress.run(uuidv4(), m.id, formatDate(date), Math.round(w * 10) / 10, bmi, bf, '');
    progCount++;
  }
});
console.log(`✅ ${progCount} progress logs created`);

// ========== NOTIFICATIONS ==========
const notifs = [
  { title: 'Welcome to GymPro!', message: 'Your admin account has been set up successfully.', type: 'success' },
  { title: 'New Member Registered', message: '5 new members joined this week.', type: 'info' },
  { title: 'Payment Overdue', message: '3 members have overdue payments.', type: 'warning' },
  { title: 'Membership Expiring', message: '8 memberships expiring in the next 7 days.', type: 'warning' },
  { title: 'System Update', message: 'GymPro v2.0 is now available with new features.', type: 'info' },
];
const insertNotif = db.prepare('INSERT INTO notifications (id, user_id, title, message, type) VALUES (?, ?, ?, ?, ?)');
notifs.forEach(n => insertNotif.run(uuidv4(), users[0].id, n.title, n.message, n.type));
console.log(`✅ ${notifs.length} notifications created`);

console.log('\n🎉 Database seeded successfully!');
console.log(`\n📋 Login credentials:`);
console.log(`   Admin: admin@gympro.com / admin123`);
console.log(`   Trainer: trainer1@gympro.com / trainer123\n`);

db.close();

import { Router } from 'express';
import db from '../db/connection.js';
import { verifyToken } from '../middleware/auth.js';
import { generateId } from '../utils/helpers.js';

const router = Router();

router.get('/', verifyToken, (req, res) => {
  try {
    const { muscle_group, day_of_week, difficulty } = req.query;
    let where = [];
    let params = [];
    if (muscle_group) { where.push('muscle_group = ?'); params.push(muscle_group); }
    if (day_of_week) { where.push('day_of_week = ?'); params.push(day_of_week); }
    if (difficulty) { where.push('difficulty = ?'); params.push(difficulty); }
    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const workouts = db.prepare(`SELECT w.*, t.full_name as trainer_name FROM workout_plans w LEFT JOIN trainers t ON w.trainer_id = t.id ${whereClause} ORDER BY w.day_of_week`).all(...params);
    const parsed = workouts.map(w => ({ ...w, exercises: JSON.parse(w.exercises || '[]') }));
    res.json({ workouts: parsed });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.get('/:id', verifyToken, (req, res) => {
  try {
    const workout = db.prepare('SELECT w.*, t.full_name as trainer_name FROM workout_plans w LEFT JOIN trainers t ON w.trainer_id = t.id WHERE w.id = ?').get(req.params.id);
    if (!workout) return res.status(404).json({ error: 'Workout not found.' });
    workout.exercises = JSON.parse(workout.exercises || '[]');
    res.json({ workout });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.post('/', verifyToken, (req, res) => {
  try {
    const { trainer_id, name, muscle_group, day_of_week, exercises, difficulty, duration_minutes } = req.body;
    if (!name || !muscle_group || !day_of_week) return res.status(400).json({ error: 'Name, muscle group, and day are required.' });
    const id = generateId();
    db.prepare(`INSERT INTO workout_plans (id, trainer_id, name, muscle_group, day_of_week, exercises, difficulty, duration_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(id, trainer_id, name, muscle_group, day_of_week, JSON.stringify(exercises || []), difficulty || 'intermediate', duration_minutes || 60);
    const workout = db.prepare('SELECT * FROM workout_plans WHERE id = ?').get(id);
    workout.exercises = JSON.parse(workout.exercises || '[]');
    res.status(201).json({ workout });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

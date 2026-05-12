import { Router } from 'express';
import db from '../db/connection.js';
import { verifyToken } from '../middleware/auth.js';
import { generateId } from '../utils/helpers.js';

const router = Router();

router.get('/', verifyToken, (req, res) => {
  try {
    const { goal_type } = req.query;
    let meals;
    if (goal_type) {
      meals = db.prepare('SELECT * FROM meal_plans WHERE goal_type = ?').all(goal_type);
    } else {
      meals = db.prepare('SELECT * FROM meal_plans ORDER BY goal_type').all();
    }
    const parsed = meals.map(m => ({
      ...m,
      breakfast: JSON.parse(m.breakfast || '[]'),
      lunch: JSON.parse(m.lunch || '[]'),
      snacks: JSON.parse(m.snacks || '[]'),
      dinner: JSON.parse(m.dinner || '[]')
    }));
    res.json({ meals: parsed });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.get('/:id', verifyToken, (req, res) => {
  try {
    const meal = db.prepare('SELECT * FROM meal_plans WHERE id = ?').get(req.params.id);
    if (!meal) return res.status(404).json({ error: 'Meal plan not found.' });
    meal.breakfast = JSON.parse(meal.breakfast || '[]');
    meal.lunch = JSON.parse(meal.lunch || '[]');
    meal.snacks = JSON.parse(meal.snacks || '[]');
    meal.dinner = JSON.parse(meal.dinner || '[]');
    res.json({ meal });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.post('/', verifyToken, (req, res) => {
  try {
    const { name, goal_type, breakfast, lunch, snacks, dinner, total_calories, protein_g, carbs_g, fats_g } = req.body;
    if (!name || !goal_type) return res.status(400).json({ error: 'Name and goal type are required.' });
    const id = generateId();
    db.prepare(`INSERT INTO meal_plans (id, name, goal_type, breakfast, lunch, snacks, dinner, total_calories, protein_g, carbs_g, fats_g) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, name, goal_type, JSON.stringify(breakfast || []), JSON.stringify(lunch || []), JSON.stringify(snacks || []), JSON.stringify(dinner || []), total_calories, protein_g, carbs_g, fats_g);
    const meal = db.prepare('SELECT * FROM meal_plans WHERE id = ?').get(id);
    res.status(201).json({ meal });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

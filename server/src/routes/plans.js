import { Router } from 'express';
import db from '../db/connection.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { generateId } from '../utils/helpers.js';

const router = Router();

router.get('/', (req, res) => {
  try {
    const plans = db.prepare('SELECT * FROM membership_plans ORDER BY tier_order ASC').all();
    const parsed = plans.map(p => ({ ...p, features: JSON.parse(p.features || '[]') }));
    res.json({ plans: parsed });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const plan = db.prepare('SELECT * FROM membership_plans WHERE id = ?').get(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Plan not found.' });
    plan.features = JSON.parse(plan.features || '[]');
    res.json({ plan });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

router.post('/', verifyToken, requireRole('admin'), (req, res) => {
  try {
    const { name, price, duration_months, features, tier_order, is_popular } = req.body;
    if (!name || !price || !duration_months) {
      return res.status(400).json({ error: 'Name, price, and duration are required.' });
    }
    const id = generateId();
    db.prepare(`INSERT INTO membership_plans (id, name, price, duration_months, features, tier_order, is_popular) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(id, name, price, duration_months, JSON.stringify(features || []), tier_order || 0, is_popular ? 1 : 0);
    const plan = db.prepare('SELECT * FROM membership_plans WHERE id = ?').get(id);
    plan.features = JSON.parse(plan.features || '[]');
    res.status(201).json({ plan });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

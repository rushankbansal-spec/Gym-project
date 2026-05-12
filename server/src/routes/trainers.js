import { Router } from 'express';
import db from '../db/connection.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { generateId } from '../utils/helpers.js';

const router = Router();

// GET /api/trainers
router.get('/', verifyToken, (req, res) => {
  try {
    const trainers = db.prepare(`
      SELECT t.*, 
        (SELECT COUNT(*) FROM members WHERE trainer_id = t.id) as member_count
      FROM trainers t 
      WHERE t.status = 'active'
      ORDER BY t.full_name ASC
    `).all();

    res.json({ trainers });
  } catch (err) {
    console.error('Get trainers error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/trainers/:id
router.get('/:id', verifyToken, (req, res) => {
  try {
    const trainer = db.prepare('SELECT * FROM trainers WHERE id = ?').get(req.params.id);
    if (!trainer) return res.status(404).json({ error: 'Trainer not found.' });

    const members = db.prepare(
      'SELECT id, full_name, membership_type, status, profile_photo FROM members WHERE trainer_id = ?'
    ).all(req.params.id);

    const workouts = db.prepare(
      'SELECT * FROM workout_plans WHERE trainer_id = ? ORDER BY day_of_week'
    ).all(req.params.id);

    res.json({ trainer, members, workouts });
  } catch (err) {
    console.error('Get trainer error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// POST /api/trainers
router.post('/', verifyToken, requireRole('admin'), (req, res) => {
  try {
    const { full_name, specialization, experience_years, contact_phone, contact_email, schedule, bio } = req.body;

    if (!full_name) return res.status(400).json({ error: 'Full name is required.' });

    const id = generateId();
    db.prepare(`
      INSERT INTO trainers (id, full_name, specialization, experience_years, contact_phone, contact_email, schedule, bio)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, full_name, specialization, experience_years || 0, contact_phone, contact_email, JSON.stringify(schedule || {}), bio);

    const trainer = db.prepare('SELECT * FROM trainers WHERE id = ?').get(id);
    res.status(201).json({ trainer });
  } catch (err) {
    console.error('Create trainer error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// PUT /api/trainers/:id
router.put('/:id', verifyToken, requireRole('admin'), (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM trainers WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Trainer not found.' });

    const { full_name, specialization, experience_years, contact_phone, contact_email, schedule, bio, status } = req.body;

    db.prepare(`
      UPDATE trainers SET full_name = ?, specialization = ?, experience_years = ?, contact_phone = ?, contact_email = ?, schedule = ?, bio = ?, status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      full_name || existing.full_name, specialization || existing.specialization,
      experience_years ?? existing.experience_years, contact_phone || existing.contact_phone,
      contact_email || existing.contact_email, schedule ? JSON.stringify(schedule) : existing.schedule,
      bio || existing.bio, status || existing.status, req.params.id
    );

    const trainer = db.prepare('SELECT * FROM trainers WHERE id = ?').get(req.params.id);
    res.json({ trainer });
  } catch (err) {
    console.error('Update trainer error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// DELETE /api/trainers/:id
router.delete('/:id', verifyToken, requireRole('admin'), (req, res) => {
  try {
    db.prepare('DELETE FROM trainers WHERE id = ?').run(req.params.id);
    res.json({ message: 'Trainer deleted successfully.' });
  } catch (err) {
    console.error('Delete trainer error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

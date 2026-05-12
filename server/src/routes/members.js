import { Router } from 'express';
import db from '../db/connection.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { generateId, calculateBMI, generateMembershipId, paginate } from '../utils/helpers.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads', 'members'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `member_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const router = Router();

// GET /api/members - paginated, searchable, filterable
router.get('/', verifyToken, (req, res) => {
  try {
    const { page = 1, limit = 20, search, membership_type, status, payment_status, trainer_id, sort_by = 'created_at', sort_order = 'DESC' } = req.query;
    const { limit: lim, offset } = paginate(null, parseInt(page), parseInt(limit));

    let where = [];
    let params = [];

    if (search) {
      where.push("(full_name LIKE ? OR membership_id LIKE ? OR contact_email LIKE ?)");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (membership_type) {
      where.push("membership_type = ?");
      params.push(membership_type);
    }
    if (status) {
      where.push("status = ?");
      params.push(status);
    }
    if (payment_status) {
      where.push("payment_status = ?");
      params.push(payment_status);
    }
    if (trainer_id) {
      where.push("trainer_id = ?");
      params.push(trainer_id);
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const allowedSorts = ['full_name', 'created_at', 'membership_expiry', 'age', 'membership_type'];
    const sortCol = allowedSorts.includes(sort_by) ? sort_by : 'created_at';
    const sortDir = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const total = db.prepare(`SELECT COUNT(*) as count FROM members ${whereClause}`).get(...params).count;
    const members = db.prepare(
      `SELECT m.*, t.full_name as trainer_name FROM members m LEFT JOIN trainers t ON m.trainer_id = t.id ${whereClause} ORDER BY m.${sortCol} ${sortDir} LIMIT ? OFFSET ?`
    ).all(...params, lim, offset);

    res.json({
      members,
      pagination: {
        page: parseInt(page),
        limit: lim,
        total,
        totalPages: Math.ceil(total / lim)
      }
    });
  } catch (err) {
    console.error('Get members error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/members/:id
router.get('/:id', verifyToken, (req, res) => {
  try {
    const member = db.prepare(`
      SELECT m.*, t.full_name as trainer_name, t.specialization as trainer_specialization
      FROM members m LEFT JOIN trainers t ON m.trainer_id = t.id
      WHERE m.id = ?
    `).get(req.params.id);

    if (!member) return res.status(404).json({ error: 'Member not found.' });

    const progress = db.prepare(
      'SELECT * FROM progress_logs WHERE member_id = ? ORDER BY log_date DESC LIMIT 30'
    ).all(req.params.id);

    const attendance = db.prepare(
      'SELECT * FROM attendance WHERE member_id = ? ORDER BY check_in DESC LIMIT 30'
    ).all(req.params.id);

    const payments = db.prepare(
      'SELECT * FROM payments WHERE member_id = ? ORDER BY payment_date DESC LIMIT 20'
    ).all(req.params.id);

    res.json({ member, progress, attendance, payments });
  } catch (err) {
    console.error('Get member error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// POST /api/members
router.post('/', verifyToken, requireRole('admin'), (req, res) => {
  try {
    const { full_name, age, gender, height_cm, weight_kg, contact_phone, contact_email, membership_type, membership_start, membership_expiry, payment_status, fitness_goals, trainer_id } = req.body;

    if (!full_name || !membership_type || !membership_start || !membership_expiry) {
      return res.status(400).json({ error: 'Full name, membership type, start and expiry dates are required.' });
    }

    const id = generateId();
    const membership_id = generateMembershipId();
    const bmi = calculateBMI(weight_kg, height_cm);

    db.prepare(`
      INSERT INTO members (id, full_name, age, gender, height_cm, weight_kg, contact_phone, contact_email, membership_id, membership_type, membership_start, membership_expiry, payment_status, fitness_goals, bmi, trainer_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, full_name, age, gender, height_cm, weight_kg, contact_phone, contact_email, membership_id, membership_type, membership_start, membership_expiry, payment_status || 'pending', fitness_goals, bmi, trainer_id);

    const member = db.prepare('SELECT * FROM members WHERE id = ?').get(id);
    res.status(201).json({ member });
  } catch (err) {
    console.error('Create member error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// PUT /api/members/:id
router.put('/:id', verifyToken, requireRole('admin', 'trainer'), (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Member not found.' });

    const { full_name, age, gender, height_cm, weight_kg, contact_phone, contact_email, membership_type, membership_start, membership_expiry, payment_status, fitness_goals, trainer_id, status } = req.body;

    const bmi = calculateBMI(weight_kg || existing.weight_kg, height_cm || existing.height_cm);

    db.prepare(`
      UPDATE members SET full_name = ?, age = ?, gender = ?, height_cm = ?, weight_kg = ?, contact_phone = ?, contact_email = ?, membership_type = ?, membership_start = ?, membership_expiry = ?, payment_status = ?, fitness_goals = ?, bmi = ?, trainer_id = ?, status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      full_name || existing.full_name, age || existing.age, gender || existing.gender,
      height_cm || existing.height_cm, weight_kg || existing.weight_kg,
      contact_phone || existing.contact_phone, contact_email || existing.contact_email,
      membership_type || existing.membership_type, membership_start || existing.membership_start,
      membership_expiry || existing.membership_expiry, payment_status || existing.payment_status,
      fitness_goals || existing.fitness_goals, bmi, trainer_id || existing.trainer_id,
      status || existing.status, req.params.id
    );

    const member = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id);
    res.json({ member });
  } catch (err) {
    console.error('Update member error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// DELETE /api/members/:id
router.delete('/:id', verifyToken, requireRole('admin'), (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Member not found.' });

    db.prepare('DELETE FROM members WHERE id = ?').run(req.params.id);
    res.json({ message: 'Member deleted successfully.' });
  } catch (err) {
    console.error('Delete member error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// POST /api/members/:id/photo
router.post('/:id/photo', verifyToken, requireRole('admin'), upload.single('photo'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No photo uploaded.' });

    const photoPath = `/uploads/members/${req.file.filename}`;
    db.prepare('UPDATE members SET profile_photo = ? WHERE id = ?').run(photoPath, req.params.id);

    res.json({ photo: photoPath });
  } catch (err) {
    console.error('Upload photo error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/members/:id/progress
router.get('/:id/progress', verifyToken, (req, res) => {
  try {
    const progress = db.prepare(
      'SELECT * FROM progress_logs WHERE member_id = ? ORDER BY log_date ASC'
    ).all(req.params.id);

    res.json({ progress });
  } catch (err) {
    console.error('Get progress error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// POST /api/members/export
router.get('/export/csv', verifyToken, requireRole('admin'), (req, res) => {
  try {
    const members = db.prepare('SELECT * FROM members ORDER BY full_name ASC').all();
    
    const headers = ['Name', 'Membership ID', 'Type', 'Status', 'Payment', 'Phone', 'Email', 'Age', 'Gender', 'BMI', 'Expiry'];
    const rows = members.map(m => [
      m.full_name, m.membership_id, m.membership_type, m.status, m.payment_status,
      m.contact_phone, m.contact_email, m.age, m.gender, m.bmi, m.membership_expiry
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.map(v => `"${v || ''}"`).join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=members_export.csv');
    res.send(csv);
  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

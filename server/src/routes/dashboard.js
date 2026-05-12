import { Router } from 'express';
import db from '../db/connection.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/dashboard/stats
router.get('/stats', verifyToken, (req, res) => {
  try {
    const totalMembers = db.prepare('SELECT COUNT(*) as count FROM members').get().count;
    const activeMembers = db.prepare("SELECT COUNT(*) as count FROM members WHERE status = 'active'").get().count;
    const totalTrainers = db.prepare("SELECT COUNT(*) as count FROM trainers WHERE status = 'active'").get().count;
    
    const monthlyRevenue = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as total FROM payments 
      WHERE strftime('%Y-%m', payment_date) = strftime('%Y-%m', 'now')
      AND status = 'completed'
    `).get().total;

    const expiredMembers = db.prepare("SELECT COUNT(*) as count FROM members WHERE status = 'expired'").get().count;
    const pendingPayments = db.prepare("SELECT COUNT(*) as count FROM members WHERE payment_status = 'pending' OR payment_status = 'overdue'").get().count;

    // Membership distribution
    const membershipDist = db.prepare(`
      SELECT membership_type, COUNT(*) as count FROM members GROUP BY membership_type
    `).all();

    // Attendance trend (last 30 days)
    const attendanceTrend = db.prepare(`
      SELECT DATE(check_in) as date, COUNT(*) as count 
      FROM attendance 
      WHERE check_in >= datetime('now', '-30 days')
      GROUP BY DATE(check_in)
      ORDER BY date ASC
    `).all();

    // Revenue trend (last 6 months)
    const revenueTrend = db.prepare(`
      SELECT strftime('%Y-%m', payment_date) as month, SUM(amount) as total 
      FROM payments 
      WHERE payment_date >= datetime('now', '-6 months')
      AND status = 'completed'
      GROUP BY strftime('%Y-%m', payment_date)
      ORDER BY month ASC
    `).all();

    // Gender distribution
    const genderDist = db.prepare(`
      SELECT gender, COUNT(*) as count FROM members WHERE gender IS NOT NULL GROUP BY gender
    `).all();

    res.json({
      totalMembers,
      activeMembers,
      totalTrainers,
      monthlyRevenue,
      expiredMembers,
      pendingPayments,
      membershipDist,
      attendanceTrend,
      revenueTrend,
      genderDist
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/dashboard/recent-activity
router.get('/recent-activity', verifyToken, (req, res) => {
  try {
    const recentMembers = db.prepare(`
      SELECT id, full_name, membership_type, membership_id, status, profile_photo, created_at 
      FROM members ORDER BY created_at DESC LIMIT 10
    `).all();

    const recentPayments = db.prepare(`
      SELECT p.*, m.full_name as member_name 
      FROM payments p 
      JOIN members m ON p.member_id = m.id 
      ORDER BY p.created_at DESC LIMIT 10
    `).all();

    const recentAttendance = db.prepare(`
      SELECT a.*, m.full_name as member_name 
      FROM attendance a 
      JOIN members m ON a.member_id = m.id 
      ORDER BY a.check_in DESC LIMIT 10
    `).all();

    res.json({ recentMembers, recentPayments, recentAttendance });
  } catch (err) {
    console.error('Recent activity error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

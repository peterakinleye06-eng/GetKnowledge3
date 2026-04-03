import { Request, Response } from 'express';
import pool from '../config/database';

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const search = req.query.search as string;
    const status = req.query.status as string;
    const userType = req.query.userType as string;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM users WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as count FROM users WHERE 1=1';
    const params: any[] = [];

    if (search) {
      query += ` AND (email ILIKE $${params.length + 1} OR firstName ILIKE $${params.length + 1} OR lastName ILIKE $${params.length + 1})`;
      countQuery += ` AND (email ILIKE $${params.length + 1} OR firstName ILIKE $${params.length + 1} OR lastName ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }

    if (status) {
      query += ` AND status = $${params.length + 1}`;
      countQuery += ` AND status = $${params.length + 1}`;
      params.push(status);
    }

    if (userType) {
      query += ` AND userType = $${params.length + 1}`;
      countQuery += ` AND userType = $${params.length + 1}`;
      params.push(userType);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const [usersResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, params.length - 2)),
    ]);

    res.json({
      data: usersResult.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      limit,
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUserById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;

    const userResult = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const user = userResult.rows[0];

    // Get user stats
    const statsResult = await pool.query(`
      SELECT 
        COUNT(ps.id) as total_sessions,
        ROUND(AVG(CAST(ps.correctAnswers AS FLOAT) / ps.totalQuestions * 100), 2) as overall_accuracy,
        SUM(ps.correctAnswers) as total_correct,
        SUM(ps.totalQuestions) as total_questions,
        AVG(ps.durationMinutes) as avg_duration
      FROM practice_sessions ps
      WHERE ps.userId = $1
    `, [userId]);

    const stats = statsResult.rows[0] || {
      total_sessions: 0,
      overall_accuracy: 0,
      total_correct: 0,
      total_questions: 0,
      avg_duration: 0,
    };

    res.json({
      user,
      stats,
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const suspendUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    const result = await pool.query(
      `UPDATE users 
       SET account_suspended = true, suspension_reason = $1, status = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [reason || 'Account suspended by admin', 'suspended', userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'SUSPEND_USER', 'user', userId, JSON.stringify({ reason }), req.ip]
      );
    }

    res.json({
      message: 'User suspended successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const unsuspendUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `UPDATE users 
       SET account_suspended = false, suspension_reason = null, status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      ['active', userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, ipAddress)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, 'UNSUSPEND_USER', 'user', userId, req.ip]
      );
    }

    res.json({
      message: 'User unsuspended successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Unsuspend user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;

    await pool.query('BEGIN');

    // Delete user data cascading
    await pool.query('DELETE FROM user_answers WHERE sessionId IN (SELECT id FROM practice_sessions WHERE userId = $1)', [userId]);
    await pool.query('DELETE FROM user_daily_challenges WHERE userId = $1', [userId]);
    await pool.query('DELETE FROM user_library_progress WHERE userId = $1', [userId]);
    await pool.query('DELETE FROM practice_sessions WHERE userId = $1', [userId]);
    await pool.query('DELETE FROM streaks WHERE userId = $1', [userId]);
    await pool.query('DELETE FROM subscriptions WHERE userId = $1', [userId]);

    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [userId]
    );

    if (result.rows.length === 0) {
      await pool.query('ROLLBACK');
      res.status(404).json({ error: 'User not found' });
      return;
    }

    await pool.query('COMMIT');

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, ipAddress)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, 'DELETE_USER', 'user', userId, req.ip]
      );
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUserStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const period = req.query.period || 'all'; // all, month, week, day

    let dateFilter = '';
    if (period === 'month') {
      dateFilter = "AND ps.completedAt > NOW() - INTERVAL '30 days'";
    } else if (period === 'week') {
      dateFilter = "AND ps.completedAt > NOW() - INTERVAL '7 days'";
    } else if (period === 'day') {
      dateFilter = "AND ps.completedAt > NOW() - INTERVAL '1 day'";
    }

    const result = await pool.query(`
      SELECT 
        COUNT(DISTINCT ps.id) as total_sessions,
        COUNT(DISTINCT ps.courseId) as courses_practiced,
        ROUND(AVG(CAST(ps.correctAnswers AS FLOAT) / ps.totalQuestions * 100), 2) as accuracy,
        MAX(ps.score) as highest_score,
        MIN(ps.score) as lowest_score,
        AVG(ps.durationMinutes) as avg_session_duration,
        SUM(ps.totalQuestions) as total_questions_answered,
        SUM(ps.correctAnswers) as total_correct_answers
      FROM practice_sessions ps
      WHERE ps.userId = $1 ${dateFilter}
      AND ps.completedAt IS NOT NULL
    `, [userId]);

    res.json(result.rows[0] || {});
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

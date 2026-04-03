import { Request, Response } from 'express';
import pool from '../config/database';
import { DashboardMetrics, AnalyticsData, PerformanceBySubject } from '../types/admin';

export const getDashboardMetrics = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get total users
    const usersResult = await pool.query('SELECT COUNT(*) as count FROM users WHERE status = $1', ['active']);
    const totalUsers = parseInt(usersResult.rows[0].count);

    // Get active sessions (last 24 hours)
    const activeSessions = await pool.query(
      `SELECT COUNT(*) as count FROM practice_sessions 
       WHERE completedAt IS NULL 
       AND startedAt > NOW() - INTERVAL '24 hours'`
    );

    // Get total questions answered
    const questionsAnswered = await pool.query(
      'SELECT SUM(totalQuestions) as sum FROM practice_sessions'
    );

    // Get revenue summary
    const revenue = await pool.query(
      `SELECT SUM(price) as sum FROM subscriptions 
       WHERE status = $1 AND startDate <= NOW() AND (endDate IS NULL OR endDate > NOW())`,
      ['active']
    );

    // Get active subscriptions
    const activeSubscriptions = await pool.query(
      `SELECT COUNT(*) as count FROM subscriptions 
       WHERE status = $1 AND endDate > NOW()`,
      ['active']
    );

    // Get new signups this month
    const newSignups = await pool.query(
      `SELECT COUNT(*) as count FROM users 
       WHERE created_at > DATE_TRUNC('month', NOW())
       AND status = $1`,
      ['active']
    );

    // Get average session duration
    const avgDuration = await pool.query(
      'SELECT AVG(durationMinutes) as avg FROM practice_sessions'
    );

    // Get overall accuracy
    const accuracy = await pool.query(
      `SELECT 
        (SUM(CAST(isCorrect AS INT))::FLOAT / COUNT(*)::FLOAT * 100) as accuracy 
       FROM user_answers`
    );

    const metrics: DashboardMetrics = {
      totalUsers,
      activeSessions: parseInt(activeSessions.rows[0].count),
      totalQuestionsAnswered: parseInt(questionsAnswered.rows[0].sum) || 0,
      totalRevenue: parseFloat(revenue.rows[0].sum) || 0,
      activeSubscriptions: parseInt(activeSubscriptions.rows[0].count),
      newSignupsThisMonth: parseInt(newSignups.rows[0].count),
      averageSessionDuration: Math.round(parseFloat(avgDuration.rows[0].avg) || 0),
      platformAccuracy: parseFloat(accuracy.rows[0].accuracy) || 0,
    };

    res.json(metrics);
  } catch (error) {
    console.error('Get dashboard metrics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAnalyticsOverTime = async (req: Request, res: Response): Promise<void> => {
  try {
    const days = req.query.days ? parseInt(req.query.days as string) : 30;
    const metricType = req.query.metric || 'sessions'; // sessions, signups, revenue

    let query = '';
    switch (metricType) {
      case 'sessions':
        query = `
          SELECT DATE(completedAt) as date, COUNT(*) as value
          FROM practice_sessions
          WHERE completedAt > NOW() - INTERVAL '${days} days'
          AND completedAt IS NOT NULL
          GROUP BY DATE(completedAt)
          ORDER BY date ASC
        `;
        break;
      case 'signups':
        query = `
          SELECT DATE(created_at) as date, COUNT(*) as value
          FROM users
          WHERE created_at > NOW() - INTERVAL '${days} days'
          GROUP BY DATE(created_at)
          ORDER BY date ASC
        `;
        break;
      case 'revenue':
        query = `
          SELECT DATE(created_at) as date, SUM(price) as value
          FROM subscriptions
          WHERE created_at > NOW() - INTERVAL '${days} days'
          GROUP BY DATE(created_at)
          ORDER BY date ASC
        `;
        break;
      default:
        res.status(400).json({ error: 'Invalid metric type' });
        return;
    }

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPerformanceBySubject = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT 
        pq.subject,
        COUNT(pq.id) as total_questions,
        SUM(CASE WHEN ua.isCorrect THEN 1 ELSE 0 END) as correct_answers,
        ROUND(SUM(CASE WHEN ua.isCorrect THEN 1 ELSE 0 END)::FLOAT / COUNT(pq.id)::FLOAT * 100, 2) as accuracy,
        COUNT(DISTINCT ps.userId) as students
      FROM practice_questions pq
      LEFT JOIN user_answers ua ON ua.questionId = pq.id
      LEFT JOIN practice_sessions ps ON ps.id = ua.sessionId
      GROUP BY pq.subject
      ORDER BY accuracy DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get performance by subject error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getExamTypeStatistics = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT 
        pq.examType,
        COUNT(ps.id) as total_sessions,
        AVG(ps.score) as avg_score,
        ROUND(AVG(CAST(ps.correctAnswers AS FLOAT) / ps.totalQuestions * 100), 2) as avg_accuracy,
        COUNT(DISTINCT ps.userId) as unique_students
      FROM practice_questions pq
      LEFT JOIN practice_sessions ps ON ps.courseId IN (
        SELECT id FROM courses WHERE examType = pq.examType
      )
      GROUP BY pq.examType
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get exam statistics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTopPerformers = async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

    const result = await pool.query(`
      SELECT 
        u.id,
        u.firstName,
        u.lastName,
        u.email,
        COUNT(ps.id) as total_sessions,
        ROUND(AVG(CAST(ps.correctAnswers AS FLOAT) / ps.totalQuestions * 100), 2) as avg_accuracy,
        SUM(ps.correctAnswers) as total_correct_answers
      FROM users u
      LEFT JOIN practice_sessions ps ON ps.userId = u.id
      WHERE u.status = 'active'
      GROUP BY u.id
      ORDER BY avg_accuracy DESC, total_sessions DESC
      LIMIT $1
    `, [limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get top performers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

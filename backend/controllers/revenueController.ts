import { Request, Response } from 'express';
import pool from '../config/database';

export const getSubscriptions = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const status = req.query.status as string;
    const planType = req.query.planType as string;
    const offset = (page - 1) * limit;

    let query = `
      SELECT s.*, u.email, u.firstName, u.lastName, u.userType
      FROM subscriptions s
      JOIN users u ON s.userId = u.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as count FROM subscriptions WHERE 1=1';
    const params: any[] = [];

    if (status) {
      query += ` AND s.status = $${params.length + 1}`;
      countQuery += ` AND s.status = $${params.length + 1}`;
      params.push(status);
    }

    if (planType) {
      query += ` AND s.planType = $${params.length + 1}`;
      countQuery += ` AND s.planType = $${params.length + 1}`;
      params.push(planType);
    }

    query += ` ORDER BY s.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const [subscriptionsResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, params.length - 2)),
    ]);

    res.json({
      data: subscriptionsResult.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      limit,
    });
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getRevenueMetrics = async (req: Request, res: Response): Promise<void> => {
  try {
    const period = req.query.period as string || 'month';

    let dateFilter = '';
    if (period === 'week') {
      dateFilter = "AND created_at > NOW() - INTERVAL '7 days'";
    } else if (period === 'month') {
      dateFilter = "AND created_at > NOW() - INTERVAL '30 days'";
    } else if (period === 'year') {
      dateFilter = "AND created_at > NOW() - INTERVAL '1 year'";
    }

    const totalRevenueResult = await pool.query(`
      SELECT SUM(price) as total_revenue
      FROM subscriptions
      WHERE status = 'active' ${dateFilter}
    `);

    const newSubscriptionsResult = await pool.query(`
      SELECT COUNT(*) as new_subscriptions
      FROM subscriptions
      WHERE status = 'active' AND startDate > NOW() - INTERVAL '30 days' ${dateFilter}
    `);

    const activeSubscriptionsResult = await pool.query(`
      SELECT COUNT(*) as active_count
      FROM subscriptions
      WHERE status = 'active' AND endDate > NOW()
    `);

    const cancelledSubscriptionsResult = await pool.query(`
      SELECT COUNT(*) as cancelled_count
      FROM subscriptions
      WHERE status = 'cancelled' ${dateFilter}
    `);

    const renewedSubscriptionsResult = await pool.query(`
      SELECT COUNT(*) as renewed_count
      FROM subscriptions
      WHERE status = 'active' AND startDate > NOW() - INTERVAL '30 days' ${dateFilter}
    `);

    const revenueByPlanResult = await pool.query(`
      SELECT planType, COUNT(*) as count, SUM(price) as revenue
      FROM subscriptions
      WHERE status = 'active' ${dateFilter}
      GROUP BY planType
    `);

    res.json({
      totalRevenue: parseFloat(totalRevenueResult.rows[0]?.total_revenue || 0),
      newSubscriptions: parseInt(newSubscriptionsResult.rows[0]?.new_subscriptions || 0),
      activeSubscriptions: parseInt(activeSubscriptionsResult.rows[0]?.active_count || 0),
      cancelledSubscriptions: parseInt(cancelledSubscriptionsResult.rows[0]?.cancelled_count || 0),
      renewedSubscriptions: parseInt(renewedSubscriptionsResult.rows[0]?.renewed_count || 0),
      revenueByPlan: revenueByPlanResult.rows,
      period,
    });
  } catch (error) {
    console.error('Get revenue metrics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getRevenueOverTime = async (req: Request, res: Response): Promise<void> => {
  try {
    const days = req.query.days ? parseInt(req.query.days as string) : 30;

    const result = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        SUM(price) as revenue,
        COUNT(*) as subscriptions
      FROM subscriptions
      WHERE created_at > NOW() - INTERVAL '${days} days'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get revenue over time error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createSubscription = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, planType, price, paymentMethod, transactionId } = req.body;

    if (!userId || !planType || !price) {
      res.status(400).json({ error: 'userId, planType, and price are required' });
      return;
    }

    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);

    const result = await pool.query(
      `INSERT INTO subscriptions (userId, planType, status, startDate, endDate, price, paymentMethod, transactionId)
       VALUES ($1, $2, $3, NOW(), $4, $5, $6, $7)
       RETURNING *`,
      [userId, planType, 'active', endDate, price, paymentMethod, transactionId]
    );

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'CREATE_SUBSCRIPTION', 'subscription', result.rows[0].id, JSON.stringify({ planType, price }), req.ip]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const cancelSubscription = async (req: Request, res: Response): Promise<void> => {
  try {
    const { subscriptionId } = req.params;

    const result = await pool.query(
      `UPDATE subscriptions
       SET status = 'cancelled', endDate = NOW(), updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [subscriptionId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, ipAddress)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, 'CANCEL_SUBSCRIPTION', 'subscription', subscriptionId, req.ip]
      );
    }

    res.json({
      message: 'Subscription cancelled successfully',
      subscription: result.rows[0],
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const renewSubscription = async (req: Request, res: Response): Promise<void> => {
  try {
    const { subscriptionId } = req.params;

    const currentResult = await pool.query(
      'SELECT endDate FROM subscriptions WHERE id = $1',
      [subscriptionId]
    );

    if (currentResult.rows.length === 0) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }

    const newEndDate = new Date(currentResult.rows[0].endDate);
    newEndDate.setMonth(newEndDate.getMonth() + 1);

    const result = await pool.query(
      `UPDATE subscriptions
       SET status = 'active', endDate = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [newEndDate, subscriptionId]
    );

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, ipAddress)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, 'RENEW_SUBSCRIPTION', 'subscription', subscriptionId, req.ip]
      );
    }

    res.json({
      message: 'Subscription renewed successfully',
      subscription: result.rows[0],
    });
  } catch (error) {
    console.error('Renew subscription error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

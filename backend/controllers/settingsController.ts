import { Request, Response } from 'express';
import pool from '../config/database';

export const getSystemConfig = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT configKey, configValue, description FROM system_config ORDER BY configKey ASC'
    );

    const config: any = {};
    result.rows.forEach(row => {
      config[row.configKey] = {
        value: row.configValue,
        description: row.description,
      };
    });

    res.json(config);
  } catch (error) {
    console.error('Get system config error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateSystemConfig = async (req: Request, res: Response): Promise<void> => {
  try {
    const { configKey, configValue } = req.body;

    if (!configKey || configValue === undefined) {
      res.status(400).json({ error: 'configKey and configValue are required' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO system_config (configKey, configValue, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (configKey) DO UPDATE SET configValue = $2, updated_at = NOW()
       RETURNING *`,
      [configKey, configValue]
    );

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'UPDATE_CONFIG', 'config', configKey, JSON.stringify({ configKey, configValue }), req.ip]
      );
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update system config error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getEmailTemplates = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT id, templateName, subject, body, variables, created_at, updated_at FROM email_templates ORDER BY created_at DESC'
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get email templates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createEmailTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { templateName, subject, body, variables } = req.body;

    if (!templateName || !subject || !body) {
      res.status(400).json({ error: 'templateName, subject, and body are required' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO email_templates (templateName, subject, body, variables)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [templateName, subject, body, variables ? JSON.stringify(variables) : null]
    );

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'CREATE_TEMPLATE', 'template', result.rows[0].id, JSON.stringify({ templateName }), req.ip]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create email template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateEmailTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { templateId } = req.params;
    const { templateName, subject, body, variables } = req.body;

    const result = await pool.query(
      `UPDATE email_templates
       SET templateName = COALESCE($1, templateName),
           subject = COALESCE($2, subject),
           body = COALESCE($3, body),
           variables = COALESCE($4, variables),
           updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [templateName, subject, body, variables ? JSON.stringify(variables) : null, templateId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'UPDATE_TEMPLATE', 'template', templateId, JSON.stringify(req.body), req.ip]
      );
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update email template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteEmailTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { templateId } = req.params;

    const result = await pool.query(
      'DELETE FROM email_templates WHERE id = $1 RETURNING id',
      [templateId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, ipAddress)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, 'DELETE_TEMPLATE', 'template', templateId, req.ip]
      );
    }

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Delete email template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAdminLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const action = req.query.action as string;
    const offset = (page - 1) * limit;

    let query = `
      SELECT al.*, au.email as admin_email
      FROM admin_logs al
      LEFT JOIN admin_users au ON al.adminId = au.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as count FROM admin_logs WHERE 1=1';
    const params: any[] = [];

    if (action) {
      query += ` AND al.action = $${params.length + 1}`;
      countQuery += ` AND action = $${params.length + 1}`;
      params.push(action);
    }

    query += ` ORDER BY al.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const [logsResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, params.length - 2)),
    ]);

    res.json({
      data: logsResult.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      limit,
    });
  } catch (error) {
    console.error('Get admin logs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const toggleMaintenanceMode = async (req: Request, res: Response): Promise<void> => {
  try {
    const { enabled, message } = req.body;

    const result = await pool.query(
      `INSERT INTO system_config (configKey, configValue, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (configKey) DO UPDATE SET configValue = $2, updated_at = NOW()
       RETURNING *`,
      ['maintenance_mode', JSON.stringify({ enabled, message, timestamp: new Date() })]
    );

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, enabled ? 'ENABLE_MAINTENANCE' : 'DISABLE_MAINTENANCE', 'config', 'maintenance_mode', JSON.stringify({ enabled, message }), req.ip]
      );
    }

    res.json({
      message: `Maintenance mode ${enabled ? 'enabled' : 'disabled'}`,
      config: result.rows[0],
    });
  } catch (error) {
    console.error('Toggle maintenance mode error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMaintenanceStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      "SELECT configValue FROM system_config WHERE configKey = 'maintenance_mode'"
    );

    if (result.rows.length === 0) {
      res.json({ enabled: false, message: null });
      return;
    }

    const config = JSON.parse(result.rows[0].configValue);
    res.json(config);
  } catch (error) {
    console.error('Get maintenance status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

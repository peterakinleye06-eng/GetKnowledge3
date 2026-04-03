import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import pool from '../config/database';

export const adminLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const result = await pool.query(
      'SELECT id, email, password_hash, firstName, lastName, role, status FROM admin_users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const admin = result.rows[0];

    if (admin.status !== 'active') {
      res.status(403).json({ error: 'Admin account is inactive' });
      return;
    }

    const passwordMatch = await bcrypt.compare(password, admin.password_hash);
    if (!passwordMatch) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Update last login
    await pool.query(
      'UPDATE admin_users SET last_login = NOW() WHERE id = $1',
      [admin.id]
    );

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: admin.role,
        isAdmin: true,
      },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );

    res.json({
      admin: {
        id: admin.id,
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        role: admin.role,
      },
      token,
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getCurrentAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const adminId = (req as any).admin?.id;

    if (!adminId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const result = await pool.query(
      'SELECT id, email, firstName, lastName, role, status, last_login, created_at FROM admin_users WHERE id = $1',
      [adminId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Admin not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get current admin error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const adminLogout = async (req: Request, res: Response): Promise<void> => {
  res.json({ message: 'Logged out successfully' });
};

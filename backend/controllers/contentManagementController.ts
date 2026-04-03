import { Request, Response } from 'express';
import pool from '../config/database';

export const getCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const examType = req.query.examType as string;
    const search = req.query.search as string;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, title, description, examType, iconUrl, total_questions, created_at FROM courses WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as count FROM courses WHERE 1=1';
    const params: any[] = [];

    if (examType) {
      query += ` AND examType = $${params.length + 1}`;
      countQuery += ` AND examType = $${params.length + 1}`;
      params.push(examType);
    }

    if (search) {
      query += ` AND title ILIKE $${params.length + 1}`;
      countQuery += ` AND title ILIKE $${params.length + 1}`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const [coursesResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, params.length - 2)),
    ]);

    res.json({
      data: coursesResult.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      limit,
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, examType, iconUrl } = req.body;

    if (!title || !examType) {
      res.status(400).json({ error: 'Title and examType are required' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO courses (title, description, examType, iconUrl, total_questions)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, description, examType, iconUrl, 0]
    );

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'CREATE_COURSE', 'course', result.rows[0].id, JSON.stringify(result.rows[0]), req.ip]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId } = req.params;
    const { title, description, examType, iconUrl } = req.body;

    const result = await pool.query(
      `UPDATE courses 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           examType = COALESCE($3, examType),
           iconUrl = COALESCE($4, iconUrl),
           updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [title, description, examType, iconUrl, courseId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'UPDATE_COURSE', 'course', courseId, JSON.stringify(req.body), req.ip]
      );
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId } = req.params;

    const result = await pool.query(
      'DELETE FROM courses WHERE id = $1 RETURNING id',
      [courseId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, ipAddress)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, 'DELETE_COURSE', 'course', courseId, req.ip]
      );
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPracticeQuestions = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const courseId = req.query.courseId as string;
    const examType = req.query.examType as string;
    const difficulty = req.query.difficulty as string;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM practice_questions WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as count FROM practice_questions WHERE 1=1';
    const params: any[] = [];

    if (courseId) {
      query += ` AND courseId = $${params.length + 1}`;
      countQuery += ` AND courseId = $${params.length + 1}`;
      params.push(courseId);
    }

    if (examType) {
      query += ` AND examType = $${params.length + 1}`;
      countQuery += ` AND examType = $${params.length + 1}`;
      params.push(examType);
    }

    if (difficulty) {
      query += ` AND difficultyLevel = $${params.length + 1}`;
      countQuery += ` AND difficultyLevel = $${params.length + 1}`;
      params.push(difficulty);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const [questionsResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, params.length - 2)),
    ]);

    res.json({
      data: questionsResult.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      limit,
    });
  } catch (error) {
    console.error('Get practice questions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createPracticeQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      courseId,
      questionText,
      options,
      correctAnswer,
      examYear,
      examType,
      difficultyLevel,
      questionNumber,
      subject,
    } = req.body;

    if (!questionText || !options || !correctAnswer || !examType || !difficultyLevel) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO practice_questions 
       (courseId, questionText, options, correctAnswer, examYear, examType, difficultyLevel, questionNumber, subject)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [courseId, questionText, JSON.stringify(options), correctAnswer, examYear, examType, difficultyLevel, questionNumber, subject]
    );

    // Update course total_questions count
    if (courseId) {
      await pool.query(
        'UPDATE courses SET total_questions = total_questions + 1, updated_at = NOW() WHERE id = $1',
        [courseId]
      );
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'CREATE_QUESTION', 'question', result.rows[0].id, JSON.stringify({ subject, examType }), req.ip]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create practice question error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updatePracticeQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const { questionId } = req.params;
    const { questionText, options, correctAnswer, examYear, examType, difficultyLevel, subject } = req.body;

    const result = await pool.query(
      `UPDATE practice_questions
       SET questionText = COALESCE($1, questionText),
           options = COALESCE($2, options),
           correctAnswer = COALESCE($3, correctAnswer),
           examYear = COALESCE($4, examYear),
           examType = COALESCE($5, examType),
           difficultyLevel = COALESCE($6, difficultyLevel),
           subject = COALESCE($7, subject),
           updated_at = NOW()
       WHERE id = $8
       RETURNING *`,
      [questionText, options ? JSON.stringify(options) : null, correctAnswer, examYear, examType, difficultyLevel, subject, questionId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Question not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'UPDATE_QUESTION', 'question', questionId, JSON.stringify(req.body), req.ip]
      );
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update practice question error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deletePracticeQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const { questionId } = req.params;

    const questionResult = await pool.query(
      'SELECT courseId FROM practice_questions WHERE id = $1',
      [questionId]
    );

    if (questionResult.rows.length === 0) {
      res.status(404).json({ error: 'Question not found' });
      return;
    }

    const courseId = questionResult.rows[0].courseId;

    await pool.query('DELETE FROM practice_questions WHERE id = $1', [questionId]);

    // Update course total_questions count
    if (courseId) {
      await pool.query(
        'UPDATE courses SET total_questions = total_questions - 1, updated_at = NOW() WHERE id = $1',
        [courseId]
      );
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, ipAddress)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, 'DELETE_QUESTION', 'question', questionId, req.ip]
      );
    }

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete practice question error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getLibraryBooks = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const subject = req.query.subject as string;
    const examType = req.query.examType as string;
    const search = req.query.search as string;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM library_books WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as count FROM library_books WHERE 1=1';
    const params: any[] = [];

    if (subject) {
      query += ` AND subject = $${params.length + 1}`;
      countQuery += ` AND subject = $${params.length + 1}`;
      params.push(subject);
    }

    if (examType) {
      query += ` AND examType = $${params.length + 1}`;
      countQuery += ` AND examType = $${params.length + 1}`;
      params.push(examType);
    }

    if (search) {
      query += ` AND (title ILIKE $${params.length + 1} OR author ILIKE $${params.length + 1})`;
      countQuery += ` AND (title ILIKE $${params.length + 1} OR author ILIKE $${params.length + 1})`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const [booksResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, params.length - 2)),
    ]);

    res.json({
      data: booksResult.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      limit,
    });
  } catch (error) {
    console.error('Get library books error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createLibraryBook = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, author, coverImageUrl, subject, examType, fileSizeMb, filePath } = req.body;

    if (!title || !author || !subject || !examType) {
      res.status(400).json({ error: 'Title, author, subject, and examType are required' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO library_books (title, author, coverImageUrl, subject, examType, fileSizeMb, filePath)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, author, coverImageUrl, subject, examType, fileSizeMb, filePath]
    );

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'CREATE_BOOK', 'book', result.rows[0].id, JSON.stringify({ title, author, subject }), req.ip]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create library book error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateLibraryBook = async (req: Request, res: Response): Promise<void> => {
  try {
    const { bookId } = req.params;
    const { title, author, coverImageUrl, subject, examType, fileSizeMb, filePath } = req.body;

    const result = await pool.query(
      `UPDATE library_books
       SET title = COALESCE($1, title),
           author = COALESCE($2, author),
           coverImageUrl = COALESCE($3, coverImageUrl),
           subject = COALESCE($4, subject),
           examType = COALESCE($5, examType),
           fileSizeMb = COALESCE($6, fileSizeMb),
           filePath = COALESCE($7, filePath),
           updated_at = NOW()
       WHERE id = $8
       RETURNING *`,
      [title, author, coverImageUrl, subject, examType, fileSizeMb, filePath, bookId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, changes, ipAddress)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [adminId, 'UPDATE_BOOK', 'book', bookId, JSON.stringify(req.body), req.ip]
      );
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update library book error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteLibraryBook = async (req: Request, res: Response): Promise<void> => {
  try {
    const { bookId } = req.params;

    const result = await pool.query(
      'DELETE FROM library_books WHERE id = $1 RETURNING id',
      [bookId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }

    // Log admin action
    const adminId = (req as any).admin?.id;
    if (adminId) {
      await pool.query(
        `INSERT INTO admin_logs (adminId, action, entityType, entityId, ipAddress)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, 'DELETE_BOOK', 'book', bookId, req.ip]
      );
    }

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete library book error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

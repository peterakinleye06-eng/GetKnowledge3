import React, { useEffect, useState } from 'react';
import { courseAPI, questionAPI, bookAPI } from '../services/api';
import './ContentManagement.css';

export const ContentManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'courses' | 'questions' | 'books'>('courses');
  const [courses, setCourses] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [activeTab, page]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'courses') {
        const response = await courseAPI.getCourses(page, 20);
        setCourses(response.data.data);
        setTotal(response.data.total);
      } else if (activeTab === 'questions') {
        const response = await questionAPI.getQuestions(page, 20);
        setQuestions(response.data.data);
        setTotal(response.data.total);
      } else if (activeTab === 'books') {
        const response = await bookAPI.getBooks(page, 20);
        setBooks(response.data.data);
        setTotal(response.data.total);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCourse = async () => {
    try {
      if (editingId) {
        await courseAPI.updateCourse(editingId, formData);
      } else {
        await courseAPI.createCourse(formData);
      }
      setFormData({});
      setEditingId(null);
      setShowForm(false);
      loadData();
    } catch (error) {
      console.error('Failed to save course:', error);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (window.confirm('Delete this course?')) {
      try {
        await courseAPI.deleteCourse(courseId);
        loadData();
      } catch (error) {
        console.error('Failed to delete course:', error);
      }
    }
  };

  const handleSaveQuestion = async () => {
    try {
      if (editingId) {
        await questionAPI.updateQuestion(editingId, formData);
      } else {
        await questionAPI.createQuestion(formData);
      }
      setFormData({});
      setEditingId(null);
      setShowForm(false);
      loadData();
    } catch (error) {
      console.error('Failed to save question:', error);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (window.confirm('Delete this question?')) {
      try {
        await questionAPI.deleteQuestion(questionId);
        loadData();
      } catch (error) {
        console.error('Failed to delete question:', error);
      }
    }
  };

  const handleSaveBook = async () => {
    try {
      if (editingId) {
        await bookAPI.updateBook(editingId, formData);
      } else {
        await bookAPI.createBook(formData);
      }
      setFormData({});
      setEditingId(null);
      setShowForm(false);
      loadData();
    } catch (error) {
      console.error('Failed to save book:', error);
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    if (window.confirm('Delete this book?')) {
      try {
        await bookAPI.deleteBook(bookId);
        loadData();
      } catch (error) {
        console.error('Failed to delete book:', error);
      }
    }
  };

  const totalPages = Math.ceil(total / 20);

  return (
    <div className="content-management-container">
      <div className="management-header">
        <h1>Content Management</h1>
        <button onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({}); }} className="add-btn">
          {showForm ? 'Cancel' : `+ Add ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`}
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => { setActiveTab('courses'); setPage(1); }}
        >
          Courses
        </button>
        <button
          className={`tab ${activeTab === 'questions' ? 'active' : ''}`}
          onClick={() => { setActiveTab('questions'); setPage(1); }}
        >
          Questions
        </button>
        <button
          className={`tab ${activeTab === 'books' ? 'active' : ''}`}
          onClick={() => { setActiveTab('books'); setPage(1); }}
        >
          Books
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="content-form">
          <h2>{editingId ? 'Edit' : 'Add'} {activeTab.slice(0, -1).charAt(0).toUpperCase() + activeTab.slice(1)}</h2>

          {activeTab === 'courses' && (
            <>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Course title"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Course description"
                />
              </div>
              <div className="form-group">
                <label>Exam Type</label>
                <select
                  value={formData.examType || ''}
                  onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                >
                  <option value="">Select exam type</option>
                  <option value="JAMB">JAMB</option>
                  <option value="WAEC">WAEC</option>
                  <option value="JAMB_AND_WAEC">Both</option>
                </select>
              </div>
            </>
          )}

          {activeTab === 'questions' && (
            <>
              <div className="form-group">
                <label>Question Text</label>
                <textarea
                  value={formData.questionText || ''}
                  onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                  placeholder="Enter question"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Exam Type</label>
                  <select
                    value={formData.examType || ''}
                    onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                  >
                    <option value="">Select</option>
                    <option value="JAMB">JAMB</option>
                    <option value="WAEC">WAEC</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Difficulty</label>
                  <select
                    value={formData.difficultyLevel || ''}
                    onChange={(e) => setFormData({ ...formData, difficultyLevel: e.target.value })}
                  >
                    <option value="">Select</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {activeTab === 'books' && (
            <>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Book title"
                />
              </div>
              <div className="form-group">
                <label>Author</label>
                <input
                  type="text"
                  value={formData.author || ''}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  placeholder="Author name"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    value={formData.subject || ''}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Subject"
                  />
                </div>
                <div className="form-group">
                  <label>Exam Type</label>
                  <select
                    value={formData.examType || ''}
                    onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                  >
                    <option value="">Select</option>
                    <option value="JAMB">JAMB</option>
                    <option value="WAEC">WAEC</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="form-actions">
            <button onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
            <button onClick={
              activeTab === 'courses' ? handleSaveCourse :
              activeTab === 'questions' ? handleSaveQuestion :
              handleSaveBook
            } className="btn btn-primary">
              Save
            </button>
          </div>
        </div>
      )}

      {/* Content List */}
      <div className="content-list">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            {activeTab === 'courses' && (
              <table className="content-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Exam Type</th>
                    <th>Questions</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id}>
                      <td>{course.title}</td>
                      <td>{course.examType}</td>
                      <td>{course.total_questions}</td>
                      <td>{new Date(course.created_at).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => {
                            setEditingId(course.id);
                            setFormData(course);
                            setShowForm(true);
                          }}
                          className="btn btn-small btn-info"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(course.id)}
                          className="btn btn-small btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'questions' && (
              <table className="content-table">
                <thead>
                  <tr>
                    <th>Question</th>
                    <th>Exam</th>
                    <th>Difficulty</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q) => (
                    <tr key={q.id}>
                      <td>{q.questionText.substring(0, 50)}...</td>
                      <td>{q.examType}</td>
                      <td>{q.difficultyLevel}</td>
                      <td>
                        <button
                          onClick={() => {
                            setEditingId(q.id);
                            setFormData(q);
                            setShowForm(true);
                          }}
                          className="btn btn-small btn-info"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="btn btn-small btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'books' && (
              <table className="content-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Subject</th>
                    <th>Exam Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book.id}>
                      <td>{book.title}</td>
                      <td>{book.author}</td>
                      <td>{book.subject}</td>
                      <td>{book.examType}</td>
                      <td>
                        <button
                          onClick={() => {
                            setEditingId(book.id);
                            setFormData(book);
                            setShowForm(true);
                          }}
                          className="btn btn-small btn-info"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteBook(book.id)}
                          className="btn btn-small btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="pagination-btn"
        >
          Previous
        </button>
        <span className="pagination-info">
          Page {page} of {totalPages} (Total: {total})
        </span>
        <button
          onClick={() => setPage(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="pagination-btn"
        >
          Next
        </button>
      </div>
    </div>
  );
};

import { Router } from 'express';
import { adminAuthMiddleware, isSuperAdmin, adminLog } from '../middleware/adminAuth';
import * as adminAuthController from '../controllers/adminAuthController';
import * as dashboardController from '../controllers/dashboardController';
import * as userManagementController from '../controllers/userManagementController';
import * as contentManagementController from '../controllers/contentManagementController';
import * as revenueController from '../controllers/revenueController';
import * as settingsController from '../controllers/settingsController';

const router = Router();

// Auth Routes (no middleware required)
router.post('/auth/login', adminAuthController.adminLogin);
router.get('/auth/me', adminAuthMiddleware, adminAuthController.getCurrentAdmin);
router.post('/auth/logout', adminAuthMiddleware, adminAuthController.adminLogout);

// Dashboard Routes
router.get('/dashboard/metrics', adminAuthMiddleware, dashboardController.getDashboardMetrics);
router.get('/dashboard/analytics', adminAuthMiddleware, dashboardController.getAnalyticsOverTime);
router.get('/dashboard/performance', adminAuthMiddleware, dashboardController.getPerformanceBySubject);
router.get('/dashboard/exam-stats', adminAuthMiddleware, dashboardController.getExamTypeStatistics);
router.get('/dashboard/top-performers', adminAuthMiddleware, dashboardController.getTopPerformers);

// User Management Routes
router.get('/users', adminAuthMiddleware, userManagementController.getUsers);
router.get('/users/:userId', adminAuthMiddleware, userManagementController.getUserById);
router.post('/users/:userId/suspend', adminAuthMiddleware, adminLog('SUSPEND_USER', 'user'), userManagementController.suspendUser);
router.post('/users/:userId/unsuspend', adminAuthMiddleware, adminLog('UNSUSPEND_USER', 'user'), userManagementController.unsuspendUser);
router.delete('/users/:userId', adminAuthMiddleware, isSuperAdmin, adminLog('DELETE_USER', 'user'), userManagementController.deleteUser);
router.get('/users/:userId/stats', adminAuthMiddleware, userManagementController.getUserStats);

// Content Management Routes - Courses
router.get('/courses', adminAuthMiddleware, contentManagementController.getCourses);
router.post('/courses', adminAuthMiddleware, isSuperAdmin, adminLog('CREATE_COURSE', 'course'), contentManagementController.createCourse);
router.put('/courses/:courseId', adminAuthMiddleware, isSuperAdmin, adminLog('UPDATE_COURSE', 'course'), contentManagementController.updateCourse);
router.delete('/courses/:courseId', adminAuthMiddleware, isSuperAdmin, adminLog('DELETE_COURSE', 'course'), contentManagementController.deleteCourse);

// Content Management Routes - Practice Questions
router.get('/questions', adminAuthMiddleware, contentManagementController.getPracticeQuestions);
router.post('/questions', adminAuthMiddleware, isSuperAdmin, adminLog('CREATE_QUESTION', 'question'), contentManagementController.createPracticeQuestion);
router.put('/questions/:questionId', adminAuthMiddleware, isSuperAdmin, adminLog('UPDATE_QUESTION', 'question'), contentManagementController.updatePracticeQuestion);
router.delete('/questions/:questionId', adminAuthMiddleware, isSuperAdmin, adminLog('DELETE_QUESTION', 'question'), contentManagementController.deletePracticeQuestion);

// Content Management Routes - Library Books
router.get('/books', adminAuthMiddleware, contentManagementController.getLibraryBooks);
router.post('/books', adminAuthMiddleware, isSuperAdmin, adminLog('CREATE_BOOK', 'book'), contentManagementController.createLibraryBook);
router.put('/books/:bookId', adminAuthMiddleware, isSuperAdmin, adminLog('UPDATE_BOOK', 'book'), contentManagementController.updateLibraryBook);
router.delete('/books/:bookId', adminAuthMiddleware, isSuperAdmin, adminLog('DELETE_BOOK', 'book'), contentManagementController.deleteLibraryBook);

// Revenue/Subscription Routes
router.get('/subscriptions', adminAuthMiddleware, revenueController.getSubscriptions);
router.get('/revenue/metrics', adminAuthMiddleware, revenueController.getRevenueMetrics);
router.get('/revenue/over-time', adminAuthMiddleware, revenueController.getRevenueOverTime);
router.post('/subscriptions', adminAuthMiddleware, isSuperAdmin, adminLog('CREATE_SUBSCRIPTION', 'subscription'), revenueController.createSubscription);
router.post('/subscriptions/:subscriptionId/cancel', adminAuthMiddleware, adminLog('CANCEL_SUBSCRIPTION', 'subscription'), revenueController.cancelSubscription);
router.post('/subscriptions/:subscriptionId/renew', adminAuthMiddleware, adminLog('RENEW_SUBSCRIPTION', 'subscription'), revenueController.renewSubscription);

// Settings Routes
router.get('/config', adminAuthMiddleware, settingsController.getSystemConfig);
router.post('/config', adminAuthMiddleware, isSuperAdmin, adminLog('UPDATE_CONFIG', 'config'), settingsController.updateSystemConfig);
router.get('/email-templates', adminAuthMiddleware, settingsController.getEmailTemplates);
router.post('/email-templates', adminAuthMiddleware, isSuperAdmin, adminLog('CREATE_TEMPLATE', 'template'), settingsController.createEmailTemplate);
router.put('/email-templates/:templateId', adminAuthMiddleware, isSuperAdmin, adminLog('UPDATE_TEMPLATE', 'template'), settingsController.updateEmailTemplate);
router.delete('/email-templates/:templateId', adminAuthMiddleware, isSuperAdmin, adminLog('DELETE_TEMPLATE', 'template'), settingsController.deleteEmailTemplate);
router.post('/maintenance', adminAuthMiddleware, isSuperAdmin, adminLog('MAINTENANCE_MODE', 'config'), settingsController.toggleMaintenanceMode);
router.get('/maintenance', settingsController.getMaintenanceStatus);
router.get('/logs', adminAuthMiddleware, isSuperAdmin, settingsController.getAdminLogs);

export default router;

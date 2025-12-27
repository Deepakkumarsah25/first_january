import express from 'express';
import {
    submitFeedback,
    getAllFeedback,
    getFeedbackStats,
    getRecentFeedback,
    deleteFeedback,
    testEndpoint
} from '../Controllers/feedbackController.js';

const router = express.Router();

// 🧪 Test route
router.get('/test', testEndpoint);

// 📝 Submit feedback
router.post('/submit', submitFeedback);

// 📋 Get all feedback (admin)
router.get('/all', getAllFeedback);

// 📊 Get feedback statistics
router.get('/stats', getFeedbackStats);

// 🕒 Get recent feedback
router.get('/recent', getRecentFeedback);

// ❌ Delete feedback
router.delete('/delete/:id', deleteFeedback);

export default router;

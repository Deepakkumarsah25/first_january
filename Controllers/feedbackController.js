import mongoose from 'mongoose';
import Feedback from '../Models/Feedback.js';


// Submit feedback controller
export const submitFeedback = async (req, res) => {
    try {
        console.log('📝 Feedback submission request received');
        console.log('📦 Request body:', req.body);
        
        const { message } = req.body;
        
        // Validate message
        if (!message || message.trim().length < 5) {
            return res.status(400).json({
                success: false,
                message: 'Feedback must be at least 5 characters long'
            });
        }

        // Get client information
        const ipAddress = req.ip || 
                         req.headers['x-forwarded-for'] || 
                         req.connection.remoteAddress || 
                         'Unknown';
        const userAgent = req.headers['user-agent'] || 'Unknown';
        
        console.log('📊 Creating feedback document...');
        console.log('📱 Client IP:', ipAddress);
        console.log('🌐 User Agent:', userAgent.substring(0, 50) + '...');
        
        // Create new feedback document
        const feedback = new Feedback({
            message: message.trim(),
            ipAddress: ipAddress,
            userAgent: userAgent
        });
        
        console.log('💾 Saving to database...');
        console.log('📄 Document:', feedback);
        
        // Save to database
        const savedFeedback = await feedback.save();
        
        console.log('✅ Feedback saved successfully!');
        console.log('🆔 Document ID:', savedFeedback._id);
        console.log('📅 Created at:', savedFeedback.createdAt);
        
        // Send success response
        res.status(201).json({
            success: true,
            message: 'Thank you for your precious feedback! 💖 Your thoughts mean the world to us.',
            data: {
                id: savedFeedback._id,
                message: savedFeedback.message,
                rating: savedFeedback.rating,
                date: savedFeedback.formattedDate,
                timestamp: savedFeedback.createdAt
            }
        });
        
    } catch (error) {
        console.error('❌ ERROR in submitFeedback:');
        console.error('📌 Error Name:', error.name);
        console.error('📌 Error Message:', error.message);
        console.error('📌 Error Stack:', error.stack);
        
        // Handle specific errors
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors
            });
        }
        
        if (error.name === 'MongoError' && error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Duplicate feedback detected'
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Internal server error. Please try again later.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Test endpoint with database check
export const testEndpoint = async (req, res) => {
    try {
        console.log('🧪 Testing database connection...');
        
        // Check if Feedback model is working
        const feedbackCount = await Feedback.countDocuments();
        const dbStatus = mongoose.connection.readyState;
        const dbStatusText = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        }[dbStatus] || 'unknown';
        
        res.status(200).json({
            success: true,
            message: 'Feedback API is working! ✅',
            database: {
                status: dbStatusText,
                connection: mongoose.connection.name ? 'Connected to ' + mongoose.connection.name : 'Not connected',
                totalFeedbacks: feedbackCount,
                host: mongoose.connection.host
            },
            timestamp: new Date().toISOString(),
            endpoints: [
                'POST /api/feedback/submit - Submit feedback',
                'GET /api/feedback/all - Get all feedback',
                'GET /api/feedback/stats - Get statistics',
                'GET /api/feedback/recent - Get recent feedback',
                'DELETE /api/feedback/delete/:id - Delete feedback'
            ]
        });
        
    } catch (error) {
        console.error('❌ Test endpoint error:', error);
        res.status(500).json({
            success: false,
            message: 'Database test failed',
            error: error.message
        });
    }
};

// Get all feedback
export const getAllFeedback = async (req, res) => {
    try {
        console.log('📋 Fetching all feedback...');
        
        const feedback = await Feedback.find({})
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();
        
        console.log(`✅ Found ${feedback.length} feedback items`);
        
        res.status(200).json({
            success: true,
            count: feedback.length,
            data: feedback
        });
        
    } catch (error) {
        console.error('❌ Error in getAllFeedback:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch feedback'
        });
    }
};

// Get feedback statistics
export const getFeedbackStats = async (req, res) => {
    try {
        console.log('📊 Getting feedback statistics...');
        
        const totalFeedback = await Feedback.countDocuments();
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayFeedback = await Feedback.countDocuments({ 
            createdAt: { $gte: today } 
        });
        
        res.status(200).json({
            success: true,
            data: {
                totalFeedback,
                todayFeedback,
                averageRating: 5,
                database: mongoose.connection.name || 'Not connected'
            }
        });
        
    } catch (error) {
        console.error('❌ Error in getFeedbackStats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get statistics'
        });
    }
};

// Get recent feedback
export const getRecentFeedback = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 5;

        const feedback = await Feedback.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        res.status(200).json({
            success: true,
            count: feedback.length,
            data: feedback
        });

    } catch (error) {
        console.error('❌ Error in getRecentFeedback:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get recent feedback'
        });
    }
};
// Delete feedback
export const deleteFeedback = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Feedback ID is required'
            });
        }

        const feedback = await Feedback.findByIdAndDelete(id);

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Feedback deleted successfully'
        });

    } catch (error) {
        console.error('❌ Error in deleteFeedback:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete feedback'
        });
    }
};

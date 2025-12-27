import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import feedbackRoutes from './Routes/feedback.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
dotenv.config();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// View engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 5000;

// MongoDB connection with better options
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
    console.log("✅ MongoDB Connected Successfully");
    console.log(`📊 Database: ${mongoose.connection.name}`);
    console.log(`👤 Host: ${mongoose.connection.host}`);
})
.catch((error) => {
    console.error("❌ MongoDB Connection Error:", error);
});


// Routes
app.get("/", (req, res) => {
    res.render("index");
});

app.get("/journey", (req, res) => {
    res.render("journey");
});

app.get("/gift", (req, res) => {
    res.render("gift");
});

app.get("/memories", (req, res) => {
    res.render("memories");
});

app.get("/promise", (req, res) => {
    res.render("feedback");
});

// API Routes
app.use('/api/feedback', feedbackRoutes);

// Health check with DB status
app.get('/health', (req, res) => {
    const dbStatus = mongoose.connection.readyState;
    const dbStatusText = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    }[dbStatus] || 'unknown';
    
    res.json({
        status: 'OK',
        server: 'Running',
        database: dbStatusText,
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        endpoints: {
            feedbackSubmit: '/api/feedback/submit',
            feedbackStats: '/api/feedback/stats',
            feedbackTest: '/api/feedback/test'
        }
    });
});

// 404 handler
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('🔥 Server Error:', err.stack);
    
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
   
});
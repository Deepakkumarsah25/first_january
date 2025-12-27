import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
    message: {
        type: String,
        required: [true, 'Feedback message is required'],
        trim: true,
        minlength: [5, 'Feedback must be at least 5 characters long'],
        maxlength: [5000, 'Feedback cannot exceed 5000 characters']
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        default: 5
    },
    ipAddress: {
        type: String,
        default: 'Not captured'
    },
    userAgent: {
        type: String,
        default: 'Not captured'
    }
}, {
    timestamps: true,
    versionKey: false // Remove __v field
});

// Create index for better performance
feedbackSchema.index({ createdAt: -1 });

// Virtual for formatted date
feedbackSchema.virtual('formattedDate').get(function() {
    return this.createdAt ? this.createdAt.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    }) : 'Date not available';
});

// Export the model
const Feedback = mongoose.model('Feedback', feedbackSchema);

// Also export the schema if needed
export { feedbackSchema };
export default Feedback;
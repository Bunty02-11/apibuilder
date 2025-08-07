const mongoose = require('mongoose');
const crypto = require('crypto');

const ApiKeySchema = new mongoose.Schema({
    key: {
        type: String,
        unique: true,
    },
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    // You can scope keys to a project or the entire user account
    project: {
        type: String,
        required: false
    },
    permissions: [{
        type: String,
        enum: ['read', 'write', 'delete'],
        required: true
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Generate API key before saving
ApiKeySchema.pre('save', function(next) {
    if (!this.key) {
        // Generate a random 32-byte string and encode it in hex
        this.key = crypto.randomBytes(32).toString('hex');
    }
    next();
});

module.exports = mongoose.model('ApiKey', ApiKeySchema);
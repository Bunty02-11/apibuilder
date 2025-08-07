const mongoose = require('mongoose');

// A sample model to run aggregations against
const OrderSchema = new mongoose.Schema({
    userId: {
        type: String, // Corresponds to user ID from user-service
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    product: String,
    tenantId: {
        type: mongoose.Schema.ObjectId,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', OrderSchema);

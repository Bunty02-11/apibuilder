const mongoose = require('mongoose');

const CustomOperationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: String,
    // The pipeline is an array of MongoDB aggregation stages
    pipeline: {
        type: Array,
        required: true
    },
    // We can tie operations to a specific tenant for data isolation
    tenantId: {
        type: mongoose.Schema.ObjectId,
        required: true,
    },
    createdBy: {
        type: String, // Could be a user ID from the user-service
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('CustomOperation', CustomOperationSchema);

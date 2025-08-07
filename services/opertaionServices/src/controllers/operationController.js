const mongoose = require('mongoose');
const CustomOperation = require('../modal/CustomOperation');
const Order = require('../modal/Order'); // Sample data model

// @desc    Create a custom operation
// @route   POST /api/v1/operations
exports.createOperation = async (req, res) => {
    try {
        // Get tenantId and userId from the JWT payload attached by the middleware
        const { name, description, pipeline } = req.body;
        const { tenantId, id: userId } = req.user;

        const operation = await CustomOperation.create({
            name,
            description,
            pipeline,
            tenantId,
            createdBy: userId // Store the user's ID
        });
        res.status(201).json({ success: true, data: operation });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Execute a custom operation
// @route   GET /api/v1/operations/execute/:name
exports.executeOperation = async (req, res) => {
    try {
        // Operations are tenant-specific, so we query by name and tenantId
        const { tenantId } = req.user;
        const operation = await CustomOperation.findOne({ name: req.params.name, tenantId: tenantId });

        if (!operation) {
            return res.status(404).json({ success: false, error: 'Operation not found for this tenant' });
        }

        // Execute the saved pipeline against the 'Order' collection
        // IMPORTANT: In a real-world scenario, you MUST sanitize and validate
        // the pipeline stages to prevent security vulnerabilities like injection.
        // We also add a $match stage to ensure we only aggregate data for the current tenant.
        const pipelineWithTenantScope = [
            { $match: { tenantId: new mongoose.Types.ObjectId(tenantId) } },
            ...operation.pipeline
        ];

        const results = await Order.aggregate(pipelineWithTenantScope);

        res.status(200).json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Seed sample data
// @route   POST /api/v1/operations/seed
exports.seedData = async (req, res) => {
    try {
        await Order.deleteMany();
        const tenantId = "63d9b8e4a4b4a4b4a4b4a4b4"; // Dummy tenantId for seeding
        const orders = [
            { userId: 'user1', amount: 100, product: 'A', tenantId: new mongoose.Types.ObjectId(tenantId) },
            { userId: 'user2', amount: 150, product: 'B', tenantId: new mongoose.Types.ObjectId(tenantId) },
            { userId: 'user1', amount: 50, product: 'C', tenantId: new mongoose.Types.ObjectId(tenantId) },
            { userId: 'user3', amount: 200, product: 'A', tenantId: new mongoose.Types.ObjectId(tenantId) },
            { userId: 'user2', amount: 75, product: 'D', tenantId: new mongoose.Types.ObjectId(tenantId) },
        ];
        await Order.insertMany(orders);
        res.status(200).json({ success: true, message: 'Sample data seeded' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

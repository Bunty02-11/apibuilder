const ApiKey = require('../modal/ApiKey');

// @desc    Create API Key
// @route   POST /api/v1/keys
exports.createApiKey = async (req, res) => {
    try {
        const { project, permissions } = req.body;
        const userId = req.user.id; // from authMiddleware

        const apiKey = await ApiKey.create({
            user: userId,
            project,
            permissions
        });

        res.status(201).json({
            success: true,
            message: "API Key created successfully. Store it securely, it will not be shown again.",
            key: apiKey.key
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get all API Keys for a user
// @route   GET /api/v1/keys
exports.getApiKeys = async (req, res) => {
    try {
        const userId = req.user.id;
        // Find keys but don't return the 'key' field itself for security
        const apiKeys = await ApiKey.find({ user: userId }).select('-key');

        res.status(200).json({
            success: true,
            count: apiKeys.length,
            data: apiKeys
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
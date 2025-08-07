const express = require('express');
const { createApiKey, getApiKeys } = require('../controllers/apiKeyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All API key routes should be protected
router.use(protect);

router.route('/')
    .post(createApiKey)
    .get(getApiKeys);

module.exports = router;
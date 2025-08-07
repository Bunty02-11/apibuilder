const express = require('express');
const {
    createOperation,
    executeOperation,
    seedData
} = require('../controllers/operationController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// This route is for testing and can remain unprotected or be admin-only
router.post('/seed', seedData);

// Protect all subsequent routes
router.use(protect);

router.route('/')
    // Only developers and admins can create operations
    .post(authorize('developer', 'admin'), createOperation);

router.route('/execute/:name')
    // Any authenticated user can execute
    .get(executeOperation);

module.exports = router;
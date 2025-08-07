const express = require('express');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const connectDB = require('./src/config/db');
const { connectRabbitMQ } = require('./src/utils/rabbitmq');

// Load env vars
dotenv.config({ path: './.env' });

// Connect to Database
connectDB();

const app = express();

// Body Parser
app.use(express.json());

// Rate Limiting
const limiter = rateLimit({
	windowMs: 10 * 60 * 1000, // 10 minutes
	max: 100, // max 100 requests per windowMs
    message: 'Too many requests from this IP, please try again after 10 minutes'
});
app.use(limiter);

// Mount routers
app.use('/api/v1/auth', require('./src/routes/authRoutes'));
app.use('/api/v1/keys', require('./src/routes/apiKeyRoutes'));

// Simple request logging (for demonstration)
app.use((req, res, next) => {
    console.log(`[User-Service] ${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
});


const PORT = process.env.PORT || 8000;

app.listen(PORT, async () => {
    console.log(`User Service running on port ${PORT}`);
    // Connect to RabbitMQ
    try {
        await connectRabbitMQ();
        console.log('Connected to RabbitMQ');
    } catch (error) {
        console.error('Failed to connect to RabbitMQ', error);
    }
});
const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const { consumeFromQueue } = require('./src/utils/rabbitmq');

dotenv.config({ path: './.env' });

connectDB();

const app = express();

app.use(express.json());

// Mount routers
app.use('/api/v1/operations', require('./src/routes/operationRoutes'));

// Simple request logging
app.use((req, res, next) => {
    console.log(`[Operations-Service] ${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, async () => {
    console.log(`Operations Service running on port ${PORT}`);
    // Start consuming messages from RabbitMQ
    try {
        await consumeFromQueue('user_created', (msg) => {
            console.log('Received a message from user_created queue:', msg);
            // Here you could, for example, create a corresponding profile
            // in the operations database for the new user.
        });
        console.log('Started consuming from user_created queue');
    } catch (error) {
        console.error('Failed to start consuming from queue', error);
    }
});
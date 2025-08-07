const amqp = require('amqplib');

let channel = null;

const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URI);
        channel = await connection.createChannel();
        console.log('RabbitMQ channel created');
    } catch (error) {
        console.error('RabbitMQ connection error', error);
        // Implement retry logic if needed
        setTimeout(connectRabbitMQ, 5000);
    }
};

const publishToQueue = async (queueName, data) => {
    if (!channel) {
        console.error('No RabbitMQ channel available.');
        return;
    }
    try {
        await channel.assertQueue(queueName, { durable: true });
        channel.sendToQueue(queueName, Buffer.from(JSON.stringify(data)));
        console.log(`Message sent to queue: ${queueName}`);
    } catch (error) {
        console.error(`Error publishing to queue ${queueName}`, error);
    }
};

module.exports = {
    connectRabbitMQ,
    publishToQueue,
    getChannel: () => channel
};
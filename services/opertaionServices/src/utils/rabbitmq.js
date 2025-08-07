const amqp = require('amqplib');

let channel = null;

const connectRabbitMQ = async () => {
    if (channel) return;
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URI);
        channel = await connection.createChannel();
        console.log('RabbitMQ channel created');
    } catch (error) {
        console.error('RabbitMQ connection error', error);
        setTimeout(connectRabbitMQ, 5000); // Retry connection
    }
};

const consumeFromQueue = async (queueName, callback) => {
    await connectRabbitMQ();
    if (!channel) {
        console.error('No RabbitMQ channel available.');
        return;
    }
    try {
        await channel.assertQueue(queueName, { durable: true });
        channel.consume(queueName, (msg) => {
            if (msg !== null) {
                const content = JSON.parse(msg.content.toString());
                callback(content);
                channel.ack(msg);
            }
        });
    } catch (error) {
        console.error(`Error consuming from queue ${queueName}`, error);
    }
};

module.exports = {
    consumeFromQueue,
    getChannel: () => channel
};
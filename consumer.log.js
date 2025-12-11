// consumer.log.js
const amqp = require("amqplib");

const RABBIT_URL = process.env.RABBIT_URL || "amqp://localhost";
const EXCHANGE_NAME = "leave.exchange";
const ROUTING_KEY = "leave.submitted";
const QUEUE_NAME = "leave.log.queue";

async function start() {
    const connection = await amqp.connect(RABBIT_URL);
    const channel = await connection.createChannel();

    // Đảm bảo exchange & queue tồn tại + binding
    await channel.assertExchange(EXCHANGE_NAME, "topic", { durable: true });
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, ROUTING_KEY);

    console.log(`[LOG CONSUMER] Waiting for messages in queue: ${QUEUE_NAME}`);

    channel.consume(
        QUEUE_NAME,
        msg => {
            if (!msg) return;
            const content = msg.content.toString();
            const event = JSON.parse(content);

            console.log("────────────────────────────────────");
            console.log("[LOG CONSUMER] Nhận sự kiện:");
            console.log("  ID      :", event.id);
            console.log("  Type    :", event.type);
            console.log("  Employee:", event.employee);
            console.log("  Days    :", event.days);
            console.log("  Reason  :", event.reason);
            console.log("  Time    :", event.createdAt);
            console.log("────────────────────────────────────");

            // Giả lập: ghi log thành công -> ack
            channel.ack(msg);
        },
        { noAck: false }
    );

    process.on("SIGINT", async () => {
        console.log("\nShutting down log consumer...");
        await channel.close();
        await connection.close();
        process.exit(0);
    });
}

start().catch(err => {
    console.error("Failed to start log consumer:", err);
});

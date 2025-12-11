// consumer.notify.js
const amqp = require("amqplib");

const RABBIT_URL = process.env.RABBIT_URL || "amqp://localhost";
const EXCHANGE_NAME = "leave.exchange";
const ROUTING_KEY = "leave.submitted";
const QUEUE_NAME = "leave.notify.queue";

async function start() {
    const connection = await amqp.connect(RABBIT_URL);
    const channel = await connection.createChannel();

    // Đảm bảo exchange & queue tồn tại + binding
    await channel.assertExchange(EXCHANGE_NAME, "topic", { durable: true });
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, ROUTING_KEY);

    console.log(`[NOTIFY CONSUMER] Waiting for messages in queue: ${QUEUE_NAME}`);

    channel.consume(
        QUEUE_NAME,
        msg => {
            if (!msg) return;
            const event = JSON.parse(msg.content.toString());

            // Giả lập gửi email / thông báo
            console.log("📧 [NOTIFY] Gửi email cho Manager:");
            console.log(
                `    Nhân viên ${event.employee} xin nghỉ ${event.days} ngày. Lý do: ${event.reason}`
            );

            // Giả lập delay một chút để thấy async
            setTimeout(() => {
                console.log("📧 [NOTIFY] Email đã được gửi thành công!\n");
                channel.ack(msg);
            }, 1000);
        },
        { noAck: false }
    );

    process.on("SIGINT", async () => {
        console.log("\nShutting down notify consumer...");
        await channel.close();
        await connection.close();
        process.exit(0);
    });
}

start().catch(err => {
    console.error("Failed to start notify consumer:", err);
});

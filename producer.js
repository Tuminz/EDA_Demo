// producer.js
const express = require("express");
const amqp = require("amqplib");

const RABBIT_URL = process.env.RABBIT_URL || "amqp://localhost";
const EXCHANGE_NAME = "leave.exchange";
const ROUTING_KEY = "leave.submitted";

async function start() {
    // Kết nối RabbitMQ
    const connection = await amqp.connect(RABBIT_URL);
    const channel = await connection.createChannel();

    // Khai báo exchange (topic)
    await channel.assertExchange(EXCHANGE_NAME, "topic", { durable: true });

    const app = express();
    app.use(express.json());

    app.post("/leave-request", async (req, res) => {
        try {
            const { employee, days, reason } = req.body;

            if (!employee || !days) {
                return res.status(400).json({ message: "employee và days là bắt buộc" });
            }

            const event = {
                id: Date.now(),               // ID tạm cho demo
                type: "LeaveRequestSubmitted",
                employee,
                days,
                reason: reason || "",
                createdAt: new Date().toISOString()
            };

            const payload = Buffer.from(JSON.stringify(event));

            channel.publish(EXCHANGE_NAME, ROUTING_KEY, payload, {
                persistent: true,              // lưu trên disk để tránh mất message
                contentType: "application/json"
            });

            console.log("[PRODUCER] Event sent:", event);

            // Trả về ngay -> minh họa xử lý bất đồng bộ
            return res.json({
                message: "Leave request submitted (async). Các service khác sẽ xử lý sau.",
                event
            });
        } catch (err) {
            console.error("[PRODUCER] Error:", err);
            return res.status(500).json({ message: "Internal server error" });
        }
    });

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Producer API running at http://localhost:${PORT}`);
        console.log(`POST /leave-request với body JSON để gửi sự kiện`);
    });

    // Xử lý khi đóng app
    process.on("SIGINT", async () => {
        console.log("\nShutting down producer...");
        await channel.close();
        await connection.close();
        process.exit(0);
    });
}

// Chạy app
start().catch(err => {
    console.error("Failed to start producer:", err);
});

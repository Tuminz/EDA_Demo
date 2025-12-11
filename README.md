# Event-Driven Architecture Demo (Node.js + RabbitMQ)

## 1. Introduction

This project demonstrates a simple implementation of Event-Driven Architecture (EDA) using Node.js and RabbitMQ.
A Producer service publishes an event (`LeaveRequestSubmitted`) to a RabbitMQ exchange, and multiple Consumer services independently process the event using separate queues.

This architecture highlights key EDA principles such as asynchronous processing, loose coupling, and scalability.

---

## 2. Project Structure

EDA_demo/
│
├── producer.js            # REST API that publishes events to RabbitMQ
├── consumer.log.js        # Consumer handling logging
├── consumer.notify.js     # Consumer simulating notifications
│
├── package.json
└── README.md

---

## 3. Requirements

Before running the project, ensure the following are installed:

- Node.js (version 14 or above)
- npm (version 6 or above)
- RabbitMQ (recommended: run via Docker)

---

## 4. Running RabbitMQ with Docker

Use the following command to start RabbitMQ along with the Management UI:

docker run -d --hostname my-rabbit --name rabbitmq \
  -p 5672:5672 -p 15672:15672 \
  rabbitmq:3-management

RabbitMQ Access:
- Management UI: http://localhost:15672
- Username: guest
- Password: guest

---

## 5. Install Dependencies

Inside the project folder:

npm install

---

## 6. Running the Services

Open three separate terminal windows and run the following commands.

### 6.1 Start Producer API

npm run start:producer

The API endpoint exposed by the producer:

POST http://localhost:3000/leave-request

---

### 6.2 Start Log Consumer

npm run start:log

---

### 6.3 Start Notification Consumer

npm run start:notify

---

## 7. Testing the System

You can test using Postman, Thunder Client, or curl.

Example request:

Method: POST  
URL: http://localhost:3000/leave-request  
Body (JSON):

{
  "employee": "E001",
  "days": 2,
  "reason": "Demo request"
}

Expected results:

- Producer prints the event sent.
- Log Consumer prints the event details.
- Notification Consumer prints a simulated "email sent" message.

This demonstrates how RabbitMQ routes the same event to multiple independent consumers.

---

## 8. How the Architecture Works

### 8.1 Producer
- Receives HTTP requests.
- Constructs an event payload.
- Publishes the event to RabbitMQ exchange `leave.exchange` using routing key `leave.submitted`.

### 8.2 RabbitMQ
- Acts as the event broker.
- Routes the published event into queues:
  - leave.log.queue
  - leave.notify.queue

### 8.3 Consumers
Each consumer listens to one queue:

- Log Consumer: prints event information to console.
- Notification Consumer: simulates notifying a manager.

Consumers run independently and do not block the Producer or each other.

---

## 9. Managing RabbitMQ

Stop the container:

docker stop rabbitmq

Remove the container:

docker rm -f rabbitmq

---

## 10. Conclusion

This demo provides a clean and practical example of implementing Event-Driven Architecture with Node.js and RabbitMQ.
It can be used for:

- Software architecture seminars
- University projects
- Microservices tutorials
- Learning asynchronous communication patterns

---

## 11. License

MIT License © 2025


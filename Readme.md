# CodeEval

A production-oriented distributed **Code Evaluation Platform** that securely compiles, executes, and evaluates user-submitted programs inside isolated Docker sandboxes using an asynchronous message-driven architecture.

Unlike traditional synchronous code execution systems, CodeEval decouples API requests from code execution through RabbitMQ, allowing the platform to scale independently across API servers and judge workers while ensuring reliable and fault-tolerant processing.

---

# Overview

CodeEval is designed to demonstrate modern backend engineering concepts commonly used in large-scale distributed systems.

Instead of focusing solely on solving programming problems, the project focuses on building a scalable, reliable, and secure backend capable of evaluating user-submitted programs under concurrent workloads.

The system leverages Docker for sandboxing, RabbitMQ for asynchronous task processing, PostgreSQL for persistence, and Prisma ORM for database access.

---

# Objectives

The project demonstrates the implementation of:

- Distributed asynchronous processing
- Secure code execution
- Background worker architecture
- Event-driven system design
- Exactly-once processing
- Fault tolerance
- Horizontal scalability
- Resource isolation

---

# Core Features

## Authentication & Authorization

- JWT Authentication
- Password hashing using bcrypt
- Role-Based Access Control (User/Admin)

---

## Problem Management

- Create Problems
- Update Problems
- Delete Problems
- Difficulty Levels
- Time Limits
- Memory Limits
- Multiple Judge Types

---

## Test Case Management

- Hidden Test Cases
- CRUD Operations
- Problem-wise Test Case Management

---

## Submission System

- Create Submission
- View Submission History
- User Submission History
- Problem Submission History
- Pagination
- Individual Submission Details

---

## Distributed Judge

- RabbitMQ Task Queue
- Background Judge Worker
- Docker Sandbox Execution
- Compile Once Execute Multiple
- Time Limit Enforcement
- Memory Limit Enforcement
- Runtime Error Detection
- Compilation Error Detection
- Wrong Answer Detection
- Accepted Verdict

---

## Reliability

- Exactly Once Submission Processing
- Atomic Submission Claiming
- Recovery Job for Crashed Workers
- Durable RabbitMQ Queues
- Persistent Messages

---

# Tech Stack

## Backend

- Node.js
- Express.js

## Database

- PostgreSQL
- Prisma ORM

## Message Broker

- RabbitMQ

## Sandbox

- Docker

## Authentication

- JWT
- bcrypt

## Development

- Docker Compose
- Nodemon

---

# System Architecture

```mermaid
flowchart LR

Client

API[Express API]

DB[(PostgreSQL)]

MQ[RabbitMQ]

Worker[Judge Worker]

Sandbox[Docker Sandbox]

Compiler[C++ Compiler]

Execution[Test Case Execution]

Client --> API

API --> DB

API --> MQ

MQ --> Worker

Worker --> Sandbox

Sandbox --> Compiler

Compiler --> Execution

Execution --> Worker

Worker --> DB
```

---

# Submission Lifecycle

```mermaid
sequenceDiagram

participant User
participant API
participant PostgreSQL
participant RabbitMQ
participant Worker
participant Docker

User->>API: Submit Code

API->>PostgreSQL: Create Submission (PENDING)

API->>RabbitMQ: Publish Submission

RabbitMQ->>Worker: Deliver Submission

Worker->>PostgreSQL: Atomically Claim Submission

Worker->>Docker: Compile Program

Docker-->>Worker: Executable

loop Every Test Case

Worker->>Docker: Execute

Docker-->>Worker: Output

end

Worker->>PostgreSQL: Store Verdict

Worker->>RabbitMQ: ACK Message
```

---

# Design Principles

The backend follows several production-grade engineering principles.

## Asynchronous Processing

HTTP requests remain lightweight.

Expensive code execution is delegated to RabbitMQ workers.

Benefits:

- Faster API responses
- Independent scaling
- Better throughput
- Lower latency

---

## Loose Coupling

The API server never performs code execution.

Its only responsibility is:

- Validation
- Persistence
- Queue publication

Workers independently process submissions.

---

## Docker Sandboxing

Every submission executes inside an isolated Docker container with:

- Network disabled
- CPU limits
- Memory limits
- Process limits
- Capability dropping
- Automatic cleanup

This prevents malicious code from affecting the host machine.

---

## Compile Once Execute Multiple

The submitted source code is compiled only once.

The compiled executable is reused for every test case.

Benefits:

- Lower CPU usage
- Reduced latency
- Faster evaluation

---

## Exactly Once Processing

Multiple workers may consume the same RabbitMQ queue.

Before execution a worker atomically performs

```
PENDING → RUNNING
```

Only one worker succeeds.

This guarantees every submission is judged exactly once.

---

## Fault Recovery

If a worker crashes after claiming a submission but before acknowledging RabbitMQ, the submission would remain in RUNNING state.

A scheduled recovery job periodically identifies stale RUNNING submissions and republishes them.

No submission is permanently stuck.

---

# Why RabbitMQ?

RabbitMQ was chosen because submission evaluation is task-oriented rather than stream-oriented.

Each submission represents a single independent unit of work.

RabbitMQ provides:

- Reliable Delivery
- Durable Queues
- Message Acknowledgements
- Horizontal Worker Scaling
- Back-pressure Handling
- Fault Recovery

These characteristics naturally fit asynchronous code evaluation systems.

---

# Scalability

The architecture allows each component to scale independently.

```
          Load Balancer

        API  API  API

             │

         RabbitMQ

      Worker Worker Worker

             │

     Docker Sandboxes
```

Possible scaling strategies include:

- Multiple API instances
- Multiple Judge Workers
- Dedicated RabbitMQ Cluster
- PostgreSQL Replication
- Distributed Docker Hosts

---

# Folder Structure

```
src
│
├── common
│
├── constants
│
├── infrastructure
│   ├── database
│   └── rabbitmq
│
├── jobs
│
├── modules
│   ├── auth
│   ├── judge
│   ├── problem
│   ├── submissions
│   └── testcases
│
├── app.js
└── server.js
```

---

# Database

Main entities

- User
- Problem
- TestCase
- Submission

Relationship

```
User
  │
  └──────── Submission

Problem
  ├──────── TestCase
  └──────── Submission
```

---

# Running Locally

## Clone Repository

```bash
git clone <repository-url>

cd backend
```

---

## Install Dependencies

```bash
npm install
```

---

## Start Infrastructure

```bash
docker compose up -d
```

This starts

- PostgreSQL
- RabbitMQ

---

## Run Prisma Migration

```bash
npx prisma migrate dev
```

---

## Generate Prisma Client

```bash
npx prisma generate
```

---

## Start Backend

```bash
npm run dev
```

---

## Start Judge Worker

```bash
npm run worker:dev
```

---

# Environment Variables

Create

```
.env.local
```

Example

```env
DATABASE_URL=postgresql://admin:admin@localhost:5433/onlinejudge

RABBITMQ_URL=amqp://localhost:5672

JWT_SECRET=your-secret

PORT=3000
```

---

# API Overview

## Authentication

```
POST /api/v1/auth/register

POST /api/v1/auth/login
```

---

## Problems

```
POST   /api/v1/problems

GET    /api/v1/problems

GET    /api/v1/problems/:id

PATCH  /api/v1/problems/:id

DELETE /api/v1/problems/:id
```

---

## Test Cases

```
POST

GET

PATCH

DELETE
```

---

## Submissions

```
POST /api/v1/submissions/problem/:problemId

GET /api/v1/submissions/user

GET /api/v1/submissions/problem/:problemId

GET /api/v1/submissions/problem/:problemId/user

GET /api/v1/submissions/:id
```

---

# Engineering Concepts Demonstrated

- Distributed Systems
- Event-Driven Architecture
- Message Queues
- Background Workers
- Docker Sandboxing
- Exactly Once Processing
- Fault Recovery
- Horizontal Scalability
- Repository Pattern
- Service Layer Pattern
- REST API Design
- Authentication & Authorization
- Resource Isolation
- Compile Once Execute Multiple
- Asynchronous Processing

---

# Future Improvements

- Java Runtime
- Python Runtime
- Interactive Problems
- Custom Checker Support
- Contest Engine
- Live Verdict Streaming (WebSockets)
- Leaderboards
- Kubernetes Deployment
- Distributed Judge Cluster
- Prometheus Metrics
- Grafana Dashboards
- Distributed Tracing
- Swagger/OpenAPI
- CI/CD Pipeline

---

# License

This project is intended for educational, learning, and portfolio purposes.
# N8N Clone - Crypto Trading Workflow Automation Platform

![Dashboard View](first.png)
![Workflow Builder](second.png)
![Node Configuration](third.png)
![Execution History](fourth.png)
![Add node](fifth.png)

A workflow automation platform specialized for crypto trading on Ethereum Sepolia and Solana Devnet, built with a monorepo architecture.

## 🏗️ Architecture

```
n8n/
├── apps/
│   ├── client/          # React + Vite frontend
│   ├── backend/         # Express API server
│   └── executor/        # Workflow execution engine
├── packages/
│   ├── common/          # Shared Zod schemas & types
│   └── db/              # Mongoose models & DB connection
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18
- **Bun** (package manager)
- **MongoDB** running locally or remotely
- Test wallets with funds on **Sepolia** and **Solana Devnet**

### 1. Install Dependencies

```bash
# Install all workspace dependencies
bun install
```

### 2. Set Up Environment Variables

#### Backend (apps/backend/.env)
```bash
cp apps/backend/.env.example apps/backend/.env
```

Edit `apps/backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/n8n-clone
JWT_SECRET=your-256-bit-secret-key
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

#### Executor (apps/executor/.env)
```bash
cp apps/executor/.env.example apps/executor/.env
```

Edit `apps/executor/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/n8n-clone
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
SOLANA_DEVNET_RPC_URL=https://api.devnet.solana.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
POLL_INTERVAL=10
```

### 3. Seed the Database

Run the node catalog seeder:

```bash
cd apps/backend
npx tsx src/seed.ts
```

### 4. Start Services

#### Terminal 1: Frontend
```bash
cd apps/client
bun run dev
# Runs on http://localhost:5173
```

#### Terminal 2: Backend
```bash
cd apps/backend
bun run dev
# Runs on http://localhost:3000
```

#### Terminal 3: Executor
```bash
cd apps/executor
bun run dev
# Polls every 10 seconds
```

## 📡 API Endpoints

### Authentication

**POST** `/signup`
```json
{
  "username": "alice",
  "password": "password123"
}
```

**POST** `/signin`
```json
{
  "username": "alice",
  "password": "password123"
}
```
Returns: `{ token, userId }`

### Nodes (Protected)

**GET** `/nodes`  
Returns the catalog of available trigger and action nodes.

### Workflows (Protected)

**POST** `/workflows`  
Create a new workflow.

**GET** `/workflows`  
Get all workflows for the authenticated user.

**GET** `/workflows/:id`  
Get a specific workflow.

**PUT** `/workflows/:id`  
Update a workflow (save graph).

**DELETE** `/workflows/:id`  
Delete a workflow.

### Executions (Protected)

**GET** `/executions?workflowId=xxx`  
Get execution history for a workflow.

**GET** `/executions/:id`  
Get details of a specific execution.

## 🔗 Blockchain Integration

### Ethereum Sepolia

Uses `ethers.js` v6 for blockchain interaction.  
Testnet Faucet: https://sepoliafaucet.com/

### Solana Devnet

Uses `@solana/web3.js` for blockchain interaction.  
Testnet Faucet: https://faucet.solana.com/

## 🧪 Testing

### 1. Test Backend API

```bash
# Signup
curl -X POST http://localhost:3000/signup \\
  -H "Content-Type: application/json" \\
  -d '{"username":"test","password":"pass123"}'

# Signin
curl -X POST http://localhost:3000/signin \\
  -H "Content-Type: application/json" \\
  -d '{"username":"test","password":"pass123"}'

# Get nodes (use token from signin)
curl http://localhost:3000/nodes \\
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

### 2. Test Executor

1. Create a workflow in the frontend
2. Add a trigger (Timer or Price Monitor)
3. Add an action (Sepolia Swap or Solana Swap)
4. Save the workflow
5. Check executor logs to see it being picked up and executed

## 📦 Package Structure

### `@n8n-clone/common`
Shared Zod schemas for validation across all services.

### `@n8n-clone/db`
Mongoose models:
- **User**: Authentication
- **AvailableNode**: Node catalog
- **Workflow**: User workflows (nodes + edges)
- **Execution**: Execution history and logs

## 🔐 Security Notes

- **JWT Tokens**: Expire in 7 days
- **Private Keys**: Stored in workflow credentials (encrypted in production)
- **Testnet Only**: This implementation uses Sepolia and Devnet

## 📝 License

MIT

# Development Progress

This project was built over 2 days with incremental development.
## Backend Services
- Express API
- MongoDB Database
- JWT Authentication

## Frontend
- React + Vite
- ReactFlow for workflow canvas
- Tailwind CSS styling

## Executor Service
- Workflow execution engine
- Blockchain integrations (Sepolia, Solana)
- Email notifications via Resend

## Database
- MongoDB with Mongoose
- Workflow, Execution, User models
- Active workflow filtering

## Features
- Drag-and-drop workflow builder
- Trigger nodes (Timer, Price alerts)
- Action nodes (Swap, Email)

## Monitoring
- Executions page with status tracking
- Real-time execution logs
- Success/Failure indicators

## Wallet Generation
- Built-in Ethereum wallet generation
- Built-in Solana wallet generation
- One-click copy for faucet integration

## Active Workflow System
- Toggle workflows active/inactive
- Executor only processes active workflows
- Real-time status indicators

## Email Integration
- Resend API integration
- Environment-based configuration
- Execution engine email executor

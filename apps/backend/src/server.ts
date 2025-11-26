import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from '@n8n-clone/db';

// Import routes
import authRoutes from './routes/auth';
import nodesRoutes from './routes/nodes';
import workflowsRoutes from './routes/workflows';
import executionsRoutes from './routes/executions';
import { authMiddleware } from './middleware/auth';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());

// Routes
app.use('/', authRoutes);
app.use('/nodes', authMiddleware, nodesRoutes);
app.use('/workflows', authMiddleware, workflowsRoutes);
app.use('/executions', authMiddleware, executionsRoutes);

// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB(process.env.MONGODB_URI || 'mongodb://localhost:27017/n8n-clone');

        app.listen(PORT, () => {
            console.log(`🚀 Backend server running on http://localhost:${PORT}`);
            console.log(`📊 Health check: http://localhost:${PORT}/health`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

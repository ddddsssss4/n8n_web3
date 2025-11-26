import mongoose from 'mongoose';

export async function connectDB(mongoUri: string) {
    try {
        await mongoose.connect(mongoUri);
        console.log('✅ MongoDB connected successfully');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
}

export async function disconnectDB() {
    try {
        await mongoose.disconnect();
        console.log('✅ MongoDB disconnected');
    } catch (error) {
        console.error('❌ MongoDB disconnection error:', error);
    }
}

export { User } from './models/User';
export { AvailableNode } from './models/AvailableNode';
export { Workflow } from './models/Workflow';
export { Execution } from './models/Execution';

export type { IUser } from './models/User';
export type { IAvailableNode } from './models/AvailableNode';
export type { IWorkflow, IWorkflowNode, IWorkflowEdge } from './models/Workflow';
export type { IExecution, IExecutionLog } from './models/Execution';

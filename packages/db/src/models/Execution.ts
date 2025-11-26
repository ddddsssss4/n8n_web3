import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IExecutionLog {
    nodeId: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILURE';
    message?: string;
    timestamp: Date;
    output?: any;
}

export interface IExecution extends Document {
    workflowId: Types.ObjectId;
    status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILURE';
    startTime: Date;
    endTime?: Date;
    logs: IExecutionLog[];
}

const ExecutionSchema = new Schema<IExecution>({
    workflowId: {
        type: Schema.Types.ObjectId,
        ref: 'Workflow',
        required: true,
    },
    status: {
        type: String,
        enum: ['PENDING', 'RUNNING', 'SUCCESS', 'FAILURE'],
        required: true,
        default: 'PENDING',
    },
    startTime: {
        type: Date,
        required: true,
        default: Date.now,
    },
    endTime: {
        type: Date,
    },
    logs: {
        type: [Schema.Types.Mixed as any],
        default: [],
    },
});

export const Execution = mongoose.model<IExecution>('Execution', ExecutionSchema);

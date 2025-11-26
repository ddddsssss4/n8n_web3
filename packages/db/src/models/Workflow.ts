import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IWorkflowNode {
    id: string;
    type: string;
    position: {
        x: number;
        y: number;
    };
    data: Record<string, any>;
    credentials?: Record<string, string>;
}

export interface IWorkflowEdge {
    id: string;
    source: string;
    target: string;
    sourceHandle?: string;
    targetHandle?: string;
}

export interface IWorkflow extends Document {
    userId: Types.ObjectId;
    name?: string;
    nodes: IWorkflowNode[];
    edges: IWorkflowEdge[];
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const WorkflowSchema = new Schema<IWorkflow>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        name: {
            type: String,
        },
        nodes: {
            type: [Schema.Types.Mixed as any],
            required: true,
            default: [],
        },
        edges: {
            type: [Schema.Types.Mixed as any],
            required: true,
            default: [],
        },
        active: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

export const Workflow = mongoose.model<IWorkflow>('Workflow', WorkflowSchema);

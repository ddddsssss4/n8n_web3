import mongoose, { Schema, Document } from 'mongoose';
import type { FormField, CredentialField } from '@n8n-clone/common';

export interface IAvailableNode extends Document {
    id: string;
    title: string;
    type: 'TRIGGER' | 'ACTION';
    description: string;
    metadataSchema: FormField[];
    credentialsSchema?: CredentialField[];
}

const AvailableNodeSchema = new Schema<IAvailableNode>({
    id: {
        type: String,
        required: true,
        unique: true,
    },
    title: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ['TRIGGER', 'ACTION'],
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    metadataSchema: {
        type: [Schema.Types.Mixed as any],
        required: true,
    },
    credentialsSchema: {
        type: [Schema.Types.Mixed],
    },
});

export const AvailableNode = mongoose.model<IAvailableNode>('AvailableNode', AvailableNodeSchema);

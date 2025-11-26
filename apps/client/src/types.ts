import type { Node } from 'reactflow';

export type NodeType = 'TRIGGER' | 'ACTION';

// Workflow related types
export interface Workflow {
    _id: string;
    userId: string;
    name: string;
    nodes: WorkflowNode[];
    edges: any[];
    active?: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface ExecutionLog {
    nodeId: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILURE';
    message?: string;
    timestamp: string;
    output?: any;
}

export interface Execution {
    _id: string;
    workflowId: {
        _id: string;
        name: string;
    };
    status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILURE';
    logs: ExecutionLog[];
    startTime: string;
    endTime?: string;
}

export interface NodeMetadata {
    id: string;
    title: string;
    type: NodeType;
    description?: string;
    icon?: React.ComponentType<{ className?: string }>;
    defaultData?: Record<string, any>;
}

export interface NodeData {
    label: string;
    type: NodeType;
    metadataId: string; // Reference to the catalog ID (e.g., "action-lighter-buy")
    // Common fields
    asset?: string;
    // Timer fields
    interval?: number;
    // Price Monitor fields
    condition?: 'Above' | 'Below';
    price?: number;
    // Swap fields
    tokenIn?: string;
    tokenOut?: string;
    amount?: number;
    // Email fields
    to?: string;
    subject?: string;
    body?: string;
    [key: string]: any;
}

export interface WorkflowNode extends Node<NodeData> {
    credentials?: Record<string, string>;
}

export interface NodeCatalogItem {
    id: string;
    title: string;
    type: NodeType;
    description: string;
    icon?: any; // Lucide icon
    fields: FormField[];
    credentialsSchema?: CredentialField[];
}

export interface FormField {
    name: string;
    label: string;
    type: 'text' | 'number' | 'select';
    options?: string[]; // For select
    required?: boolean;
}

export interface CredentialField {
    label: string;
    required?: boolean;
}

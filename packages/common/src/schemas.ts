import { z } from 'zod';

// ============= Field Schemas =============
export const FormFieldSchema = z.object({
    name: z.string(),
    label: z.string(),
    type: z.enum(['text', 'number', 'select']),
    options: z.array(z.string()).optional(),
    required: z.boolean(),
});

export const CredentialFieldSchema = z.object({
    label: z.string(),
    required: z.boolean(),
});

// ============= User Schemas =============
export const UserSchema = z.object({
    _id: z.string().optional(),
    username: z.string().min(3).max(50),
    password: z.string().min(6),
});

export const SignupSchema = UserSchema.omit({ _id: true });
export const SigninSchema = UserSchema.omit({ _id: true });

// ============= Node Catalog Schemas =============
export const NodeCatalogItemSchema = z.object({
    id: z.string(),
    title: z.string(),
    type: z.enum(['TRIGGER', 'ACTION']),
    description: z.string(),
    metadataSchema: z.array(FormFieldSchema),
    credentialsSchema: z.array(CredentialFieldSchema).optional(),
});

// ============= Workflow Schemas =============
export const NodeDataSchema = z.record(z.any());

export const WorkflowNodeSchema = z.object({
    id: z.string(),
    type: z.string(), // References NodeCatalogItem.id
    position: z.object({
        x: z.number(),
        y: z.number(),
    }),
    data: NodeDataSchema,
    credentials: z.record(z.string()).optional(),
});

export const WorkflowEdgeSchema = z.object({
    id: z.string(),
    source: z.string(),
    target: z.string(),
    sourceHandle: z.string().optional(),
    targetHandle: z.string().optional(),
});

export const WorkflowSchema = z.object({
    _id: z.string().optional(),
    userId: z.string(),
    name: z.string().optional(),
    nodes: z.array(WorkflowNodeSchema),
    edges: z.array(WorkflowEdgeSchema),
    active: z.boolean().default(false),
    createdAt: z.date().optional(),
    updatedAt: z.date().optional(),
});

export const CreateWorkflowSchema = WorkflowSchema.omit({ _id: true, createdAt: true, updatedAt: true });
export const UpdateWorkflowSchema = WorkflowSchema.omit({ userId: true, createdAt: true, updatedAt: true });

// ============= Execution Schemas =============
export const ExecutionLogSchema = z.object({
    nodeId: z.string(),
    status: z.enum(['PENDING', 'SUCCESS', 'FAILURE']),
    message: z.string().optional(),
    timestamp: z.date(),
    output: z.any().optional(),
});

export const ExecutionSchema = z.object({
    _id: z.string().optional(),
    workflowId: z.string(),
    status: z.enum(['PENDING', 'RUNNING', 'SUCCESS', 'FAILURE']),
    startTime: z.date(),
    endTime: z.date().optional(),
    logs: z.array(ExecutionLogSchema),
});

// ============= Type Exports =============
export type FormField = z.infer<typeof FormFieldSchema>;
export type CredentialField = z.infer<typeof CredentialFieldSchema>;
export type User = z.infer<typeof UserSchema>;
export type NodeCatalogItem = z.infer<typeof NodeCatalogItemSchema>;
export type WorkflowNode = z.infer<typeof WorkflowNodeSchema>;
export type WorkflowEdge = z.infer<typeof WorkflowEdgeSchema>;
export type Workflow = z.infer<typeof WorkflowSchema>;
export type Execution = z.infer<typeof ExecutionSchema>;
export type ExecutionLog = z.infer<typeof ExecutionLogSchema>;

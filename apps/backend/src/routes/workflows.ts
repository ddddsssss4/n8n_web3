import { Router, Response } from 'express';
import { Workflow } from '@n8n-clone/db';
import { CreateWorkflowSchema, UpdateWorkflowSchema } from '@n8n-clone/common';
import type { AuthRequest } from '../middleware/auth';

const router = Router();

// Create new workflow
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const validatedData = CreateWorkflowSchema.parse({
            ...req.body,
            userId: req.userId,
        });

        const workflow = new Workflow(validatedData);
        await workflow.save();

        res.status(201).json(workflow);
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: 'Validation error', details: error.errors });
        } else {
            res.status(500).json({ error: 'Failed to create workflow' });
        }
    }
});

// Get all workflows for the authenticated user
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const workflows = await Workflow.find({ userId: req.userId });
        res.json(workflows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch workflows' });
    }
});

// Get a specific workflow
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const workflow = await Workflow.findOne({
            _id: req.params.id,
            userId: req.userId,
        });

        if (!workflow) {
            res.status(404).json({ error: 'Workflow not found' });
            return;
        }

        res.json(workflow);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch workflow' });
    }
});

// Update workflow
router.put('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const validatedData = UpdateWorkflowSchema.parse(req.body);

        const workflow = await Workflow.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            validatedData,
            { new: true }
        );

        if (!workflow) {
            res.status(404).json({ error: 'Workflow not found' });
            return;
        }

        res.json(workflow);
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: 'Validation error', details: error.errors });
        } else {
            res.status(500).json({ error: 'Failed to update workflow' });
        }
    }
});

// Delete workflow
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const workflow = await Workflow.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId,
        });

        if (!workflow) {
            res.status(404).json({ error: 'Workflow not found' });
            return;
        }

        res.json({ message: 'Workflow deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete workflow' });
    }
});

export default router;

import { Router, Response } from 'express';
import { Execution, Workflow } from '@n8n-clone/db';
import type { AuthRequest } from '../middleware/auth';

const router = Router();

// Get all executions for user's workflows
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        // 1. Find all workflows belonging to the user
        const workflows = await Workflow.find({ userId: req.userId }).select('_id');
        const workflowIds = workflows.map(w => w._id);

        // 2. Find all executions for these workflows
        const executions = await Execution.find({ workflowId: { $in: workflowIds } })
            .populate('workflowId', 'name')
            .sort({ startTime: -1 })
            .limit(100);

        res.json(executions);
    } catch (error) {
        console.error('Failed to fetch executions:', error);
        res.status(500).json({ error: 'Failed to fetch executions' });
    }
});

// Get a specific execution
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const execution = await Execution.findById(req.params.id).populate('workflowId');

        if (!execution) {
            res.status(404).json({ error: 'Execution not found' });
            return;
        }

        // Verify the workflow belongs to the user
        const workflow = await Workflow.findOne({
            _id: execution.workflowId,
            userId: req.userId,
        });

        if (!workflow) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        res.json(execution);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch execution' });
    }
});

export default router;

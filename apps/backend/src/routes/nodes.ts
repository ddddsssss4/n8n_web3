import { Router, Response } from 'express';
import { AvailableNode } from '@n8n-clone/db';
import type { AuthRequest } from '../middleware/auth';

const router = Router();

// Get all available nodes (catalog)
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const nodes = await AvailableNode.find();
        res.json(nodes);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch nodes' });
    }
});

export default router;

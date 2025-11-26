import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '@n8n-clone/db';
import { SignupSchema, SigninSchema } from '@n8n-clone/common';

const router = Router();

// Signup
router.post('/signup', async (req: Request, res: Response): Promise<void> => {
    try {
        const validatedData = SignupSchema.parse(req.body);

        // Check if user already exists
        const existingUser = await User.findOne({ username: validatedData.username });
        if (existingUser) {
            res.status(400).json({ error: 'Username already exists' });
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(validatedData.password, 10);

        // Create user
        const user = new User({
            username: validatedData.username,
            password: hashedPassword,
        });

        await user.save();

        // Generate JWT
        const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET!, {
            expiresIn: '7d',
        });

        res.status(201).json({
            message: 'User created successfully',
            token,
            userId: user._id.toString(),
        });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: 'Validation error', details: error.errors });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Signin
router.post('/signin', async (req: Request, res: Response): Promise<void> => {
    try {
        const validatedData = SigninSchema.parse(req.body);

        // Find user
        const user = await User.findOne({ username: validatedData.username });
        if (!user) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(validatedData.password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        // Generate JWT
        const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET!, {
            expiresIn: '7d',
        });

        res.json({
            message: 'Signin successful',
            token,
            userId: user._id.toString(),
        });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: 'Validation error', details: error.errors });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

export default router;

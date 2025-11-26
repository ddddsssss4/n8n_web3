import { AvailableNode, connectDB, disconnectDB } from '@n8n-clone/db';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from apps/backend/.env
dotenv.config({ path: path.resolve(process.cwd(), 'apps/backend/.env') });

export const seedNodes = async () => {
    const nodes = [
        // ===== TRIGGERS =====
        {
            id: 'trigger-timer',
            title: 'Interval Timer',
            type: 'TRIGGER',
            description: 'Triggers the workflow at a fixed interval',
            metadataSchema: [
                { name: 'interval', label: 'Interval (seconds)', type: 'number', required: true },
            ],
        },
        {
            id: 'trigger-price-eth',
            title: 'ETH Price Monitor',
            type: 'TRIGGER',
            description: 'Triggers when ETH price meets condition on Sepolia',
            metadataSchema: [
                { name: 'condition', label: 'Condition', type: 'select', options: ['Above', 'Below'], required: true },
                { name: 'price', label: 'Price ($)', type: 'number', required: true },
            ],
        },
        {
            id: 'trigger-price-sol',
            title: 'SOL Price Monitor',
            type: 'TRIGGER',
            description: 'Triggers when SOL price meets condition on Devnet',
            metadataSchema: [
                { name: 'condition', label: 'Condition', type: 'select', options: ['Above', 'Below'], required: true },
                { name: 'price', label: 'Price ($)', type: 'number', required: true },
            ],
        },

        // ===== ACTIONS =====
        {
            id: 'action-swap-sepolia',
            title: 'Swap on Sepolia (Uniswap)',
            type: 'ACTION',
            description: 'Execute token swap on Ethereum Sepolia testnet via Uniswap V3',
            metadataSchema: [
                { name: 'tokenIn', label: 'Token In', type: 'select', options: ['ETH', 'WETH', 'USDC'], required: true },
                { name: 'tokenOut', label: 'Token Out', type: 'select', options: ['ETH', 'WETH', 'USDC'], required: true },
                { name: 'amount', label: 'Amount', type: 'number', required: true },
            ],
            credentialsSchema: [
                { label: 'Private Key (Sepolia)', required: true },
            ],
        },
        {
            id: 'action-swap-solana',
            title: 'Swap on Solana Devnet',
            type: 'ACTION',
            description: 'Execute token swap on Solana Devnet via Raydium',
            metadataSchema: [
                { name: 'tokenIn', label: 'Token In', type: 'select', options: ['SOL', 'USDC'], required: true },
                { name: 'tokenOut', label: 'Token Out', type: 'select', options: ['SOL', 'USDC'], required: true },
                { name: 'amount', label: 'Amount', type: 'number', required: true },
            ],
            credentialsSchema: [
                { label: 'Secret Key (Solana Devnet)', required: true },
            ],
        },
        {
            id: 'action-email',
            title: 'Send Email',
            type: 'ACTION',
            description: 'Send an email notification',
            metadataSchema: [
                { name: 'to', label: 'To', type: 'text', required: true },
                { name: 'subject', label: 'Subject', type: 'text', required: true },
                { name: 'body', label: 'Body', type: 'text', required: true },
            ],
        },
    ];

    try {
        await connectDB(process.env.MONGODB_URI || 'mongodb://localhost:27017/n8n-clone');

        // Clear existing nodes
        await AvailableNode.deleteMany({});

        // Insert new nodes
        await AvailableNode.insertMany(nodes);

        console.log('✅ Seeded', nodes.length, 'nodes successfully');

        await disconnectDB();
    } catch (error) {
        console.error('❌ Error seeding nodes:', error);
        process.exit(1);
    }
};

seedNodes();

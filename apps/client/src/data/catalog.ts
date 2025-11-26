import type { NodeCatalogItem } from '@/types';
import { Clock, Activity, ShoppingCart, Mail } from 'lucide-react';

export const NODE_CATALOG: NodeCatalogItem[] = [
    {
        id: 'trigger-timer',
        title: 'Interval Timer',
        type: 'TRIGGER',
        description: 'Triggers the workflow at a fixed interval',
        icon: Clock,
        fields: [
            { name: 'interval', label: 'Interval (seconds)', type: 'number', required: true }
        ]
    },
    {
        id: 'trigger-price-eth',
        title: 'ETH Price Monitor',
        type: 'TRIGGER',
        description: 'Triggers when ETH price meets condition on Sepolia',
        icon: Activity,
        fields: [
            { name: 'asset', label: 'Asset', type: 'select', options: ['ETH'], required: true },
            { name: 'condition', label: 'Condition', type: 'select', options: ['Above', 'Below'], required: true },
            { name: 'price', label: 'Price ($)', type: 'number', required: true }
        ]
    },
    {
        id: 'trigger-price-sol',
        title: 'SOL Price Monitor',
        type: 'TRIGGER',
        description: 'Triggers when SOL price meets condition on Devnet',
        icon: Activity,
        fields: [
            { name: 'asset', label: 'Asset', type: 'select', options: ['SOL'], required: true },
            { name: 'condition', label: 'Condition', type: 'select', options: ['Above', 'Below'], required: true },
            { name: 'price', label: 'Price ($)', type: 'number', required: true }
        ]
    },
    {
        id: 'action-swap-sepolia',
        title: 'Swap on Sepolia',
        type: 'ACTION',
        description: 'Execute token swap on Ethereum Sepolia testnet',
        icon: ShoppingCart,
        fields: [
            { name: 'tokenIn', label: 'Token In', type: 'select', options: ['ETH', 'WETH', 'USDC'], required: true },
            { name: 'tokenOut', label: 'Token Out', type: 'select', options: ['ETH', 'WETH', 'USDC'], required: true },
            { name: 'amount', label: 'Amount', type: 'number', required: true }
        ],
        credentialsSchema: [
            { label: 'Private Key (Sepolia)', required: true }
        ]
    },
    {
        id: 'action-swap-solana',
        title: 'Swap on Solana',
        type: 'ACTION',
        description: 'Execute token swap on Solana Devnet',
        icon: ShoppingCart,
        fields: [
            { name: 'tokenIn', label: 'Token In', type: 'select', options: ['SOL', 'USDC'], required: true },
            { name: 'tokenOut', label: 'Token Out', type: 'select', options: ['SOL', 'USDC'], required: true },
            { name: 'amount', label: 'Amount', type: 'number', required: true }
        ],
        credentialsSchema: [
            { label: 'Secret Key (Solana Devnet)', required: true }
        ]
    },
    {
        id: 'action-email',
        title: 'Send Email',
        type: 'ACTION',
        description: 'Send an email notification',
        icon: Mail,
        fields: [
            { name: 'to', label: 'To', type: 'text', required: true },
            { name: 'subject', label: 'Subject', type: 'text', required: true },
            { name: 'body', label: 'Body', type: 'text', required: true }
        ]
    }
];

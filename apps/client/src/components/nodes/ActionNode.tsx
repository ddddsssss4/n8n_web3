import { memo } from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Zap, Mail, ShoppingCart, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NodeData } from '@/types';

const ActionNode = ({ id, data, selected }: NodeProps<NodeData>) => {
    const { deleteElements } = useReactFlow();

    return (
        <div
            className={cn(
                "relative min-w-[200px] rounded-lg border-2 bg-card px-4 py-3 shadow-sm transition-all group",
                selected ? "border-primary ring-2 ring-primary/20" : "border-blue-500/50 hover:border-blue-500",
                "bg-gradient-to-br from-blue-50/50 to-background dark:from-blue-950/10 dark:to-background"
            )}
        >
            <button
                onClick={(e) => {
                    e.stopPropagation(); // Prevent selecting the node when clicking delete
                    deleteElements({ nodes: [{ id }] });
                }}
                className="absolute -top-2 -right-2 hidden h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 group-hover:flex"
            >
                <X className="h-3 w-3" />
            </button>

            {/* Input Handle */}
            <Handle
                type="target"
                position={Position.Left}
                id="input"
                className="!h-3 !w-3 !border-2 !border-background !bg-blue-500"
            />

            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    {data.metadataId.includes('email') ? (
                        <Mail className="h-5 w-5" />
                    ) : data.metadataId.includes('buy') ? (
                        <ShoppingCart className="h-5 w-5" />
                    ) : (
                        <Zap className="h-5 w-5" />
                    )}
                </div>
                <div>
                    <div className="text-sm font-bold text-foreground">{data.label}</div>
                    <div className="flex items-center gap-2">
                        <div className="text-xs text-muted-foreground">Action</div>
                        {data.asset && (
                            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                {data.asset}
                            </span>
                        )}
                        {data.tokenIn && data.tokenOut && data.amount && (
                            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                {data.amount} {data.tokenIn} → {data.tokenOut}
                            </span>
                        )}
                        {data.to && (
                            <span className="max-w-[100px] truncate rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-300" title={data.to}>
                                {data.to}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Output Handle */}
            <Handle
                type="source"
                position={Position.Right}
                id="output"
                className="!h-3 !w-3 !border-2 !border-background !bg-blue-500"
            />
        </div>
    );
};

export default memo(ActionNode);

import { memo } from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Clock, Activity, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NodeData } from '@/types';

const TriggerNode = ({ id, data, selected }: NodeProps<NodeData>) => {
    const { deleteElements } = useReactFlow();

    return (
        <div
            className={cn(
                "relative min-w-[200px] rounded-lg border-2 bg-card px-4 py-3 shadow-sm transition-all group",
                selected ? "border-primary ring-2 ring-primary/20" : "border-emerald-500/50 hover:border-emerald-500",
                "bg-gradient-to-br from-emerald-50/50 to-background dark:from-emerald-950/10 dark:to-background"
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

            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                    {data.metadataId.includes('timer') ? (
                        <Clock className="h-5 w-5" />
                    ) : (
                        <Activity className="h-5 w-5" />
                    )}
                </div>
                <div>
                    <div className="text-sm font-bold text-foreground">{data.label}</div>
                    <div className="flex items-center gap-2">
                        <div className="text-xs text-muted-foreground">Trigger</div>
                        {data.asset && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                                {data.asset}
                            </span>
                        )}
                        {data.interval && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                                {data.interval}s
                            </span>
                        )}
                        {data.condition && data.price && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                                {data.condition} ${data.price}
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
                className="!h-3 !w-3 !border-2 !border-background !bg-emerald-500"
            />
        </div>
    );
};

export default memo(TriggerNode);

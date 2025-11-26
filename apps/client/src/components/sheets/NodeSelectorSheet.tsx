import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { NODE_CATALOG } from "@/data/catalog";
import type { NodeCatalogItem } from "@/types";

interface NodeSelectorSheetProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectNode: (node: NodeCatalogItem) => void;
}

export function NodeSelectorSheet({
    isOpen,
    onClose,
    onSelectNode,
}: NodeSelectorSheetProps) {
    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent side="right" className="w-[400px] overflow-y-auto sm:w-[540px]">
                <SheetHeader>
                    <SheetTitle>Add Node</SheetTitle>
                    <SheetDescription>
                        Select a node to add to your workflow.
                    </SheetDescription>
                </SheetHeader>
                <div className="mt-6 grid gap-4">
                    <div className="text-sm font-medium text-muted-foreground">Triggers</div>
                    <div className="grid grid-cols-1 gap-2">
                        {NODE_CATALOG.filter((n) => n.type === "TRIGGER").map((node) => (
                            <Button
                                key={node.id}
                                variant="outline"
                                className="h-auto flex-col items-start gap-1 border-2 p-3 transition-all hover:border-emerald-500 hover:bg-emerald-50 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/20"
                                onClick={() => onSelectNode(node)}
                            >
                                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                                        <node.icon className="h-3.5 w-3.5" />
                                    </div>
                                    {node.title}
                                </div>
                                <div className="text-[10px] text-muted-foreground">
                                    {node.description}
                                </div>
                            </Button>
                        ))}
                    </div>

                    <div className="mt-4 text-sm font-medium text-muted-foreground">Actions</div>
                    <div className="grid grid-cols-1 gap-2">
                        {NODE_CATALOG.filter((n) => n.type === "ACTION").map((node) => (
                            <Button
                                key={node.id}
                                variant="outline"
                                className="h-auto flex-col items-start gap-1 border-2 p-3 transition-all hover:border-blue-500 hover:bg-blue-50 dark:hover:border-blue-500 dark:hover:bg-blue-950/20"
                                onClick={() => onSelectNode(node)}
                            >
                                <div className="flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400">
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                                        <node.icon className="h-3.5 w-3.5" />
                                    </div>
                                    {node.title}
                                </div>
                                <div className="text-[10px] text-muted-foreground">
                                    {node.description}
                                </div>
                            </Button>
                        ))}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

import type { IWorkflowNode, IWorkflowEdge } from '@n8n-clone/db';

export interface GraphNode extends IWorkflowNode {
    visited?: boolean;
}

export async function executeWorkflowGraph(
    nodes: IWorkflowNode[],
    edges: IWorkflowEdge[],
    onNodeExecute: (node: IWorkflowNode, input?: any) => Promise<any>
): Promise<void> {
    // Find the trigger node (source with no incoming edges)
    const triggerNode = nodes.find(
        (node) =>
            node.data.metadataId.startsWith('trigger-') &&
            !edges.some((edge) => edge.target === node.id)
    );

    if (!triggerNode) {
        throw new Error('No trigger node found in workflow');
    }

    // BFS traversal
    const queue: Array<{ node: IWorkflowNode; input?: any }> = [{ node: triggerNode }];
    const visited = new Set<string>();

    while (queue.length > 0) {
        const { node, input } = queue.shift()!;

        if (visited.has(node.id)) continue;
        visited.add(node.id);

        // Execute the current node
        const output = await onNodeExecute(node, input);

        // Find all connected nodes (outgoing edges)
        const outgoingEdges = edges.filter((edge) => edge.source === node.id);

        for (const edge of outgoingEdges) {
            const nextNode = nodes.find((n) => n.id === edge.target);
            if (nextNode) {
                queue.push({ node: nextNode, input: output });
            }
        }
    }
}

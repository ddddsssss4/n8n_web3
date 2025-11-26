import dotenv from 'dotenv';
import { connectDB, Workflow, Execution } from '@n8n-clone/db';
import { executeWorkflowGraph } from './engine/graphTraversal';
import { executeSepoliaSwap } from './executors/sepolia';
import { executeSolanaSwap } from './executors/solana';
import { sendEmail } from './executors/email';
import type { IWorkflowNode } from '@n8n-clone/db';

dotenv.config();

const POLL_INTERVAL = parseInt(process.env.POLL_INTERVAL || '10') * 1000;

// Track last execution time for each workflow (workflow ID -> timestamp)
const lastExecutionTimes = new Map<string, number>();

async function executeNode(node: IWorkflowNode, input?: any): Promise<any> {
    console.log(`\n🔧 Executing node: ${node.data.label} (${node.data.metadataId})`);

    try {
        console.log("Devesh Saraswat");
        switch (node.data.metadataId) {

            case 'trigger-timer':
            case 'trigger-price-eth':
            case 'trigger-price-sol':
                // Triggers just pass data forward
                return { triggered: true, timestamp: new Date() };

            case 'action-swap-sepolia':
                const sepoliaTxHash = await executeSepoliaSwap({
                    privateKey: node.credentials?.['Private Key (Sepolia)']
                        || Object.values(node.credentials || {})[0] as string
                        || '',
                    tokenIn: node.data.tokenIn,
                    tokenOut: node.data.tokenOut,
                    amount: parseFloat(node.data.amount),
                });
                return { txHash: sepoliaTxHash, chain: 'sepolia' };

            case 'action-swap-solana':
                const solanaTxSignature = await executeSolanaSwap({
                    secretKey: node.credentials?.['Secret Key (Solana Devnet)']
                        || Object.values(node.credentials || {})[0] as string
                        || '',
                    tokenIn: node.data.tokenIn,
                    tokenOut: node.data.tokenOut,
                    amount: parseFloat(node.data.amount),
                });
                return { signature: solanaTxSignature, chain: 'solana' };

            case 'action-email':
                await sendEmail({
                    to: node.data.to,
                    subject: node.data.subject,
                    body: node.data.body,
                });
                return { emailSent: true };

            default:
                console.warn(`⚠️  Unknown node type: ${node.type}`);
                return {};
        }
    } catch (error) {
        console.error(`❌ Node execution failed:`, error);
        throw error;
    }
}

async function checkAndExecuteWorkflows() {
    try {
        // Fetch only active workflows
        const workflows = await Workflow.find({ active: true }).limit(10);
        console.log("Hello devesh")
        console.log(workflows)
        for (const workflow of workflows) {
            if (!workflow.nodes || workflow.nodes.length === 0) continue;

            // Check if there's a trigger node
            const triggerNode = workflow.nodes.find((n) => n.data.metadataId.startsWith('trigger-'));
            if (!triggerNode) continue;

            // Check trigger conditions before executing workflow
            let shouldExecute = false;

            if (triggerNode.data.metadataId === 'trigger-timer') {
                // For timer triggers, check if enough time has passed
                const intervalSeconds = parseInt(triggerNode.data.interval || '60'); // Default 60 seconds
                const intervalMs = intervalSeconds * 1000;

                const workflowId = workflow._id.toString();
                const lastExecution = lastExecutionTimes.get(workflowId) || 0;
                const now = Date.now();
                const timeSinceLastExecution = now - lastExecution;

                shouldExecute = timeSinceLastExecution >= intervalMs;

                if (!shouldExecute) {
                    const remainingTime = Math.ceil((intervalMs - timeSinceLastExecution) / 1000);
                    console.log(`⏰ Timer: ${workflow.name} - waiting ${remainingTime}s (interval: ${intervalSeconds}s)`);
                }
            } else if (triggerNode.data.metadataId === 'trigger-price-eth' ||
                triggerNode.data.metadataId === 'trigger-price-sol') {
                // For price triggers, check if price condition is met
                const asset = triggerNode.data.asset; // 'ETH' or 'SOL'
                const condition = triggerNode.data.condition; // 'Above' or 'Below'
                const targetPrice = parseFloat(triggerNode.data.price);

                if (!asset || !condition || !targetPrice) {
                    console.warn(`⚠️  Incomplete price trigger configuration for workflow ${workflow.name}`);
                    continue;
                }

                console.log(`\n🔍 Checking price trigger for ${workflow.name}:`);
                console.log(`   Asset: ${asset}, Condition: ${condition}, Target: $${targetPrice}`);

                try {
                    const { checkPriceCondition } = await import('./executors/priceFetcher');
                    shouldExecute = await checkPriceCondition(asset, condition, targetPrice);

                    if (!shouldExecute) {
                        console.log(`   ⏭️  Skipping workflow - price condition not met`);
                    }
                } catch (error: any) {
                    console.error(`   ❌ Price check failed:`, error.message);
                    continue;
                }
            }

            if (!shouldExecute) {
                continue; // Skip this workflow
            }

            // Execute the workflow
            console.log(`\n📊 Executing workflow: ${workflow.name || workflow._id}`);

            // Create execution record
            const execution = new Execution({
                workflowId: workflow._id,
                status: 'RUNNING',
                startTime: new Date(),
                logs: [],
            });
            await execution.save();

            try {
                // Execute the workflow graph
                await executeWorkflowGraph(workflow.nodes, workflow.edges, executeNode);

                // Update execution status
                execution.status = 'SUCCESS';
                execution.endTime = new Date();
                await execution.save();

                // Update last execution time for timer triggers
                lastExecutionTimes.set(workflow._id.toString(), Date.now());

                console.log('✅ Workflow executed successfully');
            } catch (error: any) {
                execution.status = 'FAILURE';
                execution.endTime = new Date();
                execution.logs.push({
                    nodeId: 'error',
                    status: 'FAILURE',
                    message: error.message,
                    timestamp: new Date(),
                });
                await execution.save();

                console.error('❌ Workflow execution failed:', error);
            }
        }
    } catch (error) {
        console.error('❌ Polling error:', error);
    }
}

async function startExecutor() {
    console.log('🤖 Executor service starting...');

    // Connect to MongoDB
    await connectDB(process.env.MONGODB_URI || 'mongodb://localhost:27017/n8n-clone');

    console.log(`⏱️  Poll interval: ${POLL_INTERVAL / 1000}s`);

    // Start polling loop
    setInterval(checkAndExecuteWorkflows, POLL_INTERVAL);

    // Run once immediately
    checkAndExecuteWorkflows();
}

startExecutor().catch((error) => {
    console.error('Failed to start executor:', error);
    process.exit(1);
});

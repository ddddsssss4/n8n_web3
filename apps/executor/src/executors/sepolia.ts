import { ethers, Wallet, JsonRpcProvider, Contract } from 'ethers';

interface SepoliaSwapParams {
    privateKey: string;
    tokenIn: string;
    tokenOut: string;
    amount: number;
}

// Uniswap V3 SwapRouter on Sepolia
const SWAP_ROUTER_ADDRESS = '0x3bFA4769FB09eefC5a80d6E87c3B9C650f7Ae48E'; // SwapRouter02 on Sepolia

// Common Sepolia testnet token addresses
const TOKEN_ADDRESSES: Record<string, string> = {
    'ETH': '0x0000000000000000000000000000000000000000', // Native ETH (special case)
    'WETH': '0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14', // WETH on Sepolia
    'USDC': '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238', // USDC on Sepolia (commonly used)
};

// Minimal ERC20 ABI for approve
const ERC20_ABI = [
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function balanceOf(address account) external view returns (uint256)',
    'function decimals() external view returns (uint8)',
];

// SwapRouter ABI for exactInputSingle
const SWAP_ROUTER_ABI = [
    `function exactInputSingle(
        (address tokenIn,
         address tokenOut,
         uint24 fee,
         address recipient,
         uint256 amountIn,
         uint256 amountOutMinimum,
         uint160 sqrtPriceLimitX96) params
    ) external payable returns (uint256 amountOut)`,
];

export async function executeSepoliaSwap(params: SepoliaSwapParams): Promise<string> {
    try {
        const provider = new JsonRpcProvider(
            process.env.SEPOLIA_RPC_URL || 'https://rpc.sepolia.org'
        );
        const wallet = new Wallet(params.privateKey, provider);

        console.log('🔷 Executing Sepolia swap via Uniswap V3');
        console.log('   From:', params.tokenIn);
        console.log('   To:', params.tokenOut);
        console.log('   Amount:', params.amount);
        console.log('   Wallet:', wallet.address);

        // Get token addresses
        const tokenInAddress = TOKEN_ADDRESSES[params.tokenIn] || params.tokenIn;
        const tokenOutAddress = TOKEN_ADDRESSES[params.tokenOut] || params.tokenOut;

        // Validate we're not swapping the same token
        if (params.tokenIn === params.tokenOut) {
            throw new Error('Cannot swap the same token. Please select different tokens.');
        }

        // For ETH swaps, we need to handle it specially
        // ETH -> Token: we send ETH value directly
        // Token -> ETH: we swap to WETH (Uniswap doesn't support native ETH as output)
        const isInputETH = params.tokenIn === 'ETH';
        const isOutputETH = params.tokenOut === 'ETH';

        // Determine actual tokens for the swap
        let actualTokenIn: string;
        let actualTokenOut: string;

        if (isInputETH) {
            // Swapping from ETH: use WETH as input token
            actualTokenIn = TOKEN_ADDRESSES['WETH'];
        } else {
            actualTokenIn = tokenInAddress;
        }

        if (isOutputETH) {
            // Swapping to ETH: use WETH as output (will be unwrapped automatically by router)
            actualTokenOut = TOKEN_ADDRESSES['WETH'];
        } else {
            actualTokenOut = tokenOutAddress;
        }

        // Final validation
        if (actualTokenIn === actualTokenOut) {
            throw new Error(`Invalid swap configuration: ${params.tokenIn} -> ${params.tokenOut} results in same token`);
        }

        console.log(`   Token In: ${params.tokenIn} (${actualTokenIn})`);
        console.log(`   Token Out: ${params.tokenOut} (${actualTokenOut})`);

        // Convert amount to wei (assuming 18 decimals for simplicity)
        // In production, fetch actual decimals from token contract
        const amountIn = ethers.parseEther(params.amount.toString());

        // If not native ETH, approve the SwapRouter to spend tokens
        if (!isInputETH) {
            console.log('   Approving token spend...');
            const tokenContract = new Contract(actualTokenIn, ERC20_ABI, wallet);

            // Check current allowance
            const currentAllowance = await tokenContract.allowance(wallet.address, SWAP_ROUTER_ADDRESS);

            if (currentAllowance < amountIn) {
                const approveTx = await tokenContract.approve(SWAP_ROUTER_ADDRESS, amountIn);
                console.log('   Approval tx:', approveTx.hash);
                await approveTx.wait(1);
                console.log('   ✅ Approval confirmed');
            } else {
                console.log('   ✅ Sufficient allowance already exists');
            }
        }

        // Prepare swap parameters
        const swapRouter = new Contract(SWAP_ROUTER_ADDRESS, SWAP_ROUTER_ABI, wallet);

        const swapParams = {
            tokenIn: actualTokenIn,
            tokenOut: tokenOutAddress,
            fee: 3000, // 0.3% fee tier (most common)
            recipient: wallet.address,
            amountIn: amountIn,
            amountOutMinimum: 0, // Accept any amount (for testing - in production, calculate with slippage)
            sqrtPriceLimitX96: 0, // No price limit
        };

        console.log('   Executing swap...');

        // Execute swap (with ETH value if native ETH swap)
        const tx = await swapRouter.exactInputSingle(
            swapParams,
            { value: isInputETH ? amountIn : 0 }
        );

        console.log('   Transaction hash:', tx.hash);
        console.log('   Confirming...');

        const receipt = await tx.wait(1);

        console.log('   ✅ Swap confirmed!');
        console.log(`   Explorer: https://sepolia.etherscan.io/tx/${tx.hash}`);

        return tx.hash;
    } catch (error: any) {
        console.error('❌ Sepolia swap failed:', error);

        // Provide more helpful error messages
        if (error.message?.includes('insufficient funds')) {
            console.error('   💡 Make sure your wallet has enough ETH for gas fees');
        } else if (error.message?.includes('SPL')) {
            console.error('   💡 Make sure you have enough token balance');
        }

        throw error;
    }
}

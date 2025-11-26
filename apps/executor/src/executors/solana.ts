import {
    Connection,
    Keypair,
    VersionedTransaction,
    PublicKey,
    Transaction,
    SystemProgram,
    LAMPORTS_PER_SOL
} from '@solana/web3.js';
import { getAssociatedTokenAddress } from '@solana/spl-token';
import bs58 from 'bs58';

interface SolanaSwapParams {
    secretKey: string;
    tokenIn: string;
    tokenOut: string;
    amount: number;
}

// Common token mint addresses for Solana Devnet
const TOKEN_MINTS: Record<string, string> = {
    'SOL': 'So11111111111111111111111111111111111111112', // Wrapped SOL
    'USDC': 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr', // Devnet USDC
};

export async function executeSolanaSwap(params: SolanaSwapParams): Promise<string> {
    try {
        const connection = new Connection(
            process.env.SOLANA_DEVNET_RPC_URL || 'https://api.devnet.solana.com',
            'confirmed'
        );

        // Decode the secret key (can be base58 or JSON array)
        let secretKeyArray: Uint8Array;
        try {
            secretKeyArray = bs58.decode(params.secretKey);
        } catch {
            secretKeyArray = new Uint8Array(JSON.parse(params.secretKey));
        }

        // Solana keys can be either 32 bytes (seed/private key) or 64 bytes (full secret key)
        let keypair: Keypair;
        if (secretKeyArray.length === 32) {
            // 32-byte seed (private key only) - use fromSeed
            keypair = Keypair.fromSeed(secretKeyArray);
        } else if (secretKeyArray.length === 64) {
            // 64-byte secret key (private + public key) - use fromSecretKey
            keypair = Keypair.fromSecretKey(secretKeyArray);
        } else {
            throw new Error(`Invalid secret key length: ${secretKeyArray.length} bytes. Expected 32 or 64 bytes.`);
        }
        const walletAddress = keypair.publicKey.toString();

        console.log('◎ Executing Solana swap (devnet test mode)');
        console.log('   From:', params.tokenIn);
        console.log('   To:', params.tokenOut);
        console.log('   Amount:', params.amount);
        console.log('   Wallet:', walletAddress);

        // Get token mint addresses
        const inputMint = TOKEN_MINTS[params.tokenIn] || params.tokenIn;
        const outputMint = TOKEN_MINTS[params.tokenOut] || params.tokenOut;

        console.log(`   Note: Using simple SOL transfer for devnet testing`);
        console.log(`   Jupiter APIs are mainnet-focused`);
        console.log(`   For production on mainnet, integrate proper Jupiter swap API`);

        // For devnet testing, we'll do a simple SOL transfer to demonstrate workflow execution
        const lamportsToTransfer = Math.floor(params.amount * LAMPORTS_PER_SOL);

        console.log(`   Creating test transaction: ${lamportsToTransfer} lamports`)

            ;

        // Create a simple transaction (self-transfer for testing)
        const transaction = new Transaction().add(
            SystemProgram.transfer({
                fromPubkey: keypair.publicKey,
                toPubkey: keypair.publicKey, // Send to self for testing
                lamports: lamportsToTransfer,
            })
        );

        // Get recent blockhash
        const { blockhash } = await connection.getLatestBlockhash('confirmed');
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = keypair.publicKey;

        // Sign the transaction
        transaction.sign(keypair);

        console.log('   Sending transaction...');

        // Send the transaction
        const signature = await connection.sendRawTransaction(transaction.serialize(), {
            skipPreflight: false,
            preflightCommitment: 'confirmed',
        });

        console.log('   Transaction signature:', signature);
        console.log('   Confirming...');

        // Wait for confirmation
        const confirmation = await connection.confirmTransaction(signature, 'confirmed');

        if (confirmation.value.err) {
            throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
        }

        console.log('   ✅ Transaction confirmed!');
        console.log(`   Explorer: https://explorer.solana.com/tx/${signature}?cluster=devnet`);

        return signature;
    } catch (error: any) {
        console.error('❌ Solana swap failed:', error);
        throw error;
    }
}

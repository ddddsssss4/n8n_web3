import { useEffect, useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { NODE_CATALOG } from "@/data/catalog";
import type { WorkflowNode } from "@/types";
import { Wallet, Copy, RefreshCw, Check } from "lucide-react";
import { ethers } from "ethers";
import { Keypair } from "@solana/web3.js";
// @ts-ignore
import bs58 from "bs58";
import { toast } from "sonner";

interface NodeConfigSheetProps {
    node: WorkflowNode | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdateNode: (nodeId: string, data: any) => void;
    onWalletGenerated?: (type: 'eth' | 'sol', address: string) => void;
}

export function NodeConfigSheet({
    node,
    isOpen,
    onClose,
    onUpdateNode,
    onWalletGenerated,
}: NodeConfigSheetProps) {
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [credentials, setCredentials] = useState<Record<string, string>>({});
    const [generatedWallet, setGeneratedWallet] = useState<{ address: string; privateKey: string } | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (node) {
            setFormData(node.data);
            setCredentials(node.credentials || {});
            setGeneratedWallet(null); // Reset generated wallet on node change
        }
    }, [node]);

    if (!node) return null;

    const catalogItem = NODE_CATALOG.find((n) => n.id === node.data.metadataId);

    if (!catalogItem) return null;

    const handleChange = (key: string, value: any) => {
        const newData = { ...formData, [key]: value };
        setFormData(newData);
        // Only update data, credentials are separate
        onUpdateNode(node.id, { data: newData });
    };

    const handleCredentialChange = (key: string, value: string) => {
        const newCredentials = { ...credentials, [key]: value };
        setCredentials(newCredentials);
        // Update the node with new credentials
        onUpdateNode(node.id, { credentials: newCredentials });
    };

    const generateWallet = () => {
        try {
            if (catalogItem.id.includes('sepolia') || catalogItem.id.includes('eth')) {
                const wallet = ethers.Wallet.createRandom();
                console.log('Generated Ethereum Wallet:', {
                    address: wallet.address,
                    privateKey: wallet.privateKey
                });
                setGeneratedWallet({
                    address: wallet.address,
                    privateKey: wallet.privateKey
                });
                // Auto-fill the credential field
                handleCredentialChange('Private Key (Sepolia)', wallet.privateKey);
                onWalletGenerated?.('eth', wallet.address);
                toast.success('Generated new Ethereum wallet');
            } else if (catalogItem.id.includes('solana') || catalogItem.id.includes('sol')) {
                const keypair = Keypair.generate();
                const privateKey = bs58.encode(keypair.secretKey);
                console.log('Generated Solana Wallet:', {
                    address: keypair.publicKey.toBase58(),
                    privateKey: privateKey
                });
                setGeneratedWallet({
                    address: keypair.publicKey.toBase58(),
                    privateKey: privateKey
                });
                // Auto-fill the credential field
                handleCredentialChange('Secret Key (Solana Devnet)', privateKey);
                onWalletGenerated?.('sol', keypair.publicKey.toBase58());
                toast.success('Generated new Solana wallet');
            }
        } catch (error) {
            console.error('Failed to generate wallet:', error);
            toast.error('Failed to generate wallet');
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success('Copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    const isCryptoNode = catalogItem.id.includes('sepolia') || catalogItem.id.includes('solana') || catalogItem.id.includes('eth') || catalogItem.id.includes('sol');

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent side="right" className="w-[400px] sm:max-w-[400px]">
                <SheetHeader>
                    <SheetTitle>Configure {catalogItem.title}</SheetTitle>
                    <SheetDescription>{catalogItem.description}</SheetDescription>
                </SheetHeader>
                <div className="mt-6 h-[calc(100vh-200px)] overflow-y-auto pr-2">
                    <div className="grid gap-6">
                        {/* Data Fields */}
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label>Label</Label>
                                <Input
                                    value={formData.label || ""}
                                    onChange={(e) => handleChange("label", e.target.value)}
                                />
                            </div>

                            {catalogItem.fields.map((field) => (
                                <div key={field.name} className="grid gap-2">
                                    <Label>{field.label}</Label>
                                    {field.type === "select" ? (
                                        <Select
                                            value={formData[field.name]}
                                            onValueChange={(val) => handleChange(field.name, val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {field.options?.map((opt) => (
                                                    <SelectItem key={opt} value={opt}>
                                                        {opt}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <Input
                                            type={field.type}
                                            value={formData[field.name] || ""}
                                            onChange={(e) => handleChange(field.name, e.target.value)}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Credentials Section */}
                        {catalogItem.credentialsSchema && catalogItem.credentialsSchema.length > 0 && (
                            <div className="rounded-lg border bg-muted/50 p-4">
                                <div className="mb-4 flex items-center justify-between">
                                    <h4 className="text-sm font-medium text-muted-foreground">Credentials</h4>
                                    {isCryptoNode && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-7 text-xs"
                                            onClick={generateWallet}
                                        >
                                            <RefreshCw className="mr-1 h-3 w-3" />
                                            Generate New
                                        </Button>
                                    )}
                                </div>

                                <div className="grid gap-4">
                                    {catalogItem.credentialsSchema.map((cred, idx) => (
                                        <div key={idx} className="grid gap-2">
                                            <Label className="text-xs">{cred.label}</Label>
                                            <Input
                                                type="password"
                                                value={credentials[cred.label] || ""}
                                                onChange={(e) => handleCredentialChange(cred.label, e.target.value)}
                                                placeholder="Enter secret key..."
                                                className="bg-background"
                                            />
                                        </div>
                                    ))}

                                    {/* Show generated public key immediately below private key input */}
                                    {generatedWallet && (
                                        <div className="mt-2 rounded-md border-2 border-emerald-500 bg-emerald-50 p-3 dark:bg-emerald-950/30">
                                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                                                <Wallet className="h-4 w-4" />
                                                Generated Public Address
                                            </div>
                                            <div className="text-xs font-medium text-muted-foreground mb-1">Copy this address to get tokens from faucet:</div>
                                            <div className="flex items-center gap-2">
                                                <code className="flex-1 rounded bg-background px-3 py-2 text-xs font-mono break-all">
                                                    {generatedWallet.address}
                                                </code>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="shrink-0"
                                                    onClick={() => copyToClipboard(generatedWallet.address)}
                                                >
                                                    {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <SheetFooter className="mt-6">
                    <Button
                        className="w-full"
                        onClick={() => {
                            console.log(`Executing node: ${formData.label}`, formData);
                            onClose();
                        }}
                    >
                        Execute Node
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet >
    );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import type { Execution } from '@/types';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, RefreshCw, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

export function ExecutionsPage() {
    const navigate = useNavigate();
    const [executions, setExecutions] = useState<Execution[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const loadExecutions = async () => {
        setLoading(true);
        try {
            const data = await api.getExecutions();
            setExecutions(data);
        } catch (error) {
            console.error('Failed to load executions:', error);
            toast.error('Failed to load executions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadExecutions();
        // Auto-refresh every 10 seconds
        const interval = setInterval(loadExecutions, 10000);
        return () => clearInterval(interval);
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'SUCCESS':
                return 'bg-green-500/15 text-green-700 dark:text-green-400 hover:bg-green-500/25 border-green-500/20';
            case 'FAILURE':
                return 'bg-red-500/15 text-red-700 dark:text-red-400 hover:bg-red-500/25 border-red-500/20';
            case 'RUNNING':
                return 'bg-blue-500/15 text-blue-700 dark:text-blue-400 hover:bg-blue-500/25 border-blue-500/20';
            default: // PENDING
                return 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-500/25 border-yellow-500/20';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'SUCCESS':
                return <CheckCircle2 className="mr-1 h-3 w-3" />;
            case 'FAILURE':
                return <AlertCircle className="mr-1 h-3 w-3" />;
            case 'RUNNING':
                return <RefreshCw className="mr-1 h-3 w-3 animate-spin" />;
            default:
                return <Clock className="mr-1 h-3 w-3" />;
        }
    };

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    };

    return (
        <div className="min-h-screen bg-background p-8">
            <div className="mx-auto max-w-6xl space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Executions</h1>
                            <p className="text-muted-foreground">
                                Monitor your workflow runs and status
                            </p>
                        </div>
                    </div>
                    <Button onClick={loadExecutions} variant="outline" disabled={loading}>
                        <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>

                {/* Table */}
                <div className="rounded-md border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Status</TableHead>
                                <TableHead>Workflow</TableHead>
                                <TableHead>Started</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {executions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                        No executions found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                executions.map((execution) => (
                                    <>
                                        <TableRow
                                            key={execution._id}
                                            className="cursor-pointer hover:bg-muted/50"
                                            onClick={() => toggleExpand(execution._id)}
                                        >
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={`border ${getStatusColor(execution.status)}`}
                                                >
                                                    {getStatusIcon(execution.status)}
                                                    {execution.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {execution.workflowId?.name || 'Untitled Workflow'}
                                            </TableCell>
                                            <TableCell>
                                                {formatDistanceToNow(new Date(execution.startTime), { addSuffix: true })}
                                            </TableCell>
                                            <TableCell>
                                                {execution.endTime
                                                    ? `${(new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime()) / 1000}s`
                                                    : '-'
                                                }
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm">
                                                    {expandedId === execution._id ? 'Hide Details' : 'View Details'}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                        {expandedId === execution._id && (
                                            <TableRow className="bg-muted/30 hover:bg-muted/30">
                                                <TableCell colSpan={5} className="p-4">
                                                    <div className="rounded-md border bg-background p-4">
                                                        <h4 className="mb-2 font-semibold">Execution Logs</h4>
                                                        <div className="space-y-2">
                                                            {execution.logs.map((log, idx) => (
                                                                <div key={idx} className="flex items-start gap-3 text-sm">
                                                                    <div className="mt-0.5">
                                                                        {getStatusIcon(log.status)}
                                                                    </div>
                                                                    <div className="grid gap-1">
                                                                        <div className="font-medium">
                                                                            Node: {log.nodeId}
                                                                        </div>
                                                                        {log.message && (
                                                                            <div className="text-muted-foreground">
                                                                                {log.message}
                                                                            </div>
                                                                        )}
                                                                        {log.output && (
                                                                            <pre className="mt-1 overflow-x-auto rounded bg-muted p-2 text-xs font-mono">
                                                                                {JSON.stringify(log.output, null, 2)}
                                                                            </pre>
                                                                        )}
                                                                    </div>
                                                                    <div className="ml-auto text-xs text-muted-foreground">
                                                                        {new Date(log.timestamp).toLocaleTimeString()}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                            {execution.logs.length === 0 && (
                                                                <div className="text-sm text-muted-foreground">
                                                                    No logs available
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}

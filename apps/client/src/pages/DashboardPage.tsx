import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Layout, Loader2, LogOut, Activity, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Workflow {
    _id: string;
    name: string;
    updatedAt?: string;
    nodes: any[];
    active?: boolean;
}

export default function DashboardPage() {
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        loadWorkflows();
    }, []);

    const loadWorkflows = async () => {
        try {
            const data = await api.getWorkflows();
            setWorkflows(data);
        } catch (error) {
            console.error('Failed to load workflows:', error);
            toast.error('Failed to load workflows');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateWorkflow = async () => {
        setCreating(true);
        try {
            const newWorkflow = await api.createWorkflow(`My Workflow ${workflows.length + 1}`);
            toast.success('Workflow created');
            navigate(`/workflow/${newWorkflow._id}`);
        } catch (error) {
            console.error('Failed to create workflow:', error);
            toast.error('Failed to create workflow');
        } finally {
            setCreating(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        toast.success('Logged out successfully');
        navigate('/auth');
    };

    if (loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <div className="text-center space-y-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                    <p className="text-muted-foreground">Loading workflows...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Dotted background pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

            {/* Gradient blur effects */}
            <div className="absolute left-0 top-0 -z-10 m-auto h-[400px] w-[400px] rounded-full bg-primary/20 opacity-20 blur-[120px]"></div>
            <div className="absolute right-0 bottom-0 -z-10 m-auto h-[300px] w-[300px] rounded-full bg-blue-500/20 opacity-20 blur-[100px]"></div>

            {/* Main content */}
            <div className="relative z-10 p-8">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Enhanced header with gradient */}
                    <div className="relative overflow-hidden rounded-2xl border-2 bg-gradient-to-br from-background via-background to-primary/5 p-8 shadow-2xl backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-3xl"></div>
                        <div className="absolute left-0 bottom-0 h-24 w-24 rounded-full bg-blue-500/10 blur-2xl"></div>

                        <div className="relative flex items-center justify-between">
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg">
                                        <Zap className="h-6 w-6 text-white" />
                                    </div>
                                    <div>
                                        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                                            My Workflows
                                        </h1>
                                        <p className="text-muted-foreground flex items-center gap-2">
                                            <Sparkles className="h-4 w-4" />
                                            Automate your world
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    onClick={() => navigate('/executions')}
                                    className="shadow-md hover:shadow-lg transition-all hover:scale-105"
                                >
                                    <Activity className="mr-2 h-4 w-4" />
                                    Executions
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={handleLogout}
                                    className="shadow-md hover:shadow-lg transition-all hover:scale-105"
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Logout
                                </Button>
                                <Button
                                    onClick={handleCreateWorkflow}
                                    disabled={creating}
                                    className="shadow-lg hover:shadow-xl transition-all hover:scale-105 bg-gradient-to-r from-primary to-primary/80"
                                >
                                    {creating ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Plus className="mr-2 h-4 w-4" />
                                    )}
                                    New Workflow
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Workflow grid with staggered animation */}
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {workflows.map((workflow, index) => (
                            <Card
                                key={workflow._id}
                                className="group cursor-pointer transition-all duration-300 hover:-translate-y-2 hover:border-primary/50 hover:shadow-2xl border-2 bg-gradient-to-br from-background to-background/50 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-8 duration-700"
                                style={{ animationDelay: `${index * 100}ms` }}
                                onClick={() => navigate(`/workflow/${workflow._id}`)}
                            >
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 shadow-lg transition-all group-hover:scale-110 group-hover:shadow-xl group-hover:from-primary/30 group-hover:to-primary/10">
                                            <Layout className="h-7 w-7 text-primary transition-transform group-hover:rotate-12" />
                                        </div>
                                        {workflow.active && (
                                            <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 animate-pulse">
                                                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                                                Active
                                            </div>
                                        )}
                                    </div>
                                    <CardTitle className="mt-4 text-xl group-hover:text-primary transition-colors">
                                        {workflow.name || 'Untitled Workflow'}
                                    </CardTitle>
                                    <CardDescription className="flex items-center gap-2">
                                        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
                                            <span className="text-xs font-semibold text-primary">
                                                {workflow.nodes?.length || 0}
                                            </span>
                                        </div>
                                        {workflow.nodes?.length === 1 ? 'node' : 'nodes'}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>Last updated</span>
                                        <span className="font-medium">
                                            {workflow.updatedAt
                                                ? new Date(workflow.updatedAt).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric'
                                                })
                                                : 'Just now'}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}

                        {/* Empty state */}
                        {workflows.length === 0 && (
                            <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-16 text-center animate-in fade-in zoom-in duration-700">
                                <div className="relative">
                                    <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl"></div>
                                    <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 shadow-xl mb-6">
                                        <Layout className="h-10 w-10 text-primary/70" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                                    No workflows yet
                                </h3>
                                <p className="text-muted-foreground mb-6 max-w-sm">
                                    Create your first automated workflow to start building powerful automation pipelines
                                </p>
                                <Button
                                    onClick={handleCreateWorkflow}
                                    disabled={creating}
                                    size="lg"
                                    className="shadow-lg hover:shadow-xl transition-all hover:scale-105 bg-gradient-to-r from-primary to-primary/80"
                                >
                                    {creating ? (
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    ) : (
                                        <Plus className="mr-2 h-5 w-5" />
                                    )}
                                    Create Your First Workflow
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

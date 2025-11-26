import { useState, useCallback, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams, useNavigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
  ReactFlowProvider,
} from 'reactflow';
import type {
  Connection,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Save, ArrowLeft, Loader2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { Toaster, toast } from 'sonner';

import TriggerNode from './components/nodes/TriggerNode';
import ActionNode from './components/nodes/ActionNode';
import { NodeSelectorSheet } from './components/sheets/NodeSelectorSheet';
import { NodeConfigSheet } from './components/sheets/NodeConfigSheet';
import type { NodeCatalogItem, WorkflowNode } from './types';

const nodeTypes = {
  TRIGGER: TriggerNode,
  ACTION: ActionNode,
};

function WorkflowCanvas() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [workflowName, setWorkflowName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [generatedWallets, setGeneratedWallets] = useState<{
    eth?: string;
    sol?: string;
  }>({});

  // Temp state for smart add
  const [pendingConnection, setPendingConnection] = useState<{
    sourceId: string;
    sourceHandle: string | null;
    position: { x: number; y: number };
  } | null>(null);

  const { screenToFlowPosition } = useReactFlow();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const connectingNodeId = useRef<{ nodeId: string; handleId: string | null } | null>(null);
  const connectionMade = useRef(false);

  // Load workflow data
  useEffect(() => {
    if (!id) return;

    const loadWorkflow = async () => {
      try {
        const workflow = await api.getWorkflow(id);
        setWorkflowName(workflow.name);
        setNodes(workflow.nodes || []);
        setEdges(workflow.edges || []);
        setIsActive(workflow.active || false);

        // If workflow is empty, open the node selector
        if (!workflow.nodes || workflow.nodes.length === 0) {
          setSelectorOpen(true);
          // Set a default position for the first node
          setPendingConnection({
            sourceId: 'root', // Virtual root
            sourceHandle: null,
            position: { x: 250, y: 250 },
          });
        }
      } catch (error) {
        console.error('Failed to load workflow:', error);
        toast.error('Failed to load workflow');
      } finally {
        setLoading(false);
      }
    };

    loadWorkflow();
  }, [id, setNodes, setEdges]);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    console.log('🔵 SAVING WORKFLOW:', {
      id,
      workflowName,
      nodesCount: nodes.length,
      edgesCount: edges.length,
      nodes,
      edges
    });
    try {
      const result = await api.saveWorkflow(id, workflowName, nodes, edges, isActive);
      console.log('✅ WORKFLOW SAVED:', result);
      toast.success('Workflow saved successfully');
    } catch (error) {
      console.error('❌ SAVE FAILED:', error);
      toast.error('Failed to save workflow');
    } finally {
      setSaving(false);
    }
  };

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge(params, eds));
      connectionMade.current = true; // Mark that a valid connection was made
      toast.success('Connected!');
    },
    [setEdges]
  );

  const onConnectStart = useCallback((_: any, { nodeId, handleId }: any) => {
    connectingNodeId.current = { nodeId, handleId };
    connectionMade.current = false; // Reset the flag
  }, []);

  const onConnectEnd = useCallback(
    (event: any) => {
      if (!connectingNodeId.current) return;

      // If no valid connection was made, open the node selector
      if (!connectionMade.current) {
        const { clientX, clientY } = 'changedTouches' in event ? event.changedTouches[0] : event;
        const position = screenToFlowPosition({
          x: clientX,
          y: clientY,
        });

        setPendingConnection({
          sourceId: connectingNodeId.current.nodeId,
          sourceHandle: connectingNodeId.current.handleId,
          position,
        });
        setSelectorOpen(true);
      }

      // Reset
      connectingNodeId.current = null;
      connectionMade.current = false;
    },
    [screenToFlowPosition]
  );

  const handleAddNode = (catalogItem: NodeCatalogItem) => {
    if (!pendingConnection) return;

    const newNode: WorkflowNode = {
      id: crypto.randomUUID(),
      type: catalogItem.type,
      position: pendingConnection.position,
      data: {
        label: catalogItem.title,
        type: catalogItem.type,
        metadataId: catalogItem.id,
        ...catalogItem.fields.reduce((acc, field) => ({ ...acc, [field.name]: '' }), {}),
      },
      credentials: {},
    };

    setNodes((nds) => nds.concat(newNode));

    // Only create edge if there is a valid source (not the virtual root)
    if (pendingConnection.sourceId !== 'root') {
      setEdges((eds) =>
        eds.concat({
          id: `e${pendingConnection.sourceId}-${newNode.id}`,
          source: pendingConnection.sourceId,
          target: newNode.id,
        })
      );
    }

    setSelectorOpen(false);
    setPendingConnection(null);
    toast.success(`Added ${catalogItem.title}`);
  };

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNode(node as WorkflowNode);
    setConfigOpen(true);
  };

  const handleUpdateNode = (nodeId: string, updates: { data?: any; credentials?: any }) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: updates.data ? { ...node.data, ...updates.data } : node.data,
            credentials: updates.credentials ? { ...(node as WorkflowNode).credentials, ...updates.credentials } : (node as WorkflowNode).credentials,
          };
        }
        return node;
      })
    );
    setSelectedNode((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        data: updates.data ? { ...prev.data, ...updates.data } : prev.data,
        credentials: updates.credentials ? { ...prev.credentials, ...updates.credentials } : prev.credentials,
      };
    });
  };

  const handleWalletGenerated = (type: 'eth' | 'sol', address: string) => {
    setGeneratedWallets((prev) => ({
      ...prev,
      [type]: address,
    }));
  };

  const copyAddress = (address: string, type: string) => {
    navigator.clipboard.writeText(address);
    toast.success(`${type} address copied!`);
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-background" ref={reactFlowWrapper}>
      {/* Header */}
      <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between border-b bg-background/80 px-4 py-2 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="cursor-pointer">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-lg font-semibold">{workflowName}</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-md border px-3 py-1.5">
            <Switch
              checked={isActive}
              onCheckedChange={setIsActive}
              className="data-[state=checked]:bg-emerald-500"
            />
            <Label className="cursor-pointer text-sm font-medium" onClick={() => setIsActive(!isActive)}>
              {isActive ? <span className="text-emerald-600">🟢 Active</span> : <span className="text-muted-foreground">⚪ Inactive</span>}
            </Label>
          </div>
          {generatedWallets.eth && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyAddress(generatedWallets.eth!, 'Ethereum')}
              className="cursor-pointer text-xs font-mono"
            >
              <Copy className="mr-1 h-3 w-3" />
              ETH: {generatedWallets.eth.slice(0, 6)}...{generatedWallets.eth.slice(-4)}
            </Button>
          )}
          {generatedWallets.sol && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyAddress(generatedWallets.sol!, 'Solana')}
              className="cursor-pointer text-xs font-mono"
            >
              <Copy className="mr-1 h-3 w-3" />
              SOL: {generatedWallets.sol.slice(0, 6)}...{generatedWallets.sol.slice(-4)}
            </Button>
          )}
          <Button onClick={handleSave} disabled={saving} className="cursor-pointer">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Workflow
          </Button>
        </div>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onConnectStart={onConnectStart}
        onConnectEnd={onConnectEnd}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        className="bg-background"
      >
        <Background color="#444" gap={16} />
        <Controls />
        <MiniMap />
      </ReactFlow>

      <NodeSelectorSheet
        isOpen={selectorOpen}
        onClose={() => setSelectorOpen(false)}
        onSelectNode={handleAddNode}
      />

      <NodeConfigSheet
        isOpen={configOpen}
        onClose={() => setConfigOpen(false)}
        node={selectedNode}
        onUpdateNode={handleUpdateNode}
        onWalletGenerated={handleWalletGenerated}
      />
    </div>
  );
}

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/auth" replace />;
  }
  return <>{children}</>;
};

import { ExecutionsPage } from '@/pages/ExecutionsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ReactFlowProvider>
        <Toaster richColors position="top-center" />
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/workflow/:id"
            element={
              <ProtectedRoute>
                <WorkflowCanvas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/executions"
            element={
              <ProtectedRoute>
                <ExecutionsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </ReactFlowProvider>
    </BrowserRouter>
  );
}

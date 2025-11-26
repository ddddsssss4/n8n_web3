import type { WorkflowNode } from '@/types';

const API_URL = 'http://localhost:3000';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
    };
};

export const api = {
    async getWorkflows() {
        const res = await fetch(`${API_URL}/workflows`, {
            headers: getHeaders(),
        });
        if (!res.ok) throw new Error('Failed to fetch workflows');
        return res.json();
    },

    async getWorkflow(id: string) {
        const res = await fetch(`${API_URL}/workflows/${id}`, {
            headers: getHeaders(),
        });
        if (!res.ok) throw new Error('Failed to fetch workflow');
        return res.json();
    },

    async createWorkflow(name: string) {
        const res = await fetch(`${API_URL}/workflows`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                name,
                nodes: [],
                edges: [],
            }),
        });
        if (!res.ok) throw new Error('Failed to create workflow');
        return res.json();
    },

    async saveWorkflow(id: string, name: string, nodes: WorkflowNode[], edges: any[], active: boolean) {
        const url = `${API_URL}/workflows/${id}`;
        const payload = { name, nodes, edges, active };

        console.log('🌐 API CALL:', {
            method: 'PUT',
            url,
            payload,
            headers: getHeaders()
        });

        const res = await fetch(url, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(payload),
        });

        console.log('📥 RESPONSE:', {
            status: res.status,
            statusText: res.statusText,
            ok: res.ok
        });

        if (!res.ok) {
            const errorBody = await res.text();
            console.error('❌ ERROR RESPONSE:', errorBody);
            throw new Error('Failed to save workflow');
        }

        const result = await res.json();
        console.log('✅ SUCCESS RESPONSE:', result);
        return result;
    },

    async getExecutions() {
        const res = await fetch(`${API_URL}/executions`, {
            headers: getHeaders(),
        });
        if (!res.ok) throw new Error('Failed to fetch executions');
        return res.json();
    },

    async getExecution(id: string) {
        const res = await fetch(`${API_URL}/executions/${id}`, {
            headers: getHeaders(),
        });
        if (!res.ok) throw new Error('Failed to fetch execution');
        return res.json();
    },
};

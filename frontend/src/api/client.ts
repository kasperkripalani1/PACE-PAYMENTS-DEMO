const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class ApiClient {
    private baseUrl: string;
    private accessToken: string | null = null;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
        this.accessToken = localStorage.getItem('access_token');
    }

    setAccessToken(token: string | null) {
        this.accessToken = token;
        if (token) {
            localStorage.setItem('access_token', token);
        } else {
            localStorage.removeItem('access_token');
        }
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (this.accessToken) {
            (headers as Record<string, string>)['Authorization'] = `Bearer ${this.accessToken}`;
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(error.error || `HTTP ${response.status}`);
        }

        return response.json();
    }

    // Health
    async healthCheck() {
        return this.request<{ status: string; version: string }>('/health');
    }

    // Auth
    async login(email: string, password: string) {
        return this.request<import('../types').AuthResponse>('/api/v1/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    }

    async register(email: string, password: string, name: string) {
        return this.request<import('../types').AuthResponse>('/api/v1/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, name }),
        });
    }

    // Debtors
    async listDebtors(page = 1, perPage = 20, search?: string) {
        const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
        if (search) params.set('search', search);
        return this.request<import('../types').Debtor[]>(`/api/v1/debtors?${params}`);
    }

    async getDebtor(id: string) {
        return this.request<import('../types').Debtor>(`/api/v1/debtors/${id}`);
    }

    async createDebtor(data: import('../types').CreateDebtorRequest) {
        return this.request<import('../types').Debtor>('/api/v1/debtors', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateDebtor(id: string, data: Partial<import('../types').CreateDebtorRequest>) {
        return this.request<import('../types').Debtor>(`/api/v1/debtors/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteDebtor(id: string) {
        return this.request<void>(`/api/v1/debtors/${id}`, { method: 'DELETE' });
    }

    // Debts
    async listDebts(debtorId?: string, status?: string) {
        const params = new URLSearchParams();
        if (debtorId) params.set('debtor_id', debtorId);
        if (status) params.set('status', status);
        return this.request<import('../types').Debt[]>(`/api/v1/debts?${params}`);
    }

    async getDebt(id: string) {
        return this.request<import('../types').Debt>(`/api/v1/debts/${id}`);
    }

    async createDebt(data: import('../types').CreateDebtRequest) {
        return this.request<import('../types').Debt>('/api/v1/debts', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // Payment Plans
    async listPaymentPlans(debtorId?: string, debtId?: string) {
        const params = new URLSearchParams();
        if (debtorId) params.set('debtor_id', debtorId);
        if (debtId) params.set('debt_id', debtId);
        return this.request<import('../types').PaymentPlan[]>(`/api/v1/payment-plans?${params}`);
    }

    async getPaymentPlan(id: string) {
        return this.request<import('../types').PaymentPlan>(`/api/v1/payment-plans/${id}`);
    }

    async createPaymentPlan(data: {
        debt_id: string;
        installments: number;
        frequency: string;
        start_date: string;
        notes?: string;
    }) {
        return this.request<import('../types').PaymentPlan>('/api/v1/payment-plans', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // AI
    async analyzeDebtor(debtorId: string) {
        return this.request<import('../types').DebtorAnalysis>(`/api/v1/ai/analyze/${debtorId}`, {
            method: 'POST',
        });
    }

    async generateOutreach(debtorId: string, request: import('../types').GenerateOutreachRequest) {
        return this.request<import('../types').GeneratedMessage>(`/api/v1/ai/generate-outreach/${debtorId}`, {
            method: 'POST',
            body: JSON.stringify(request),
        });
    }

    async sendAIMessage(debtorId: string, message: import('../types').GeneratedMessage, scheduleFor?: string) {
        return this.request<{ communication_id: string; status: string }>(`/api/v1/ai/send-message/${debtorId}`, {
            method: 'POST',
            body: JSON.stringify({ message, schedule_for: scheduleFor }),
        });
    }

    // Communications
    async listCommunications(channel?: string) {
        const params = new URLSearchParams();
        if (channel) params.set('channel', channel);
        return this.request<import('../types').Communication[]>(`/api/v1/communications?${params}`);
    }

    async getDebtorCommunications(debtorId: string) {
        return this.request<import('../types').Communication[]>(`/api/v1/communications/${debtorId}`);
    }

    // Clients
    async listClients(page = 1, perPage = 20, search?: string) {
        const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
        if (search) params.set('search', search);
        return this.request<import('../types').ClientWithStats[]>(`/api/v1/clients?${params}`);
    }

    async getClient(id: string) {
        return this.request<import('../types').ClientWithStats>(`/api/v1/clients/${id}`);
    }

    async createClient(data: import('../types').CreateClientRequest) {
        return this.request<import('../types').Client>('/api/v1/clients', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateClient(id: string, data: Partial<import('../types').CreateClientRequest>) {
        return this.request<import('../types').Client>(`/api/v1/clients/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    // Dunning
    async listDunningRuns() {
        return this.request<import('../types').DunningRun[]>('/api/v1/dunning/runs');
    }

    async startDunningRun(data: import('../types').StartDunningRunRequest) {
        return this.request<import('../types').DunningRun>('/api/v1/dunning/runs', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async pauseDunning(debtId: string, reason: string, until?: string) {
        return this.request<void>(`/api/v1/dunning/${debtId}/pause`, {
            method: 'POST',
            body: JSON.stringify({ reason, until }),
        });
    }

    async resumeDunning(debtId: string) {
        return this.request<void>(`/api/v1/dunning/${debtId}/resume`, {
            method: 'POST',
        });
    }

    async sendDunningNow(debtId: string) {
        return this.request<void>(`/api/v1/dunning/${debtId}/send-now`, {
            method: 'POST',
        });
    }

    // Negotiations
    async listNegotiations() {
        return this.request<any[]>('/api/v1/negotiations');
    }

    async getNegotiation(id: string) {
        return this.request<any>(`/api/v1/negotiations/${id}`);
    }

    async sendNegotiationReply(id: string, message: string) {
        return this.request<any>(`/api/v1/negotiations/${id}/reply`, {
            method: 'POST',
            body: JSON.stringify({ message }),
        });
    }

    async getSuggestedDraft(id: string) {
        return this.request<string>(`/api/v1/negotiations/${id}/suggested-draft`);
    }

    // Allocations
    async listUnallocatedPayments() {
        return this.request<any[]>('/api/v1/allocations/pending');
    }

    async allocatePayment(id: string, caseId: string, amount: number) {
        return this.request<any>(`/api/v1/allocations/${id}`, {
            method: 'POST',
            body: JSON.stringify({ case_id: caseId, amount }),
        });
    }

    async autoAllocatePayments() {
        return this.request<any>('/api/v1/allocations/auto', {
            method: 'POST',
        });
    }
}

export const api = new ApiClient(API_BASE_URL);

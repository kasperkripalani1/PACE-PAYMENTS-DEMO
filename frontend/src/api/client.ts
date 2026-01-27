import { storage } from '../lib/storage';

// Validate API_BASE_URL is set in production
const API_BASE_URL = import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3000' : '');

if (!API_BASE_URL && import.meta.env.PROD) {
  throw new Error('VITE_API_URL must be set in production environment');
}

// Error types for better error handling
export class ApiError extends Error {
  public statusCode?: number;
  public errorCode?: string;
  public details?: unknown;

  constructor(
    message: string,
    statusCode?: number,
    errorCode?: string,
    details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
  }
}

export class NetworkError extends Error {
  public originalError?: unknown;

  constructor(message: string, originalError?: unknown) {
    super(message);
    this.name = 'NetworkError';
    this.originalError = originalError;
  }
}

export class TimeoutError extends Error {
  constructor(message: string = 'Request timeout') {
    super(message);
    this.name = 'TimeoutError';
  }
}

// CSRF token management
let csrfToken: string | null = null;

export const setCSRFToken = (token: string) => {
  csrfToken = token;
};

export const getCSRFToken = (): string | null => {
  return csrfToken;
};

class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.accessToken = storage.getItem('access_token');
    this.refreshToken = storage.getItem('refresh_token');
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
    if (token) {
      storage.setItem('access_token', token);
    } else {
      storage.removeItem('access_token');
    }
  }

  setRefreshToken(token: string | null) {
    this.refreshToken = token;
    if (token) {
      storage.setItem('refresh_token', token);
    } else {
      storage.removeItem('refresh_token');
    }
  }

  private async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new ApiError('No refresh token available', 401, 'NO_REFRESH_TOKEN');
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: this.refreshToken }),
      });

      if (!response.ok) {
        throw new ApiError('Failed to refresh token', response.status);
      }

      const data = await response.json();
      this.setAccessToken(data.access_token);
      if (data.refresh_token) {
        this.setRefreshToken(data.refresh_token);
      }

      return data.access_token;
    } catch (error) {
      this.setAccessToken(null);
      this.setRefreshToken(null);
      throw error;
    }
  }

  private onAccessTokenRefreshed(token: string) {
    this.refreshSubscribers.forEach((callback) => callback(token));
    this.refreshSubscribers = [];
  }

  private addRefreshSubscriber(callback: (token: string) => void) {
    this.refreshSubscribers.push(callback);
  }

  private async fetchWithTimeout(
    url: string,
    options: RequestInit = {},
    timeout = 30000
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TimeoutError(`Request timeout after ${timeout}ms`);
      }
      throw new NetworkError('Network request failed', error);
    }
  }

  private async retryRequest<T>(
    fn: () => Promise<T>,
    retries = 2,
    delay = 1000
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (retries === 0) {
        throw error;
      }

      // Only retry on network errors or 5xx errors, not 4xx
      const shouldRetry =
        error instanceof NetworkError ||
        error instanceof TimeoutError ||
        (error instanceof ApiError &&
         error.statusCode &&
         error.statusCode >= 500);

      if (!shouldRetry) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
      return this.retryRequest(fn, retries - 1, delay * 2);
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retry = true
  ): Promise<T> {
    const makeRequest = async (): Promise<T> => {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (this.accessToken) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${this.accessToken}`;
      }

      // Add CSRF token for state-changing operations
      if (csrfToken && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method || '')) {
        (headers as Record<string, string>)['X-CSRF-Token'] = csrfToken;
      }

      let response: Response;
      try {
        response = await this.fetchWithTimeout(`${this.baseUrl}${endpoint}`, {
          ...options,
          headers,
        });
      } catch (error) {
        if (error instanceof TimeoutError || error instanceof NetworkError) {
          throw error;
        }
        throw new NetworkError('Failed to fetch', error);
      }

      // Handle 401 with token refresh
      if (response.status === 401 && this.refreshToken && !this.isRefreshing) {
        if (endpoint.includes('/auth/refresh')) {
          // Don't retry refresh endpoint
          throw new ApiError('Authentication failed', 401, 'AUTH_FAILED');
        }

        if (!this.isRefreshing) {
          this.isRefreshing = true;
          try {
            const newToken = await this.refreshAccessToken();
            this.isRefreshing = false;
            this.onAccessTokenRefreshed(newToken);
            // Retry the original request with new token
            return this.request<T>(endpoint, options, false);
          } catch {
            this.isRefreshing = false;
            throw new ApiError('Session expired', 401, 'SESSION_EXPIRED');
          }
        } else {
          // Wait for token refresh to complete
          return new Promise((resolve, reject) => {
            this.addRefreshSubscriber((token: string) => {
              // Update auth header and retry
              const newHeaders = { ...headers };
              (newHeaders as Record<string, string>)['Authorization'] = `Bearer ${token}`;
              this.request<T>(endpoint, { ...options, headers: newHeaders }, false)
                .then(resolve)
                .catch(reject);
            });
          });
        }
      }

      if (!response.ok) {
        let errorData: any;
        try {
          errorData = await response.json();
        } catch {
          errorData = { error: 'Unknown error' };
        }

        const errorMessage = errorData.error || errorData.message || `HTTP ${response.status}`;
        throw new ApiError(
          errorMessage,
          response.status,
          errorData.code,
          errorData.details
        );
      }

      // Handle 204 No Content
      if (response.status === 204) {
        return undefined as T;
      }

      try {
        return await response.json();
      } catch {
        throw new ApiError('Invalid JSON response', response.status);
      }
    };

    if (retry) {
      return this.retryRequest(makeRequest);
    }
    return makeRequest();
  }

  // Health
  async healthCheck() {
    return this.request<{ status: string; version: string }>('/health');
  }

  // Auth
  async login(email: string, password: string) {
    const response = await this.request<import('../types').AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.access_token) {
      this.setAccessToken(response.access_token);
    }
    if (response.refresh_token) {
      this.setRefreshToken(response.refresh_token);
    }

    return response;
  }

  async register(email: string, password: string, name: string) {
    return this.request<import('../types').AuthResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  async logout() {
    try {
      await this.request<void>('/api/v1/auth/logout', {
        method: 'POST',
      });
    } finally {
      this.setAccessToken(null);
      this.setRefreshToken(null);
      storage.clear();
    }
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

  async updateDebt(id: string, data: Partial<import('../types').CreateDebtRequest> & { status?: string; current_amount?: number }) {
    return this.request<import('../types').Debt>(`/api/v1/debts/${id}`, {
      method: 'PUT',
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

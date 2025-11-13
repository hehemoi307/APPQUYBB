// API Configuration
import { Platform } from 'react-native';

// For Android emulator use 10.0.2.2, for iOS simulator use localhost
const HOST = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
const API_BASE_URL = __DEV__ ? `${HOST}/api/v1` : 'https://your-production-api.com/api/v1';

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
};

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: {
    message: string;
    code?: string;
  };
}

// Request Types
export interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  requireAuth?: boolean;
}

class ApiService {
  private baseURL: string;
  private defaultTimeout: number;
  private authToken: string | null = null;

  constructor(baseURL: string = API_CONFIG.BASE_URL, timeout: number = API_CONFIG.TIMEOUT) {
    this.baseURL = baseURL;
    this.defaultTimeout = timeout;
  }

  // Set authentication token
  setAuthToken(token: string | null): void {
    this.authToken = token;
  }

  // Get authentication token
  getAuthToken(): string | null {
    return this.authToken;
  }

  // Generic request method
  private async request<T>(endpoint: string, config: RequestConfig = {}): Promise<ApiResponse<T>> {
    const {
      method = 'GET',
      headers = {},
      body,
      timeout = this.defaultTimeout,
      requireAuth = true,
    } = config;

    const url = `${this.baseURL}${endpoint}`;

    // Prepare headers
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    // Add authorization header if required and available
    if (requireAuth && this.authToken) {
      requestHeaders.Authorization = `Bearer ${this.authToken}`;
    }

    // Prepare request config
    const requestConfig: RequestInit = {
      method,
      headers: requestHeaders,
    };

    // Add body for non-GET requests
    if (body && method !== 'GET') {
      if (body instanceof FormData) {
        // For file uploads, don't set Content-Type (let browser set it with boundary)
        delete requestHeaders['Content-Type'];
        requestConfig.body = body;
      } else {
        requestConfig.body = JSON.stringify(body);
      }
    }

    try {
      // Create timeout promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), timeout);
      });

      // Make the request with timeout
      const response = await Promise.race([fetch(url, requestConfig), timeoutPromise]);

      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`,
        );
      }

      // Parse JSON response
      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error(`API Request failed [${method} ${url}]:`, error);

      return {
        success: false,
        error: {
          message: error.message || 'Network request failed',
          code: error.code || 'NETWORK_ERROR',
        },
      };
    }
  }

  // GET request
  async get<T>(
    endpoint: string,
    config?: Omit<RequestConfig, 'method' | 'body'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  // POST request
  async post<T>(
    endpoint: string,
    body?: any,
    config?: Omit<RequestConfig, 'method' | 'body'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'POST', body });
  }

  // PUT request
  async put<T>(
    endpoint: string,
    body?: any,
    config?: Omit<RequestConfig, 'method' | 'body'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'PUT', body });
  }

  // DELETE request
  async delete<T>(
    endpoint: string,
    config?: Omit<RequestConfig, 'method' | 'body'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'DELETE' });
  }

  // PATCH request
  async patch<T>(
    endpoint: string,
    body?: any,
    config?: Omit<RequestConfig, 'method' | 'body'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'PATCH', body });
  }

  // Upload file
  async uploadFile<T>(
    endpoint: string,
    file: File | Blob,
    additionalData?: Record<string, any>,
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    // Add additional form data if provided
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, typeof value === 'string' ? value : JSON.stringify(value));
      });
    }

    return this.request<T>(endpoint, {
      method: 'POST',
      body: formData,
      requireAuth: true,
    });
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string; uptime: number }>> {
    return this.get('/health', { requireAuth: false });
  }
}

// Create singleton instance
export const apiService = new ApiService();

// Helper function to handle API responses
export const handleApiResponse = <T>(response: ApiResponse<T>): T => {
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'API request failed');
  }
  return response.data;
};

// Helper function for retry logic
export const withRetry = async <T>(
  apiCall: () => Promise<ApiResponse<T>>,
  maxAttempts: number = API_CONFIG.RETRY_ATTEMPTS,
): Promise<ApiResponse<T>> => {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await apiCall();
      if (result.success) {
        return result;
      }
      lastError = new Error(result.error?.message || 'API call failed');
    } catch (error) {
      lastError = error as Error;
    }

    // Wait before retry (exponential backoff)
    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }

  return {
    success: false,
    error: {
      message: lastError?.message || 'All retry attempts failed',
      code: 'RETRY_EXHAUSTED',
    },
  };
};

import AsyncStorage from '@react-native-async-storage/async-storage';

export default apiService;

// --- Todo-specific helpers (safe: try API first, fallback to local storage) ---
export type TodoItem = {
  id?: number | string;
  title: string;
  completed?: boolean;
  createdAt?: string;
};

const LOCAL_TODOS_KEY = 'LOCAL_TODOS_V1';

async function fallbackLoadLocalTodos(): Promise<TodoItem[]> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_TODOS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TodoItem[];
  } catch (err) {
    console.warn('Failed to load local todos fallback', err);
    return [];
  }
}

async function fallbackSaveLocalTodos(todos: TodoItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCAL_TODOS_KEY, JSON.stringify(todos));
  } catch (err) {
    console.warn('Failed to save local todos fallback', err);
  }
}

// Public CRUD functions for the Todo app UI. These try the API, and if the API
// call fails, they fall back to local AsyncStorage so the UI remains functional.
export async function getTodos(): Promise<TodoItem[]> {
  try {
    const res = await withRetry(() =>
      apiService.get<{ items: TodoItem[] }>('/todos', { requireAuth: false }),
    );
    if (res.success && res.data) {
      // If server returns shape { items: [...] } or direct array
      const items = (res.data as any).items ?? (res.data as any);
      // Save to local cache for offline
      if (Array.isArray(items)) await fallbackSaveLocalTodos(items as TodoItem[]);
      return items as TodoItem[];
    }
    throw new Error(res.error?.message || 'Failed to fetch todos');
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('getTodos: API failed, using local fallback', msg);
    return fallbackLoadLocalTodos();
  }
}

export async function createTodo(todo: TodoItem): Promise<TodoItem> {
  try {
    const res = await withRetry(() =>
      apiService.post<TodoItem>('/todos', todo, { requireAuth: false }),
    );
    if (res.success && res.data) {
      // update local cache
      const current = await fallbackLoadLocalTodos();
      const merged = [res.data as TodoItem, ...current];
      await fallbackSaveLocalTodos(merged);
      return res.data as TodoItem;
    }
    throw new Error(res.error?.message || 'Failed to create todo');
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('createTodo: API failed, saving locally', msg);
    // fallback: save locally with temporary id
    const current = await fallbackLoadLocalTodos();
    const temp: TodoItem = {
      ...todo,
      id: `local-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const merged = [temp, ...current];
    await fallbackSaveLocalTodos(merged);
    return temp;
  }
}

export async function updateTodo(
  id: number | string,
  updates: Partial<TodoItem>,
): Promise<TodoItem | null> {
  try {
    const res = await withRetry(() =>
      apiService.put<TodoItem>(`/todos/${id}`, updates, { requireAuth: false }),
    );
    if (res.success && res.data) {
      // update local cache
      const current = await fallbackLoadLocalTodos();
      const updated = current.map((t) => (t.id == id ? { ...t, ...(res.data as TodoItem) } : t));
      await fallbackSaveLocalTodos(updated);
      return res.data as TodoItem;
    }
    throw new Error(res.error?.message || 'Failed to update todo');
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('updateTodo: API failed, updating local cache', msg);
    const current = await fallbackLoadLocalTodos();
    const updated = current.map((t) => (t.id == id ? { ...t, ...updates } : t));
    await fallbackSaveLocalTodos(updated);
    return updated.find((t) => t.id == id) || null;
  }
}

export async function deleteTodo(id: number | string): Promise<boolean> {
  try {
    const res = await withRetry(() => apiService.delete(`/todos/${id}`, { requireAuth: false }));
    if (res.success) {
      const current = await fallbackLoadLocalTodos();
      const updated = current.filter((t) => t.id != id);
      await fallbackSaveLocalTodos(updated);
      return true;
    }
    throw new Error(res.error?.message || 'Failed to delete todo');
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('deleteTodo: API failed, updating local cache', msg);
    const current = await fallbackLoadLocalTodos();
    const updated = current.filter((t) => t.id != id);
    await fallbackSaveLocalTodos(updated);
    return true;
  }
}

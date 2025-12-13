/**
 * API Client for SPAN AI Wrapper
 */

import type { Schema, GeneratedFile as StoreGeneratedFile } from '@/store/generator-store';

const API_BASE_URL = process.env.NEXT_PUBLIC_AI_WRAPPER_URL || 'http://localhost:4000';

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

interface ChatRequest {
    message: string;
    conversationHistory?: Array<{ role: string; content: string }>;
    context?: Record<string, unknown>;
}

interface ChatResponse {
    message: string;
    role: string;
    timestamp: string;
    tokens?: number;
}

interface GenerateSchemaRequest {
    requirement: string;
    componentType?: string;
}

interface GenerateSchemaResponse {
    schema: Schema;
    requirement: string;
    componentType: string;
    timestamp: string;
}

interface GenerateCodeRequest {
    schema: Schema;
    framework?: 'next' | 'angular' | 'vue' | 'rn';
    options?: {
        generateTests?: boolean;
        generateZod?: boolean;
        typescript?: boolean;
    };
}

interface GeneratedFile {
    filename: string;
    content: string;
    type: string;
}

interface GenerateCodeResponse {
    files: StoreGeneratedFile[];
    framework: string;
    schema: Schema;
    timestamp: string;
}

interface IterateRequest {
    code: string;
    errors: Array<string | Record<string, unknown>>;
    errorType?: 'eslint' | 'jest' | 'typescript';
    context?: Record<string, unknown>;
}

interface IterateResponse {
    originalCode: string;
    fixedCode: string;
    changes: Array<{ line: number; original: string; fixed: string }>;
    errorType: string;
    errorsFixed: number;
    timestamp: string;
}

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    error: data.error || 'Request failed',
                    message: data.message,
                };
            }

            return data;
        } catch (error) {
            console.error('API request error:', error);
            return {
                success: false,
                error: 'Network error',
                message: error instanceof Error ? error.message : 'Failed to connect to server',
            };
        }
    }

    async chat(request: ChatRequest): Promise<ApiResponse<ChatResponse>> {
        return this.request<ChatResponse>('/api/chat', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    }

    async chatWithImages(
        message: string,
        images: File[],
        conversationHistory?: Array<{ role: string; content: string }>
    ): Promise<ApiResponse<ChatResponse>> {
        const formData = new FormData();
        formData.append('message', message);

        if (conversationHistory && conversationHistory.length > 0) {
            formData.append('conversationHistory', JSON.stringify(conversationHistory));
        }

        // Append each image file
        images.forEach((image, index) => {
            formData.append(`images`, image);
        });

        try {
            const response = await fetch(`${this.baseUrl}/api/chat`, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    error: data.error || 'Request failed',
                    message: data.message,
                };
            }

            return data;
        } catch (error) {
            console.error('Chat with images API request error:', error);
            return {
                success: false,
                error: 'Network error',
                message: error instanceof Error ? error.message : 'Failed to send message with images',
            };
        }
    }

    async generateSchema(request: GenerateSchemaRequest): Promise<ApiResponse<GenerateSchemaResponse>> {
        return this.request<GenerateSchemaResponse>('/api/generate-schema', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    }

    async generateCode(request: GenerateCodeRequest): Promise<ApiResponse<GenerateCodeResponse>> {
        return this.request<GenerateCodeResponse>('/api/generate-code', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    }

    async iterate(request: IterateRequest): Promise<ApiResponse<IterateResponse>> {
        return this.request<IterateResponse>('/api/iterate', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    }

    async analyzeFigma(file: File, componentType?: string): Promise<ApiResponse<GenerateSchemaResponse>> {
        const formData = new FormData();
        formData.append('image', file);
        if (componentType) {
            formData.append('componentType', componentType);
        }

        try {
            const response = await fetch(`${this.baseUrl}/api/figma`, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    error: data.error || 'Request failed',
                    message: data.message,
                };
            }

            return data;
        } catch (error) {
            console.error('Figma API request error:', error);
            return {
                success: false,
                error: 'Network error',
                message: error instanceof Error ? error.message : 'Failed to analyze image',
            };
        }
    }

    async healthCheck(): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}/health`);
            return response.ok;
        } catch {
            return false;
        }
    }
}

export const apiClient = new ApiClient();
export default apiClient;

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiService {
  private token: string | null = localStorage.getItem('auth_token');

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    const userApiKey = localStorage.getItem('user_api_key');
    if (userApiKey) {
      headers['X-User-API-Key'] = userApiKey;
    }
    const userApiModel = localStorage.getItem('user_api_model');
    if (userApiModel) {
      headers['X-User-API-Model'] = userApiModel;
    }
    return headers;
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        this.token = null;
        if (window.location.pathname !== '/' && window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      const error = await response.json().catch(() => ({ detail: 'Network error' }));
      throw new Error(error.detail || 'Request failed');
    }
    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        this.token = null;
        if (window.location.pathname !== '/' && window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      const error = await response.json().catch(() => ({ detail: 'Network error' }));
      throw new Error(error.detail || 'Request failed');
    }
    return response.json();
  }

  async uploadFile<T>(endpoint: string, file: File, additionalData?: Record<string, string>): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }
    const headers: HeadersInit = {};
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        this.token = null;
        if (window.location.pathname !== '/' && window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(error.detail || 'Upload failed');
    }
    return response.json();
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }
}

export const api = new ApiService();

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<{ access_token: string; user: { id: string; name: string; email: string } }>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<{ access_token: string; user: { id: string; name: string; email: string } }>('/auth/login', data),

  getMe: () =>
    api.get<{ id: string; name: string; email: string }>('/auth/me'),
};

// Interview API
export const interviewApi = {
  start: (data: { role: string; experience: string; type: string; difficulty: string; total_questions?: number; resume_id?: number; job_description?: string }) =>
    api.post<{
      id: number;
      user_id: number;
      role: string;
      experience: string;
      type: string;
      difficulty: string;
      total_questions: number;
      status: string;
      created_at: string;
    }>('/interview/start', { total_questions: 5, ...data }),

  getQuestion: (interview_id: number, question_index: number) =>
    api.post<{
      question: string;
      question_index: number;
      total_questions: number;
      category?: string;
      hint?: string;
      is_last: boolean;
    }>('/interview/question', { interview_id, question_index }),

  submitAnswer: (data: { interview_id: number; question_index: number; question: string; answer_text: string; audio_url?: string }) =>
    api.post<{
      id: number;
      interview_id: number;
      question_index: number;
      question: string;
      answer_text: string;
      technical_score: number;
      relevance_score: number;
      communication_score: number;
      confidence_score: number;
      feedback: string;
    }>('/interview/answer', data),

  complete: (interview_id: number) =>
    api.post<{
      id: number;
      interview_id: number;
      overall_score: number;
      technical_score: number;
      communication_score: number;
      confidence_score: number;
      strengths: string[];
      weaknesses: string[];
      ai_feedback: string;
      recommendations: string[];
    }>(`/interview/${interview_id}/complete`),

  list: () =>
    api.get<any[]>('/interview/'),
};

// Resume API
export const resumeApi = {
  upload: (file: File) => api.uploadFile<any>('/resume/upload', file),
};

// Analysis API
export const analysisApi = {
  analyzeConfidence: (data: { interview_id: string; audio_features: Record<string, number> }) =>
    api.post<{
      confidence_score: number;
      speaking_speed: number;
      pause_count: number;
      filler_words: number;
      voice_stability: number;
    }>('/analyze/confidence', data),

  analyzeAnswer: (data: { question: string; answer: string; role: string }) =>
    api.post<{
      technical_score: number;
      relevance_score: number;
      communication_score: number;
      keywords_detected: string[];
      missing_keywords: string[];
      feedback: string;
    }>('/analyze/answer', data),
};

// Reports API
export const reportsApi = {
  getReport: (id: string) =>
    api.get<{
      id: string;
      overall_score: number;
      technical_score: number;
      communication_score: number;
      confidence_score: number;
      strengths: string[];
      weaknesses: string[];
      ai_feedback: string;
      recommendations: string[];
    }>(`/report/${id}`),
};

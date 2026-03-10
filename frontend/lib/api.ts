// 客户端（浏览器）用相对路径走 Nginx 代理 /api → 4000
// 服务端 SSR 用内部直连地址（避免绕路 Nginx）
const API_BASE = typeof window === 'undefined'
    ? (process.env.INTERNAL_API_URL || 'http://127.0.0.1:4000/api')
    : '/api';

interface FetchOptions extends RequestInit {
    token?: string;
}

class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

async function apiFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const { token, ...fetchOptions } = options;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(fetchOptions.headers as Record<string, string>),
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...fetchOptions,
        headers,
        cache: 'no-store',
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({ error: 'Request failed' }));
        throw new ApiError(error.error || 'Request failed', res.status);
    }

    return res.json();
}

// ─── Public API ──────────────────────────────────────

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface AdminAccount {
    id: number;
    username: string;
    email: string | null;
    role: string;
    createdAt: string;
    updatedAt?: string;
}

export interface Solution {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    contentHtml: string | null;
    outline: { id: string; title: string; level: number }[] | null;
    metaTitle: string | null;
    metaDescription: string | null;
    targetAudience: string | null;
    faqJson: string | null | any; // Could be parsed JSON or raw string depending on backend
    coverImage: string | null;
    status: string;
    publishedAt: string | null;
    hits: number;
    channelId: number | null;
    channel: { name: string; slug: string } | null;
    tags?: Tag[];
    sidebarCases?: CasePreview[];
    sidebarNews?: NewsPreview[];
    sidebarProducts?: ProductPreview[];
    relatedSolutions?: { id: number; slug: string; title: string; coverImage: string | null; channel: { name: string; slug: string } | null }[];
    images?: ContentImage[];
}

export interface Case {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    contentHtml: string | null;
    outline: { id: string; title: string; level: number }[] | null;
    metaTitle: string | null;
    metaDescription: string | null;
    coverImage: string | null;
    status: string;
    publishedAt: string | null;
    hits: number;
    targetSolutionId: number;
    targetSolution: { id: number; title: string; slug: string; summary?: string; coverImage?: string } | null;
    tags?: Tag[];
    images?: ContentImage[];
}

export interface News {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    contentHtml: string | null;
    outline: { id: string; title: string; level: number }[] | null;
    docxUrl: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
    coverImage: string | null;
    status: string;
    publishedAt: string | null;
    hits: number;
    relatedSolutionId: number;
    relatedSolution: { id: number; title: string; slug: string; summary?: string; coverImage?: string } | null;
    images?: ContentImage[];
}

export interface Channel {
    id: number;
    name: string;
    slug: string;
    coverImage: string | null;
    description: string | null;
    sortOrder: number;
    _count?: { solutions: number };
    solutions?: { id: number; title: string; slug: string; summary: string; coverImage: string }[];
}

export interface Tag {
    id: number;
    groupType: string;
    label: string;
    sortOrder: number;
}

export interface TagsResponse {
    tags: Tag[];
    grouped: Record<string, Tag[]>;
}

export interface CasePreview {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    coverImage: string | null;
}

// Phase 55: Product entity
export interface Product {
    id: number;
    name: string;
    model: string;
    slug: string;
    summary: string | null;
    description: string | null;
    coverImage: string | null;
    status: string;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface ProductPreview {
    id: number;
    name: string;
    model: string;
    slug: string;
    summary: string | null;
    coverImage: string | null;
}

export interface NewsPreview {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    coverImage: string | null;
    publishedAt: string | null;
}

export interface ContentImage {
    id: number;
    filename: string;
    altText: string | null;
    sortOrder: number;
}

export interface RedirectMap {
    oldPath: string;
    newPath: string;
    statusCode: number;
    createdAt: string;
}

export interface DashboardData {
    stats: {
        solutions: { total: number; published: number; draft: number };
        cases: { total: number; published: number; draft: number };
        news: { total: number; published: number; draft: number };
        channels: number;
    };
    recent: {
        solutions: { id: number; title: string; status: string; createdAt: string }[];
        cases: { id: number; title: string; status: string; createdAt: string }[];
        news: { id: number; title: string; status: string; createdAt: string }[];
    };
}

export interface SeoPage {
    type: string;
    id: number;
    title: string;
    path: string;
}

export interface SeoCheckItem {
    id: string;
    name: string;
    maxScore: number;
    score: number;
    status: 'pass' | 'warn' | 'fail';
    message: string;
    detail?: string;
    suggestion?: string;
    fixAction?: string;
}

export interface SeoResult {
    url: string;
    score: number;
    maxScore: number;
    checks: SeoCheckItem[];
    checkedAt: string;
}

export interface SeoPageList {
    pages: SeoPage[];
    siteBaseUrl: string;
}

export interface SystemSeoAsset {
    id: number;
    name: string;
    type: string;
    content: any;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// ─── Public Endpoints ────────────────────────────────

export const publicApi = {
    // Solutions
    getSolutions: (params?: { q?: string; tags?: string; channel?: string; page?: number; limit?: number }) => {
        const searchParams = new URLSearchParams();
        if (params?.q) searchParams.set('q', params.q);
        if (params?.tags) searchParams.set('tags', params.tags);
        if (params?.channel) searchParams.set('channel', params.channel);
        if (params?.page) searchParams.set('page', String(params.page));
        if (params?.limit) searchParams.set('limit', String(params.limit));
        const qs = searchParams.toString();
        return apiFetch<PaginatedResponse<Solution>>(`/solutions${qs ? `?${qs}` : ''}`);
    },

    getSolution: (slug: string) =>
        apiFetch<Solution>(`/solutions/${slug}`),

    // Cases
    getCases: (params?: { q?: string; tags?: string; channel?: string; page?: number; limit?: number }) => {
        const searchParams = new URLSearchParams();
        if (params?.q) searchParams.set('q', params.q);
        if (params?.tags) searchParams.set('tags', params.tags);
        if (params?.channel) searchParams.set('channel', params.channel);
        if (params?.page) searchParams.set('page', String(params.page));
        if (params?.limit) searchParams.set('limit', String(params.limit));
        const qs = searchParams.toString();
        return apiFetch<PaginatedResponse<Case>>(`/cases${qs ? `?${qs}` : ''}`);
    },

    getCase: (slug: string) =>
        apiFetch<Case>(`/cases/${slug}`),

    // News
    getNews: (params?: { q?: string; page?: number; limit?: number; channel?: string; sort?: string }) => {
        const searchParams = new URLSearchParams();
        if (params?.q) searchParams.set('q', params.q);
        if (params?.page) searchParams.set('page', String(params.page));
        if (params?.limit) searchParams.set('limit', String(params.limit));
        if (params?.channel) searchParams.set('channel', params.channel);
        if (params?.sort) searchParams.set('sort', params.sort);
        const qs = searchParams.toString();
        return apiFetch<PaginatedResponse<News>>(`/news${qs ? `?${qs}` : ''}`);
    },

    getNewsItem: (slug: string) =>
        apiFetch<News>(`/news/${slug}`),

    // News Channels
    getNewsChannels: () =>
        apiFetch<{ id: number; name: string; slug: string; newsCount: number; children: { id: number; name: string; slug: string }[] }[]>('/news-channels'),

    // Channels
    getChannels: () =>
        apiFetch<Channel[]>('/channels'),

    getChannel: (slug: string) =>
        apiFetch<Channel>(`/channels/${slug}`),

    // Tags
    getTags: () =>
        apiFetch<TagsResponse>('/tags'),
};

// ─── Admin Endpoints ──────────────────────────────────

export const adminApi = {
    login: (username: string, password: string) =>
        apiFetch<{ token: string; user: { id: number; username: string } }>('/admin/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        }),

    me: (token: string) =>
        apiFetch<{ id: number; username: string }>('/admin/auth/me', { token }),

    getDashboard: (token: string) =>
        apiFetch<DashboardData>('/admin/dashboard', { token }),

    // Solutions CRUD
    getSolutions: (token: string, params?: { page?: number; limit?: number; q?: string; status?: string }) => {
        const sp = new URLSearchParams();
        if (params?.page) sp.set('page', String(params.page));
        if (params?.limit) sp.set('limit', String(params.limit));
        if (params?.q) sp.set('q', params.q);
        if (params?.status) sp.set('status', params.status);
        const qs = sp.toString();
        return apiFetch<PaginatedResponse<Solution>>(`/admin/solutions${qs ? `?${qs}` : ''}`, { token });
    },

    getSolution: (token: string, id: number) =>
        apiFetch<Solution & { tagIds: number[] }>(`/admin/solutions/${id}`, { token }),

    createSolution: (token: string, data: Record<string, unknown>) =>
        apiFetch<Solution>('/admin/solutions', { token, method: 'POST', body: JSON.stringify(data) }),

    updateSolution: (token: string, id: number, data: Record<string, unknown>) =>
        apiFetch<Solution>(`/admin/solutions/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteSolution: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/solutions/${id}`, { token, method: 'DELETE' }),

    // Cases CRUD
    getCases: (token: string, params?: { page?: number; q?: string; status?: string }) => {
        const sp = new URLSearchParams();
        if (params?.page) sp.set('page', String(params.page));
        if (params?.q) sp.set('q', params.q);
        if (params?.status) sp.set('status', params.status);
        const qs = sp.toString();
        return apiFetch<PaginatedResponse<Case>>(`/admin/cases${qs ? `?${qs}` : ''}`, { token });
    },

    getCase: (token: string, id: number) =>
        apiFetch<Case & { tagIds: number[] }>(`/admin/cases/${id}`, { token }),

    createCase: (token: string, data: Record<string, unknown>) =>
        apiFetch<Case>('/admin/cases', { token, method: 'POST', body: JSON.stringify(data) }),

    updateCase: (token: string, id: number, data: Record<string, unknown>) =>
        apiFetch<Case>(`/admin/cases/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteCase: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/cases/${id}`, { token, method: 'DELETE' }),

    // News CRUD
    getNewsList: (token: string, params?: { page?: number; q?: string; status?: string }) => {
        const sp = new URLSearchParams();
        if (params?.page) sp.set('page', String(params.page));
        if (params?.q) sp.set('q', params.q);
        if (params?.status) sp.set('status', params.status);
        const qs = sp.toString();
        return apiFetch<PaginatedResponse<News>>(`/admin/news${qs ? `?${qs}` : ''}`, { token });
    },

    getNewsItem: (token: string, id: number) =>
        apiFetch<News & { tagIds: number[] }>(`/admin/news/${id}`, { token }),

    createNews: (token: string, data: Record<string, unknown>) =>
        apiFetch<News>('/admin/news', { token, method: 'POST', body: JSON.stringify(data) }),

    updateNews: (token: string, id: number, data: Record<string, unknown>) =>
        apiFetch<News>(`/admin/news/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteNews: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/news/${id}`, { token, method: 'DELETE' }),

    // News Channels CRUD
    getNewsChannelsList: (token: string) =>
        apiFetch<any[]>('/admin/news-channels', { token }),

    createNewsChannel: (token: string, data: Record<string, unknown>) =>
        apiFetch<any>('/admin/news-channels', { token, method: 'POST', body: JSON.stringify(data) }),

    updateNewsChannel: (token: string, id: number, data: Record<string, unknown>) =>
        apiFetch<any>(`/admin/news-channels/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteNewsChannel: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/news-channels/${id}`, { token, method: 'DELETE' }),


    // Channels
    getChannels: (token: string) =>
        apiFetch<Channel[]>('/admin/channels', { token }),

    createChannel: (token: string, data: Record<string, unknown>) =>
        apiFetch<Channel>('/admin/channels', { token, method: 'POST', body: JSON.stringify(data) }),

    updateChannel: (token: string, id: number, data: Record<string, unknown>) =>
        apiFetch<Channel>(`/admin/channels/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteChannel: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/channels/${id}`, { token, method: 'DELETE' }),

    // Tags
    getTags: (token: string) =>
        apiFetch<Tag[]>('/admin/tags', { token }),

    createTag: (token: string, data: Record<string, unknown>) =>
        apiFetch<Tag>('/admin/tags', { token, method: 'POST', body: JSON.stringify(data) }),

    updateTag: (token: string, id: number, data: Record<string, unknown>) =>
        apiFetch<Tag>(`/admin/tags/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteTag: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/tags/${id}`, { token, method: 'DELETE' }),

    // Redirects
    getRedirects: (token: string) =>
        apiFetch<RedirectMap[]>('/admin/redirects', { token }),

    createRedirect: (token: string, data: { oldPath: string; newPath: string; statusCode?: number }) =>
        apiFetch<RedirectMap>('/admin/redirects', { token, method: 'POST', body: JSON.stringify(data) }),

    deleteRedirect: (token: string, oldPath: string) =>
        apiFetch<{ success: boolean }>(`/admin/redirects/${encodeURIComponent(oldPath)}`, { token, method: 'DELETE' }),

    // DOCX Upload
    uploadDocx: (token: string, file: File, contentId?: number, contentType?: string) => {
        const formData = new FormData();
        formData.append('file', file);
        if (contentId) formData.append('contentId', String(contentId));
        if (contentType) formData.append('contentType', contentType);

        return fetch(`${API_BASE}/admin/upload/docx`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData,
        }).then(res => res.json());
    },

    // Admin Accounts (账号管理)
    getAccounts: (token: string) =>
        apiFetch<AdminAccount[]>('/admin/accounts', { token }),

    createAccount: (token: string, data: { username: string; password: string; email?: string; role?: string }) =>
        apiFetch<AdminAccount>('/admin/accounts', { token, method: 'POST', body: JSON.stringify(data) }),

    updateAccount: (token: string, id: number, data: { username?: string; password?: string; email?: string; role?: string }) =>
        apiFetch<AdminAccount>(`/admin/accounts/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteAccount: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/accounts/${id}`, { token, method: 'DELETE' }),

    // SEO Checker
    getSeoPages: (token: string) =>
        apiFetch<SeoPageList>('/admin/seo', { token }),

    runSeoCheck: (token: string, path: string) =>
        apiFetch<SeoResult>('/admin/seo/check', { token, method: 'POST', body: JSON.stringify({ path }) }),

    fixSeoIssue: (token: string, path: string, fixType: 'meta' | 'image-alt' | 'h1-downgrade' | 'heading-hierarchy' | 'solution_advanced_schema', payload: any) =>
        apiFetch<{ success: boolean; message: string }>('/admin/seo/fix', { token, method: 'POST', body: JSON.stringify({ path, fixType, payload }) }),

    updateSeoSettings: (token: string, siteBaseUrl: string) =>
        apiFetch<{ success: boolean; siteBaseUrl: string }>('/admin/seo/settings', { token, method: 'PUT', body: JSON.stringify({ siteBaseUrl }) }),

    // Mappings
    getSeoMappings: (token: string, targetUrl: string) =>
        apiFetch<SystemSeoAsset[]>(`/admin/seo/mappings?targetUrl=${encodeURIComponent(targetUrl)}`, { token }),

    saveSeoMappings: (token: string, targetUrl: string, assetIds: number[]) =>
        apiFetch<{ success: boolean }>('/admin/seo/mappings', { token, method: 'POST', body: JSON.stringify({ targetUrl, assetIds }) }),

    // SEO Assets
    getSeoAssets: (token: string, type?: string) =>
        apiFetch<SystemSeoAsset[]>(`/admin/seo-assets${type ? `?type=${type}` : ''}`, { token }),

    getSeoAsset: (token: string, id: number) =>
        apiFetch<SystemSeoAsset>(`/admin/seo-assets/${id}`, { token }),

    createSeoAsset: (token: string, data: { name: string; type: string; content: any; isActive?: boolean }) =>
        apiFetch<SystemSeoAsset>('/admin/seo-assets', { token, method: 'POST', body: JSON.stringify(data) }),

    updateSeoAsset: (token: string, id: number, data: { name?: string; type?: string; content?: any; isActive?: boolean }) =>
        apiFetch<SystemSeoAsset>(`/admin/seo-assets/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteSeoAsset: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/seo-assets/${id}`, { token, method: 'DELETE' }),

    // Phase 55: Products CRUD
    getProducts: (token: string, params?: { page?: number; q?: string }) => {
        const sp = new URLSearchParams();
        if (params?.page) sp.set('page', String(params.page));
        if (params?.q) sp.set('q', params.q);
        const qs = sp.toString();
        return apiFetch<PaginatedResponse<Product>>(`/admin/products${qs ? `?${qs}` : ''}`, { token });
    },

    getProduct: (token: string, id: number) =>
        apiFetch<Product>(`/admin/products/${id}`, { token }),

    createProduct: (token: string, data: Record<string, unknown>) =>
        apiFetch<Product>('/admin/products', { token, method: 'POST', body: JSON.stringify(data) }),

    updateProduct: (token: string, id: number, data: Record<string, unknown>) =>
        apiFetch<Product>(`/admin/products/${id}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    deleteProduct: (token: string, id: number) =>
        apiFetch<{ success: boolean }>(`/admin/products/${id}`, { token, method: 'DELETE' }),

    // Sidebar config (extended for Phase 55)
    getSidebarConfig: (token: string, solutionId: number) =>
        apiFetch<any>(`/admin/sidebar/${solutionId}`, { token }),

    saveSidebarConfig: (token: string, solutionId: number, data: Record<string, unknown>) =>
        apiFetch<any>(`/admin/sidebar/${solutionId}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    // Phase 65: Case Sidebar Config
    getCaseSidebarConfig: (token: string, caseId: number) =>
        apiFetch<any>(`/admin/sidebar/case/${caseId}`, { token }),

    saveCaseSidebarConfig: (token: string, caseId: number, data: Record<string, unknown>) =>
        apiFetch<any>(`/admin/sidebar/case/${caseId}`, { token, method: 'PUT', body: JSON.stringify(data) }),

    // Phase 56: Universal image upload
    uploadImage: (token: string, file: File): Promise<{ url: string }> => {
        const formData = new FormData();
        formData.append('file', file);
        return fetch(`${API_BASE}/admin/upload/image`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData,
        }).then(res => res.json());
    },

    // Slug Generator
    generateSlug: (token: string, data: { title: string; summary?: string; type?: string }) =>
        apiFetch<{ slug: string }>('/admin/tools/generate-slug', { token, method: 'POST', body: JSON.stringify(data) }),
};

export { ApiError };

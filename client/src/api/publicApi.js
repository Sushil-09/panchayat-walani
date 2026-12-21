import { apiRequest } from './client.js';

export const publicApi = {
  getSiteContent: () => apiRequest('/api/public/site-content'),
  getHome: () => apiRequest('/api/public/home'),
  listNotices: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    }
    const query = qs.toString();
    return apiRequest(`/api/public/notices${query ? `?${query}` : ''}`);
  },
  getNotice: (id) => apiRequest(`/api/public/notices/${id}`),
  listOfficeBearers: () => apiRequest('/api/public/office-bearers'),
  listSchemes: () => apiRequest('/api/public/schemes'),
  listServices: () => apiRequest('/api/public/services'),
  listAlbums: () => apiRequest('/api/public/gallery/albums'),
  getAlbum: (id) => apiRequest(`/api/public/gallery/albums/${id}`),
  submitMessage: (payload) => apiRequest('/api/public/messages', { method: 'POST', body: payload }),
};

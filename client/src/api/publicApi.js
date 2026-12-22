import { apiRequest } from './client.js';

export const publicApi = {
  getSiteContent: () => apiRequest('/public/site-content'),
  getHome: () => apiRequest('/public/home'),
  listNotices: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    }
    const query = qs.toString();
    return apiRequest(`/public/notices${query ? `?${query}` : ''}`);
  },
  getNotice: (id) => apiRequest(`/public/notices/${id}`),
  listOfficeBearers: () => apiRequest('/public/office-bearers'),
  listSchemes: () => apiRequest('/public/schemes'),
  listServices: () => apiRequest('/public/services'),
  listAlbums: () => apiRequest('/public/gallery/albums'),
  getAlbum: (id) => apiRequest(`/public/gallery/albums/${id}`),
  submitMessage: (payload) => apiRequest('/public/messages', { method: 'POST', body: payload }),
};

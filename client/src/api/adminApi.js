import { apiRequest } from './client.js';

export const adminApi = {
  getOverview: () => apiRequest('/api/admin/overview'),

  // Notices
  listNotices: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    }
    const query = qs.toString();
    return apiRequest(`/api/admin/notices${query ? `?${query}` : ''}`);
  },
  getNotice: (id) => apiRequest(`/api/admin/notices/${id}`),
  createNotice: (payload, pdfFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (pdfFile) formData.append('pdf', pdfFile);
    return apiRequest('/api/admin/notices', { method: 'POST', body: formData });
  },
  updateNotice: (id, payload, pdfFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (pdfFile) formData.append('pdf', pdfFile);
    return apiRequest(`/api/admin/notices/${id}`, { method: 'PUT', body: formData });
  },
  deleteNotice: (id) => apiRequest(`/api/admin/notices/${id}`, { method: 'DELETE' }),

  // Carousel
  listSlides: () => apiRequest('/api/admin/carousel'),
  uploadSlides: (files) => {
    const formData = new FormData();
    for (const file of files) formData.append('images', file);
    return apiRequest('/api/admin/carousel', { method: 'POST', body: formData });
  },
  updateSlide: (id, payload) =>
    apiRequest(`/api/admin/carousel/${id}`, { method: 'PUT', body: payload }),
  reorderSlides: (orderedIds) =>
    apiRequest('/api/admin/carousel/reorder', { method: 'PUT', body: { orderedIds } }),
  deleteSlide: (id) => apiRequest(`/api/admin/carousel/${id}`, { method: 'DELETE' }),

  // Gallery
  listAlbums: () => apiRequest('/api/admin/gallery/albums'),
  createAlbum: (payload) =>
    apiRequest('/api/admin/gallery/albums', { method: 'POST', body: payload }),
  updateAlbum: (id, payload) =>
    apiRequest(`/api/admin/gallery/albums/${id}`, { method: 'PUT', body: payload }),
  deleteAlbum: (id) => apiRequest(`/api/admin/gallery/albums/${id}`, { method: 'DELETE' }),
  listAlbumPhotos: (albumId) => apiRequest(`/api/admin/gallery/albums/${albumId}/photos`),
  uploadAlbumPhotos: (albumId, files) => {
    const formData = new FormData();
    for (const file of files) formData.append('images', file);
    return apiRequest(`/api/admin/gallery/albums/${albumId}/photos`, {
      method: 'POST',
      body: formData,
    });
  },
  updatePhoto: (photoId, payload) =>
    apiRequest(`/api/admin/gallery/photos/${photoId}`, { method: 'PUT', body: payload }),
  deletePhoto: (photoId) =>
    apiRequest(`/api/admin/gallery/photos/${photoId}`, { method: 'DELETE' }),

  // Office Bearers
  listMembers: () => apiRequest('/api/admin/office-bearers'),
  createMember: (payload, imageFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (imageFile) formData.append('image', imageFile);
    return apiRequest('/api/admin/office-bearers', { method: 'POST', body: formData });
  },
  updateMember: (id, payload, imageFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (imageFile) formData.append('image', imageFile);
    return apiRequest(`/api/admin/office-bearers/${id}`, { method: 'PUT', body: formData });
  },
  reorderMembers: (orderedIds) =>
    apiRequest('/api/admin/office-bearers/reorder', { method: 'PUT', body: { orderedIds } }),
  deleteMember: (id) => apiRequest(`/api/admin/office-bearers/${id}`, { method: 'DELETE' }),

  // Schemes
  listSchemes: () => apiRequest('/api/admin/schemes'),
  createScheme: (payload) => apiRequest('/api/admin/schemes', { method: 'POST', body: payload }),
  updateScheme: (id, payload) =>
    apiRequest(`/api/admin/schemes/${id}`, { method: 'PUT', body: payload }),
  deleteScheme: (id) => apiRequest(`/api/admin/schemes/${id}`, { method: 'DELETE' }),

  // Services
  listServices: () => apiRequest('/api/admin/services'),
  createService: (payload, pdfFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (pdfFile) formData.append('pdf', pdfFile);
    return apiRequest('/api/admin/services', { method: 'POST', body: formData });
  },
  updateService: (id, payload, pdfFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (pdfFile) formData.append('pdf', pdfFile);
    return apiRequest(`/api/admin/services/${id}`, { method: 'PUT', body: formData });
  },
  deleteService: (id) => apiRequest(`/api/admin/services/${id}`, { method: 'DELETE' }),

  // Site Content & Logo
  getSiteContent: () => apiRequest('/api/admin/site-content'),
  updateSiteContent: (payload) =>
    apiRequest('/api/admin/site-content', { method: 'PUT', body: payload }),
  uploadLogo: (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    return apiRequest('/api/admin/site-content/logo', { method: 'POST', body: formData });
  },
  removeLogo: () => apiRequest('/api/admin/site-content/logo', { method: 'DELETE' }),

  // Messages
  listMessages: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    }
    const query = qs.toString();
    return apiRequest(`/api/admin/messages${query ? `?${query}` : ''}`);
  },
  toggleMessageRead: (id, isRead) =>
    apiRequest(`/api/admin/messages/${id}/read`, { method: 'PATCH', body: { isRead } }),
  deleteMessage: (id) => apiRequest(`/api/admin/messages/${id}`, { method: 'DELETE' }),
};

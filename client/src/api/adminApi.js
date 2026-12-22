import { apiRequest } from './client.js';

export const adminApi = {
  getOverview: () => apiRequest('/admin/overview'),

  // Notices
  listNotices: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    }
    const query = qs.toString();
    return apiRequest(`/admin/notices${query ? `?${query}` : ''}`);
  },
  getNotice: (id) => apiRequest(`/admin/notices/${id}`),
  createNotice: (payload, pdfFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (pdfFile) formData.append('pdf', pdfFile);
    return apiRequest('/admin/notices', { method: 'POST', body: formData });
  },
  updateNotice: (id, payload, pdfFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (pdfFile) formData.append('pdf', pdfFile);
    return apiRequest(`/admin/notices/${id}`, { method: 'PUT', body: formData });
  },
  deleteNotice: (id) => apiRequest(`/admin/notices/${id}`, { method: 'DELETE' }),

  // Carousel
  listSlides: () => apiRequest('/admin/carousel'),
  uploadSlides: (files) => {
    const formData = new FormData();
    for (const file of files) formData.append('images', file);
    return apiRequest('/admin/carousel', { method: 'POST', body: formData });
  },
  updateSlide: (id, payload) =>
    apiRequest(`/admin/carousel/${id}`, { method: 'PUT', body: payload }),
  reorderSlides: (orderedIds) =>
    apiRequest('/admin/carousel/reorder', { method: 'PUT', body: { orderedIds } }),
  deleteSlide: (id) => apiRequest(`/admin/carousel/${id}`, { method: 'DELETE' }),

  // Gallery
  listAlbums: () => apiRequest('/admin/gallery/albums'),
  createAlbum: (payload) =>
    apiRequest('/admin/gallery/albums', { method: 'POST', body: payload }),
  updateAlbum: (id, payload) =>
    apiRequest(`/admin/gallery/albums/${id}`, { method: 'PUT', body: payload }),
  deleteAlbum: (id) => apiRequest(`/admin/gallery/albums/${id}`, { method: 'DELETE' }),
  listAlbumPhotos: (albumId) => apiRequest(`/admin/gallery/albums/${albumId}/photos`),
  uploadAlbumPhotos: (albumId, files) => {
    const formData = new FormData();
    for (const file of files) formData.append('images', file);
    return apiRequest(`/admin/gallery/albums/${albumId}/photos`, {
      method: 'POST',
      body: formData,
    });
  },
  updatePhoto: (photoId, payload) =>
    apiRequest(`/admin/gallery/photos/${photoId}`, { method: 'PUT', body: payload }),
  deletePhoto: (photoId) =>
    apiRequest(`/admin/gallery/photos/${photoId}`, { method: 'DELETE' }),

  // Office Bearers
  listMembers: () => apiRequest('/admin/office-bearers'),
  createMember: (payload, imageFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (imageFile) formData.append('image', imageFile);
    return apiRequest('/admin/office-bearers', { method: 'POST', body: formData });
  },
  updateMember: (id, payload, imageFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (imageFile) formData.append('image', imageFile);
    return apiRequest(`/admin/office-bearers/${id}`, { method: 'PUT', body: formData });
  },
  reorderMembers: (orderedIds) =>
    apiRequest('/admin/office-bearers/reorder', { method: 'PUT', body: { orderedIds } }),
  deleteMember: (id) => apiRequest(`/admin/office-bearers/${id}`, { method: 'DELETE' }),

  // Schemes
  listSchemes: () => apiRequest('/admin/schemes'),
  createScheme: (payload) => apiRequest('/admin/schemes', { method: 'POST', body: payload }),
  updateScheme: (id, payload) =>
    apiRequest(`/admin/schemes/${id}`, { method: 'PUT', body: payload }),
  deleteScheme: (id) => apiRequest(`/admin/schemes/${id}`, { method: 'DELETE' }),

  // Services
  listServices: () => apiRequest('/admin/services'),
  createService: (payload, pdfFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (pdfFile) formData.append('pdf', pdfFile);
    return apiRequest('/admin/services', { method: 'POST', body: formData });
  },
  updateService: (id, payload, pdfFile) => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    if (pdfFile) formData.append('pdf', pdfFile);
    return apiRequest(`/admin/services/${id}`, { method: 'PUT', body: formData });
  },
  deleteService: (id) => apiRequest(`/admin/services/${id}`, { method: 'DELETE' }),

  // Site Content & Logo
  getSiteContent: () => apiRequest('/admin/site-content'),
  updateSiteContent: (payload) =>
    apiRequest('/admin/site-content', { method: 'PUT', body: payload }),
  uploadLogo: (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    return apiRequest('/admin/site-content/logo', { method: 'POST', body: formData });
  },
  removeLogo: () => apiRequest('/admin/site-content/logo', { method: 'DELETE' }),

  // Messages
  listMessages: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    }
    const query = qs.toString();
    return apiRequest(`/admin/messages${query ? `?${query}` : ''}`);
  },
  toggleMessageRead: (id, isRead) =>
    apiRequest(`/admin/messages/${id}/read`, { method: 'PATCH', body: { isRead } }),
  deleteMessage: (id) => apiRequest(`/admin/messages/${id}`, { method: 'DELETE' }),
};

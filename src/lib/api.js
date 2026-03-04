import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the token if it exists
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const auth = {
    register: (data) => api.post('/register', data),
    login: (data) => api.post('/login', data),
    me: () => api.get('/me'),
    forgotPassword: (data) => api.post('/auth/forgot-password', data),
    resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const common = {
    uploadImage: (formData) => api.post('/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    }),
};

export const admin = {
    getStats: () => api.get('/admin/stats'),
    getRecentInspections: () => api.get('/admin/inspections'),
    getReportDetails: (id) => api.get(`/admin/inspections/${id}`),
    approveReport: (id) => api.put(`/admin/inspections/${id}/approve`),
    getPendingInspectors: () => api.get('/admin/inspectors/pending'),
    approveInspector: (id) => api.put(`/admin/inspectors/${id}/approve`),
    getAllUsers: () => api.get('/admin/users'),
    updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    getProperties: () => api.get('/admin/properties'),
    getApprovedInspectors: () => api.get('/admin/inspectors/approved'),
    getInspectorLocations: () => api.get('/admin/inspectors/locations'),
    assignInspector: (inspectionId, inspectorId) => api.put(`/admin/inspections/${inspectionId}/assign`, { inspectorId }),
    getNotifications: () => api.get('/admin/notifications'),
};

export const owner = {
    getStats: () => api.get('/owner/stats'),
    getRecentActivity: () => api.get('/owner/activity'),
    addProperty: (data) => api.post('/owner/properties', data),
    getProperties: () => api.get('/owner/properties'),
    updateProperty: (id, data) => api.put(`/owner/properties/${id}`, data),
    scheduleInspection: (data) => api.post('/owner/schedule', data),
    getInspections: () => api.get('/owner/inspections'),
};

export const inspector = {
    getJobs: () => api.get('/inspector/jobs'),
    updateLocation: (data) => api.put('/inspector/location', data),
};

export const feedback = {
    submit: (data) => api.post('/feedback', data),
    getForInspector: (id) => api.get(`/feedback/inspector/${id}`),
};

export const chat = {
    getMessages: (inspectionId) => api.get(`/chat/${inspectionId}`),
    sendMessage: (inspectionId, data) => api.post(`/chat/${inspectionId}`, data),
};

export const notifications = {
    getAll: () => api.get('/notifications'),
    markAsRead: (id) => api.patch(`/notifications/${id}/read`),
    delete: (id) => api.delete(`/notifications/${id}`),
};

export default api;

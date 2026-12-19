import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const AI_BASE_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.warn('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const apiService = {
  // Dashboard
  async getDashboardSummary() {
    const res = await apiClient.get('/dashboard/summary');
    return res.data;
  },

  async getDashboardCrowd() {
    const res = await apiClient.get('/dashboard/crowd');
    return res.data;
  },

  async getDashboardAlerts() {
    const res = await apiClient.get('/dashboard/alerts');
    return res.data;
  },

  async getDashboardTimeline() {
    const res = await apiClient.get('/dashboard/timeline');
    return res.data;
  },

  async getDashboardCameras() {
    const res = await apiClient.get('/dashboard/cameras');
    return res.data;
  },

  // Cameras
  async getCameras(params?: { zone?: string; status?: string }) {
    const res = await apiClient.get('/cameras', { params });
    return res.data;
  },

  async getCameraById(id: string) {
    const res = await apiClient.get(`/cameras/${id}`);
    return res.data;
  },

  async getCameraHealth(id: string) {
    const res = await apiClient.get(`/cameras/${id}/health`);
    return res.data;
  },

  async createCamera(data: any) {
    const res = await apiClient.post('/cameras', data);
    return res.data;
  },

  async updateCamera(id: string, data: any) {
    const res = await apiClient.put(`/cameras/${id}`, data);
    return res.data;
  },

  async deleteCamera(id: string) {
    const res = await apiClient.delete(`/cameras/${id}`);
    return res.data;
  },

  async startCamera(id: string) {
    const res = await apiClient.post(`/cameras/${id}/start`);
    return res.data;
  },

  async stopCamera(id: string) {
    const res = await apiClient.post(`/cameras/${id}/stop`);
    return res.data;
  },

  // Alerts
  async getAlerts(params?: any) {
    const res = await apiClient.get('/alerts', { params });
    return res.data;
  },

  async getAlertById(id: string) {
    const res = await apiClient.get(`/alerts/${id}`);
    return res.data;
  },

  async updateAlertStatus(id: string, status: string) {
    const res = await apiClient.patch(`/alerts/${id}/status`, { status });
    return res.data;
  },

  async acknowledgeAlert(id: string) {
    const res = await apiClient.patch(`/alerts/${id}/acknowledge`);
    return res.data;
  },

  async assignAlertOfficer(id: string, assignedOfficer: string) {
    const res = await apiClient.patch(`/alerts/${id}/assign`, { assignedOfficer });
    return res.data;
  },

  // Incidents
  async getIncidents(params?: any) {
    const res = await apiClient.get('/incidents', { params });
    return res.data;
  },

  async getIncidentById(id: string) {
    const res = await apiClient.get(`/incidents/${id}`);
    return res.data;
  },

  async updateIncidentStatus(id: string, status: string, assignedOfficer?: string) {
    const res = await apiClient.patch(`/incidents/${id}/status`, { status, assignedOfficer });
    return res.data;
  },

  async resolveIncident(id: string, data: { actionTaken: string; resolutionNotes?: string; officer: string; resolutionStatus?: string; resolutionTime?: string }) {
    const res = await apiClient.post(`/incidents/${id}/resolve`, data);
    return res.data;
  },

  // Timeline
  async getTimeline(month?: string) {
    const res = await apiClient.get('/timeline', { params: { month } });
    return res.data;
  },

  async getTimelineByDate(date: string) {
    const res = await apiClient.get(`/timeline/date/${date}`);
    return res.data;
  },

  async getTimelineMonthStats(month: string) {
    const res = await apiClient.get(`/timeline/month/${month}`);
    return res.data;
  },

  // Crowd
  async getCrowdAnalytics(params?: any) {
    const res = await apiClient.get('/crowd/summary', { params });
    return res.data;
  },

  // Reports
  async getReports(params?: { type?: string; period?: string }) {
    const res = await apiClient.get('/reports', { params });
    return res.data;
  },

  async getReportById(id: string) {
    const res = await apiClient.get(`/reports/${id}`);
    return res.data;
  },

  async generateReport(data: { type: string; dateRange?: string }) {
    const res = await apiClient.post('/reports/generate', data);
    return res.data;
  },

  async exportReport(id: string, format = 'JSON') {
    const res = await apiClient.get(`/reports/${id}/export`, { params: { format } });
    return res.data;
  },

  async exportIncidentsCSV() {
    const res = await apiClient.get('/reports/export/csv', { responseType: 'blob' });
    return res.data;
  },

  // Staff & Shifts
  async getStaff() {
    const res = await apiClient.get('/staff');
    return res.data;
  },

  async getShifts() {
    const res = await apiClient.get('/shifts');
    return res.data;
  },

  async getCurrentShift() {
    const res = await apiClient.get('/shifts/current');
    return res.data;
  },

  // System
  async getSystemStatus() {
    const res = await apiClient.get('/system/status');
    return res.data;
  },

  async getSystemHealth() {
    const res = await apiClient.get('/system/health');
    return res.data;
  },

  async getSystemTelemetry() {
    const res = await apiClient.get('/system/telemetry');
    return res.data;
  },

  // AI Service Direct trigger
  async simulateThreat(data: { camera_id: string; event_type: string; severity?: string; confidence?: number }) {
    const res = await axios.post(`${AI_BASE_URL}/simulate-threat`, data);
    return res.data;
  },
};

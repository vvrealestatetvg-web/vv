import axios from 'axios';
import type {
  AdminFeedbackItem,
  AdminSettingsData,
  AdminUser,
  AppointmentDetail,
  AppointmentManagementData,
  AvailableSlotsResponse,
  BlockedSlot,
  BudgetOption,
  BusinessInfo,
  CustomerSummary,
  DashboardStats,
  EnquiryDetail,
  EnquirySubmissionResponse,
  FeedbackContext,
  FollowUpItem,
  LocationItem,
  PageResponse,
  ServiceItem,
  TestimonialItem,
} from '../types';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; fieldErrors?: Record<string, string> } | undefined;
    if (data?.fieldErrors) {
      const first = Object.values(data.fieldErrors)[0];
      if (first) return first;
    }
    if (data?.message) return data.message;
  }
  return fallback;
}

export const publicApi = {
  getBusinessInfo: () => apiClient.get<BusinessInfo>('/public/business-info').then((r) => r.data),
  getServices: () => apiClient.get<ServiceItem[]>('/public/services').then((r) => r.data),
  getLocations: () => apiClient.get<LocationItem[]>('/public/locations').then((r) => r.data),
  getBudgetOptions: (transactionType?: string) =>
    apiClient
      .get<BudgetOption[]>('/public/budget-options', { params: transactionType ? { transactionType } : undefined })
      .then((r) => r.data),
  getAvailableSlots: (date: string) =>
    apiClient.get<AvailableSlotsResponse>('/public/available-slots', { params: { date } }).then((r) => r.data),
  getTestimonials: () => apiClient.get<TestimonialItem[]>('/public/testimonials').then((r) => r.data),
  submitEnquiry: (payload: Record<string, unknown>) =>
    apiClient.post<EnquirySubmissionResponse>('/public/enquiries', payload).then((r) => r.data),
  getAppointmentByToken: (token: string) =>
    apiClient.get<AppointmentManagementData>('/public/appointment-management', { params: { token } }).then((r) => r.data),
  rescheduleAppointment: (payload: { token: string; newStartTime: string; consultationType?: string }) =>
    apiClient.post<AppointmentManagementData>('/public/appointment-reschedule', payload).then((r) => r.data),
  cancelAppointment: (payload: { token: string; reason?: string }) =>
    apiClient.post<AppointmentManagementData>('/public/appointment-cancel', payload).then((r) => r.data),
  getFeedbackContext: (token: string) =>
    apiClient.get<FeedbackContext>('/public/feedback', { params: { token } }).then((r) => r.data),
  submitFeedback: (payload: Record<string, unknown>) =>
    apiClient.post<{ success: boolean; message: string; publicationConsent: boolean }>('/public/feedback', payload).then((r) => r.data),
};

export const adminApi = {
  login: (username: string, password: string) =>
    apiClient.post<AdminUser>('/admin/auth/login', { username, password }).then((r) => r.data),
  logout: () => apiClient.post('/admin/auth/logout'),
  me: () => apiClient.get<AdminUser>('/admin/auth/me').then((r) => r.data),
  getDashboard: () => apiClient.get<DashboardStats>('/admin/dashboard').then((r) => r.data),
  getReports: () => apiClient.get<DashboardStats>('/admin/reports').then((r) => r.data),
  getCustomers: (q?: string, page = 0, size = 20) =>
    apiClient.get<PageResponse<CustomerSummary>>('/admin/customers', { params: { q, page, size } }).then((r) => r.data),
  deleteCustomer: (id: number) => apiClient.delete(`/admin/customers/${id}`),
  getEnquiries: (params: { status?: string; q?: string; page?: number; size?: number }) =>
    apiClient.get<PageResponse<EnquiryDetail>>('/admin/enquiries', { params }).then((r) => r.data),
  updateEnquiry: (id: number, payload: { status?: string; internalNotes?: string }) =>
    apiClient.patch<EnquiryDetail>(`/admin/enquiries/${id}`, payload).then((r) => r.data),
  exportEnquiriesUrl: `${baseURL}/admin/enquiries/export`,
  getFollowUps: () => apiClient.get<FollowUpItem[]>('/admin/follow-ups').then((r) => r.data),
  createFollowUp: (payload: { enquiryId: number; followUpDate: string; notes?: string }) =>
    apiClient.post<FollowUpItem>('/admin/follow-ups', payload).then((r) => r.data),
  updateFollowUp: (id: number, payload: { followUpDate?: string; notes?: string; status?: string }) =>
    apiClient.patch<FollowUpItem>(`/admin/follow-ups/${id}`, payload).then((r) => r.data),
  getAppointments: (params: { status?: string; consultationType?: string; fromDate?: string; toDate?: string; page?: number; size?: number }) =>
    apiClient.get<PageResponse<AppointmentDetail>>('/admin/appointments', { params }).then((r) => r.data),
  createManualAppointment: (payload: Record<string, unknown>) =>
    apiClient.post<AppointmentDetail>('/admin/appointments', payload).then((r) => r.data),
  updateAppointment: (id: number, payload: Record<string, unknown>) =>
    apiClient.patch<AppointmentDetail>(`/admin/appointments/${id}`, payload).then((r) => r.data),
  getBlockedSlots: () => apiClient.get<BlockedSlot[]>('/admin/blocked-slots').then((r) => r.data),
  createBlockedSlot: (payload: { startTime: string; endTime: string; reason?: string }) =>
    apiClient.post<BlockedSlot>('/admin/blocked-slots', payload).then((r) => r.data),
  deleteBlockedSlot: (id: number) => apiClient.delete(`/admin/blocked-slots/${id}`),
  getFeedback: () => apiClient.get<AdminFeedbackItem[]>('/admin/feedback').then((r) => r.data),
  updateFeedback: (id: number, publicationStatus: string) =>
    apiClient.patch<AdminFeedbackItem>(`/admin/feedback/${id}`, { publicationStatus }).then((r) => r.data),
  getSettings: () => apiClient.get<AdminSettingsData>('/admin/settings').then((r) => r.data),
  updateSettings: (payload: AdminSettingsData) =>
    apiClient.put<AdminSettingsData>('/admin/settings', payload).then((r) => r.data),
  uploadOfficePhoto: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiClient
      .post<{ officePhotoUrl: string }>('/admin/settings/office-photo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  purgeRetention: () => apiClient.post<{ purgedCount: number }>('/admin/retention/purge').then((r) => r.data),
};

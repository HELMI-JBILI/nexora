import { api } from "../lib/api";
import {
  AdminUser,
  ApplicationListItem,
  ApplicationStatus,
  CurrentStatus,
  DashboardStats,
  Interview,
} from "../types";

export async function adminLogin(email: string, password: string) {
  const { data } = await api.post("/admin/login", { email, password });
  return data.data as { accessToken: string; refreshToken: string; user: AdminUser };
}

export async function fetchMe() {
  const { data } = await api.get("/admin/me");
  return data.data as AdminUser;
}

export async function fetchDashboardStats() {
  const { data } = await api.get("/admin/dashboard");
  return data.data as DashboardStats;
}

export interface ApplicationsQuery {
  search?: string;
  job_id?: string;
  status?: ApplicationStatus;
  current_status?: CurrentStatus;
  sort?: "newest" | "oldest";
  page?: number;
  page_size?: number;
}

export async function fetchApplications(query: ApplicationsQuery) {
  const { data } = await api.get("/admin/applications", { params: query });
  return { items: data.data as ApplicationListItem[], meta: data.meta as { total: number; page: number; pageSize: number } };
}

export async function fetchApplicationDetail(id: string) {
  const { data } = await api.get(`/admin/applications/${id}`);
  return data.data;
}

export async function updateApplicationStatus(id: string, status: ApplicationStatus) {
  const { data } = await api.patch(`/admin/applications/${id}/status`, { status });
  return data.data;
}

export async function fetchInterviews() {
  const { data } = await api.get("/admin/interviews");
  return data.data as Interview[];
}

export async function scheduleInterview(
  applicationId: string,
  payload: { scheduled_at?: string; meeting_url?: string; notes?: string }
) {
  const { data } = await api.post(`/admin/applications/${applicationId}/interview`, payload);
  return data.data as Interview;
}

export async function updateInterview(
  interviewId: string,
  payload: { scheduled_at?: string; meeting_url?: string; notes?: string; status?: string }
) {
  const { data } = await api.patch(`/admin/interviews/${interviewId}`, payload);
  return data.data as Interview;
}

export async function fetchEmailLogs(page = 1) {
  const { data } = await api.get("/admin/email-logs", { params: { page } });
  return { items: data.data, meta: data.meta };
}

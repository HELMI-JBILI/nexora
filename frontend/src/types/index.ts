export interface Job {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string;
  responsibilities: string[];
  requirements: string[];
  preferred_skills: string[];
  education: string | null;
  languages: string[];
  location: string | null;
  work_mode: string | null;
  experience_level: string | null;
  active: boolean;
}

export interface Skill {
  id: string;
  name: string;
  category: string | null;
}

export type CurrentStatus = "STUDENT" | "GRADUATE" | "EMPLOYED";

export type ApplicationStatus =
  | "PENDING_REVIEW"
  | "SHORTLISTED"
  | "REJECTED"
  | "INTERVIEW_INVITED"
  | "INTERVIEW_COMPLETED"
  | "FINAL_ACCEPTED"
  | "FINAL_REJECTED";

export type InterviewStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";

export interface ProjectEntry {
  name: string;
  role?: string;
  description?: string;
  methodology?: string;
  duration?: string;
  team_size?: number;
  project_url?: string;
}

export interface CertificateEntry {
  name: string;
  organization?: string;
  date?: string;
  url?: string;
  file?: File | null;
}

export interface ApplicationFormValues {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth?: string;
  country: string;
  city: string;
  current_location?: string;
  address?: string;

  job_id: string;
  current_status: CurrentStatus;
  current_position?: string;
  years_experience?: number;
  education?: string;
  university?: string;
  degree?: string;
  graduation_year?: number;

  linkedin_url?: string;
  github_url?: string;
  facebook_url?: string;
  portfolio_url?: string;

  skill_ids: string[];
  projects: ProjectEntry[];
  certificates: CertificateEntry[];
  cv: File | null;

  consent_given: boolean;
}

export interface ApplicationListItem {
  id: string;
  application_number: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  current_status: CurrentStatus;
  years_experience: number | null;
  status: ApplicationStatus;
  created_at: string;
  jobs: { title: string; slug: string };
}

export interface AdminUser {
  id: string;
  email: string;
  role: "ADMIN" | "SUPER_ADMIN";
  full_name: string | null;
}

export interface DashboardStats {
  totals: {
    total: number;
    pendingReview: number;
    shortlisted: number;
    rejected: number;
    interviewInvited: number;
    interviewsCompleted: number;
    finalAccepted: number;
  };
  byPosition: Record<string, number>;
  byStatus: Record<string, number>;
  byDate: Record<string, number>;
}

export interface Interview {
  id: string;
  application_id: string;
  scheduled_at: string | null;
  meeting_url: string | null;
  status: InterviewStatus;
  notes: string | null;
  applications?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    application_number: string;
    jobs: { title: string };
  };
}

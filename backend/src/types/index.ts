export type ApplicationStatus =
  | "PENDING_REVIEW"
  | "SHORTLISTED"
  | "REJECTED"
  | "INTERVIEW_INVITED"
  | "INTERVIEW_COMPLETED"
  | "FINAL_ACCEPTED"
  | "FINAL_REJECTED";

export type CurrentStatus = "STUDENT" | "GRADUATE" | "EMPLOYED";

export type InterviewStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";

export type EmailType =
  | "APPLICATION_RECEIVED"
  | "INTERVIEW_INVITED"
  | "APPLICATION_REJECTED"
  | "INTERVIEW_SCHEDULED"
  | "FINAL_ACCEPTED"
  | "FINAL_REJECTED";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: "ADMIN" | "SUPER_ADMIN";
}

// Augment Express Request with the authenticated admin user
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

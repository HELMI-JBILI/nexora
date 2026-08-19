import { api } from "../lib/api";
import { Job, Skill, ApplicationFormValues } from "../types";

export async function fetchJobs(): Promise<Job[]> {
  const { data } = await api.get("/jobs");
  return data.data;
}

export async function fetchJobBySlug(slug: string): Promise<Job> {
  const { data } = await api.get(`/jobs/${slug}`);
  return data.data;
}

export async function fetchSkills(): Promise<Skill[]> {
  const { data } = await api.get("/skills");
  return data.data;
}

export async function submitApplication(values: ApplicationFormValues) {
  const formData = new FormData();

  const scalarFields: (keyof ApplicationFormValues)[] = [
    "first_name",
    "last_name",
    "email",
    "phone",
    "date_of_birth",
    "country",
    "city",
    "current_location",
    "address",
    "job_id",
    "current_status",
    "current_position",
    "years_experience",
    "education",
    "university",
    "degree",
    "graduation_year",
    "linkedin_url",
    "github_url",
    "facebook_url",
    "portfolio_url",
  ];

  for (const field of scalarFields) {
    const value = values[field];
    if (value !== undefined && value !== null && value !== "") {
      formData.append(field, String(value));
    }
  }

  formData.append("consent_given", String(values.consent_given));
  formData.append("skill_ids", JSON.stringify(values.skill_ids));
  formData.append(
    "projects",
    JSON.stringify(
      values.projects.map((p) => ({
        ...p,
        team_size: p.team_size ? Number(p.team_size) : undefined,
      }))
    )
  );
  formData.append(
    "certificates",
    JSON.stringify(values.certificates.map(({ file, ...rest }) => rest))
  );

  if (values.cv) {
    formData.append("cv", values.cv);
  }

  // Certificates aren't required to have a file, so we can't rely on the
  // uploaded file's position in certificate_files matching its position in
  // the certificates array. Send an explicit parallel index map instead:
  // certificate_file_indexes[i] = the index (into `certificates`) that the
  // i-th uploaded certificate_files entry belongs to.
  const certificateFileIndexes: number[] = [];
  values.certificates.forEach((cert, certIndex) => {
    if (cert.file) {
      formData.append("certificate_files", cert.file);
      certificateFileIndexes.push(certIndex);
    }
  });
  formData.append("certificate_file_indexes", JSON.stringify(certificateFileIndexes));

  const { data } = await api.post("/applications", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return data.data as { applicationNumber: string; applicationId: string };
}

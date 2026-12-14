import { contact } from "@/content/site";

export type Enquiry = {
  name: string;
  email: string;
  phone?: string;
  projectType?: string;
  timeline?: string;
  location?: string;
  message: string;
  /** Honeypot — real visitors never see or fill this. */
  company?: string;
};

export type FieldErrors = Partial<Record<keyof Enquiry, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Shared by the form (instant feedback) and the API route (authoritative). */
export function validateEnquiry(input: Record<string, unknown>): { data: Enquiry; errors: FieldErrors } {
  const data: Enquiry = {
    name: str(input.name, 120),
    email: str(input.email, 200),
    phone: str(input.phone, 40) || undefined,
    projectType: str(input.projectType, 40) || undefined,
    timeline: str(input.timeline, 40) || undefined,
    location: str(input.location, 120) || undefined,
    message: str(input.message, 4000),
    company: str(input.company, 200) || undefined,
  };
  const errors: FieldErrors = {};
  if (data.name.length < 2) errors.name = "Please tell us your name.";
  if (!EMAIL.test(data.email)) errors.email = "Please enter a valid email address.";
  if (data.message.length < 10) errors.message = "A few words about the project, please (10+ characters).";
  if (data.projectType && !contact.projectTypes.includes(data.projectType)) errors.projectType = "Please choose a project type.";
  if (data.timeline && !contact.timelines.includes(data.timeline)) errors.timeline = "Please choose a timeline.";
  if (data.phone && !/^[+()\d\s.-]{6,}$/.test(data.phone)) errors.phone = "Please check the phone number.";
  return { data, errors };
}

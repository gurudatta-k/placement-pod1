import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const profileSchema = z.object({
  name: z.string().min(2).max(100),
  bio: z.string().max(500).optional(),
  headline: z.string().max(200).optional(),
  university: z.string().max(200).optional(),
  graduationYear: z.coerce.number().int().min(1950).max(2100).optional().nullable(),
  skills: z.string().max(500).optional(),
});

export const groupSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
});

export const jobSchema = z.object({
  title: z.string().min(2).max(200),
  company: z.string().min(1).max(200),
  location: z.string().max(200).optional(),
  url: z.string().url().optional().or(z.literal("")),
  description: z.string().max(2000).optional(),
});

export const applicationSchema = z.object({
  company: z.string().min(1).max(200),
  role: z.string().min(1).max(200),
  status: z.enum([
    "SAVED",
    "APPLIED",
    "PHONE_SCREEN",
    "INTERVIEW",
    "OFFER",
    "REJECTED",
    "WITHDRAWN",
  ]),
  notes: z.string().max(2000).optional(),
  groupId: z.string().optional(),
  jobId: z.string().optional(),
  appliedAt: z.string().optional(),
});

export const resourceSchema = z.object({
  title: z.string().min(2).max(200),
  url: z.string().url().optional().or(z.literal("")),
  type: z.enum(["ARTICLE", "VIDEO", "DOC", "LINK", "TEMPLATE", "OTHER"]),
  description: z.string().max(1000).optional(),
});

export const reminderSchema = z.object({
  title: z.string().min(2).max(200),
  message: z.string().max(500).optional(),
  dueAt: z.string(),
  groupId: z.string().optional(),
});

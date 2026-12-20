import { z } from "zod";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);

export const registerSchema = z.object({
  name: text(2, 80),
  email: z.string().trim().toLowerCase().email().max(160),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100)
    .regex(/[A-Za-z]/, "Password needs a letter")
    .regex(/\d/, "Password needs a number"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(1).max(100),
});

export const applySchema = z.object({
  jobId: z.string().min(1),
  phone: z.string().trim().regex(/^[+\d][\d\s-]{6,17}$/, "Enter a valid phone number"),
  resumeUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => {
      try {
        return new URL(v).protocol === "https:";
      } catch {
        return false;
      }
    }, "Resume link must be a valid https:// URL"),
  coverLetter: text(30, 3000),
});

export const jobSchema = z.object({
  title: text(3, 120),
  department: text(2, 80),
  location: text(2, 80),
  type: z.enum(["FULL_TIME", "PART_TIME", "INTERNSHIP", "CONTRACT"]),
  description: text(30, 5000),
  requirements: text(10, 3000),
});

export const STATUSES = ["APPLIED", "SCREENING", "INTERVIEW", "OFFER", "HIRED", "REJECTED"] as const;
export const updateApplicationSchema = z.object({
  id: z.string().min(1),
  status: z.enum(STATUSES),
  adminNotes: z.string().trim().max(2000),
});

export function firstError(err: z.ZodError): string {
  return err.issues[0]?.message ?? "Invalid input";
}

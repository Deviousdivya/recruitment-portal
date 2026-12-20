import { describe, expect, it } from "vitest";
import { applySchema, jobSchema, registerSchema } from "./validation";

describe("validation", () => {
  it("normalises emails and enforces password rules", () => {
    expect(registerSchema.parse({ name: "Asha", email: " ASHA@Example.com ", password: "abcdefg1" }).email).toBe("asha@example.com");
    expect(registerSchema.safeParse({ name: "Asha", email: "a@b.co", password: "short1" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "Asha", email: "a@b.co", password: "allletters" }).success).toBe(false);
  });
  it("only accepts https resume links", () => {
    const base = { jobId: "j", phone: "+91 98765 43210", coverLetter: "x".repeat(40) };
    expect(applySchema.safeParse({ ...base, resumeUrl: "https://drive.example.com/cv.pdf" }).success).toBe(true);
    expect(applySchema.safeParse({ ...base, resumeUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(applySchema.safeParse({ ...base, resumeUrl: "http://insecure.example.com" }).success).toBe(false);
  });
  it("rejects unknown job types", () => {
    const j = { title: "Dev", department: "Eng", location: "Pune", description: "x".repeat(40), requirements: "x".repeat(20) };
    expect(jobSchema.safeParse({ ...j, type: "FULL_TIME" }).success).toBe(true);
    expect(jobSchema.safeParse({ ...j, type: "SLAVE" }).success).toBe(false);
  });
});

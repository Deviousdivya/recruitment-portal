"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { db } from "./db";
import {
  createSession, destroySession, getCurrentUser, hashPassword, requireAdmin, requireUser, verifyPassword,
} from "./auth";
import { rateLimit } from "./rate-limit";
import {
  applySchema, firstError, jobSchema, loginSchema, registerSchema, updateApplicationSchema,
} from "./validation";

export type FormState = { error?: string; ok?: string } | undefined;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const safeNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard");

async function ip() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!rateLimit(`reg:${await ip()}`, 5, 10 * 60_000)) return { error: "Too many attempts. Try again later." };
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const { name, email, password } = parsed.data;
  if (await db.user.findUnique({ where: { email } })) return { error: "An account with this email already exists" };
  // Role is never taken from the form: public sign-ups are always candidates.
  const user = await db.user.create({ data: { name, email, passwordHash: await hashPassword(password), role: "CANDIDATE" } });
  await createSession(user.id);
  redirect("/dashboard");
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Enter a valid email and password" };
  const { email, password } = parsed.data;
  if (!rateLimit(`login:${await ip()}:${email}`, 8, 10 * 60_000)) return { error: "Too many attempts. Try again later." };
  const user = await db.user.findUnique({ where: { email } });
  // Same message for unknown email and wrong password to avoid account enumeration.
  if (!user || !(await verifyPassword(password, user.passwordHash))) return { error: "Incorrect email or password" };
  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : safeNext(str(fd, "next")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function applyAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to apply" };
  if (user.role !== "CANDIDATE") return { error: "Admin accounts cannot apply to jobs" };
  const parsed = applySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const job = await db.job.findUnique({ where: { id: parsed.data.jobId } });
  if (!job || job.status !== "OPEN") return { error: "This job is no longer accepting applications" };
  const { jobId, ...rest } = parsed.data;
  try {
    await db.application.create({ data: { ...rest, jobId, userId: user.id } });
  } catch {
    return { error: "You have already applied to this job" };
  }
  revalidatePath("/dashboard");
  redirect("/dashboard?applied=1");
}

export async function withdrawAction(fd: FormData) {
  const user = await requireUser("/dashboard");
  // Scoped by userId so a candidate can never touch someone else's application.
  await db.application.deleteMany({ where: { id: str(fd, "id"), userId: user.id, status: "APPLIED" } });
  revalidatePath("/dashboard");
}

export async function saveJobAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = jobSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const id = str(fd, "id");
  if (id) await db.job.update({ where: { id }, data: parsed.data });
  else await db.job.create({ data: parsed.data });
  revalidatePath("/");
  revalidatePath("/admin/jobs");
  redirect("/admin/jobs");
}

export async function toggleJobAction(fd: FormData) {
  await requireAdmin();
  const job = await db.job.findUnique({ where: { id: str(fd, "id") } });
  if (!job) return;
  await db.job.update({ where: { id: job.id }, data: { status: job.status === "OPEN" ? "CLOSED" : "OPEN" } });
  revalidatePath("/");
  revalidatePath("/admin/jobs");
}

export async function deleteJobAction(fd: FormData) {
  await requireAdmin();
  await db.job.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  revalidatePath("/");
  revalidatePath("/admin/jobs");
}

export async function updateApplicationAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = updateApplicationSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const { id, ...data } = parsed.data;
  await db.application.update({ where: { id }, data });
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: "Saved" };
}

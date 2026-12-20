import Link from "next/link";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/status-badge";
import { STATUS_LABEL, fmtDate } from "@/lib/labels";
import { STATUSES } from "@/lib/validation";
import type { ApplicationStatus, Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ status?: string; job?: string; q?: string }> }) {
  const { status = "", job = "", q = "" } = await searchParams;
  const where: Prisma.ApplicationWhereInput = {};
  if ((STATUSES as readonly string[]).includes(status)) where.status = status as ApplicationStatus;
  if (job) where.jobId = job;
  if (q.trim()) where.user = { OR: [{ name: { contains: q.trim().slice(0, 80), mode: "insensitive" } }, { email: { contains: q.trim().slice(0, 80), mode: "insensitive" } }] };

  const [apps, jobs, counts, openJobs] = await Promise.all([
    db.application.findMany({ where, include: { user: true, job: true }, orderBy: { createdAt: "desc" }, take: 100 }),
    db.job.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    db.application.groupBy({ by: ["status"], _count: true }),
    db.job.count({ where: { status: "OPEN" } }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const total = counts.reduce((n, c) => n + c._count, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Hiring pipeline</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
        <div className="card !p-4"><p className="text-xs">Open jobs</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{openJobs}</p></div>
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin?status=${s}`} className="card !p-4 hover:border-brand-500">
            <p className="text-xs">{STATUS_LABEL[s]}</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{countOf(s)}</p>
          </Link>
        ))}
      </div>

      <form className="card flex flex-wrap gap-3">
        <input name="q" defaultValue={q} placeholder="Candidate name or email" className="input min-w-0 flex-1" aria-label="Search candidates" />
        <select name="job" defaultValue={job} className="input !w-auto" aria-label="Job"><option value="">All jobs</option>{jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select>
        <select name="status" defaultValue={status} className="input !w-auto" aria-label="Status"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
        <button className="btn-primary">Filter</button>
        <Link className="btn-ghost" href="/admin">Reset</Link>
      </form>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase dark:border-slate-800"><tr>
            <th className="p-3">Candidate</th><th className="p-3">Job</th><th className="p-3">Applied</th><th className="p-3">Status</th><th className="p-3" />
          </tr></thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="p-3"><p className="font-medium text-slate-900 dark:text-white">{a.user.name}</p><p className="text-xs">{a.user.email}</p></td>
                <td className="p-3">{a.job.title}</td>
                <td className="p-3 whitespace-nowrap">{fmtDate(a.createdAt)}</td>
                <td className="p-3"><StatusBadge status={a.status} /></td>
                <td className="p-3 text-right"><Link className="font-semibold text-brand-600" href={`/admin/applications/${a.id}`}>Review</Link></td>
              </tr>
            ))}
            {apps.length === 0 && <tr><td colSpan={5} className="p-6 text-center">No applications match these filters ({total} total).</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

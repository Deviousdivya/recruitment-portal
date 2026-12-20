import Link from "next/link";
import { db } from "@/lib/db";
import { JOB_TYPE_LABEL } from "@/lib/labels";
import type { JobType, Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const { q = "", type = "" } = await searchParams;
  const where: Prisma.JobWhereInput = { status: "OPEN" };
  if (q.trim()) {
    const c = { contains: q.trim().slice(0, 80), mode: "insensitive" as const };
    where.OR = [{ title: c }, { department: c }, { location: c }];
  }
  if (type in JOB_TYPE_LABEL) where.type = type as JobType;
  const jobs = await db.job.findMany({ where, orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-700 p-8 text-white">
        <h1 className="!text-white text-3xl font-bold md:text-4xl">Find your next role</h1>
        <p className="mt-2 max-w-xl text-brand-100">Browse open positions, apply in a minute, and follow your application through screening, interview and offer.</p>
      </section>

      <form className="card flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={q} placeholder="Search title, team or location" className="input min-w-0 flex-1" aria-label="Search jobs" />
        <select name="type" defaultValue={type} className="input !w-auto" aria-label="Job type">
          <option value="">All types</option>
          {Object.entries(JOB_TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button className="btn-primary">Search</button>
      </form>

      <p className="text-sm">{jobs.length} open {jobs.length === 1 ? "position" : "positions"}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {jobs.map((j) => (
          <Link key={j.id} href={`/jobs/${j.id}`} className="card block transition hover:border-brand-500">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold">{j.title}</h2>
              <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-700/30 dark:text-brand-100">{JOB_TYPE_LABEL[j.type]}</span>
            </div>
            <p className="mt-1 text-sm">{j.department} · {j.location}</p>
            <p className="mt-3 line-clamp-2 text-sm">{j.description}</p>
          </Link>
        ))}
        {jobs.length === 0 && <p className="card md:col-span-2">No jobs match your search.</p>}
      </div>
    </div>
  );
}

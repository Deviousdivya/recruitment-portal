import Link from "next/link";
import { db } from "@/lib/db";
import { deleteJobAction, toggleJobAction } from "@/lib/actions";
import { JOB_TYPE_LABEL } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function AdminJobs() {
  const jobs = await db.job.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { applications: true } } } });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">Manage jobs</h1><Link className="btn-primary" href="/admin/jobs/new">+ New job</Link></div>
      <div className="space-y-3">
        {jobs.map((j) => (
          <div key={j.id} className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{j.title} <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${j.status === "OPEN" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200" : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>{j.status === "OPEN" ? "Open" : "Closed"}</span></p>
              <p className="text-sm">{j.department} · {j.location} · {JOB_TYPE_LABEL[j.type]} · {j._count.applications} applicants</p>
            </div>
            <div className="flex gap-2">
              <Link className="btn-ghost" href={`/admin/jobs/${j.id}`}>Edit</Link>
              <form action={toggleJobAction}><input type="hidden" name="id" value={j.id} /><button className="btn-ghost">{j.status === "OPEN" ? "Close" : "Reopen"}</button></form>
              <form action={deleteJobAction}><input type="hidden" name="id" value={j.id} /><button className="btn-danger">Delete</button></form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

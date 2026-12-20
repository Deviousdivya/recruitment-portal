import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { withdrawAction } from "@/lib/actions";
import { StatusBadge } from "@/components/status-badge";
import { fmtDate } from "@/lib/labels";

export const dynamic = "force-dynamic";
const STAGES = ["APPLIED", "SCREENING", "INTERVIEW", "OFFER", "HIRED"];

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ applied?: string }> }) {
  const user = await requireUser("/dashboard");
  if (user.role === "ADMIN") redirect("/admin");
  const { applied } = await searchParams;
  const apps = await db.application.findMany({ where: { userId: user.id }, include: { job: true }, orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">My applications</h1>
      {applied && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">Application submitted. Good luck!</p>}
      {apps.length === 0 && <p className="card">You have not applied yet. <Link className="font-semibold text-brand-600" href="/">Browse open roles</Link>.</p>}
      {apps.map((a) => {
        const idx = STAGES.indexOf(a.status);
        return (
          <div key={a.id} className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Link href={`/jobs/${a.jobId}`} className="text-lg font-semibold hover:text-brand-600">{a.job.title}</Link>
                <p className="text-sm">{a.job.department} · applied {fmtDate(a.createdAt)}</p>
              </div>
              <StatusBadge status={a.status} />
            </div>
            {a.status === "REJECTED" ? (
              <p className="text-sm">Thank you for your interest. We will not be moving forward with this application.</p>
            ) : (
              <ol className="flex gap-1" aria-label="Progress">
                {STAGES.map((s, i) => (
                  <li key={s} className="flex-1">
                    <div className={`h-1.5 rounded-full ${i <= idx ? "bg-brand-600" : "bg-slate-200 dark:bg-slate-700"}`} />
                    <span className={`mt-1 block text-[11px] ${i === idx ? "font-semibold text-slate-900 dark:text-white" : ""}`}>{s[0] + s.slice(1).toLowerCase()}</span>
                  </li>
                ))}
              </ol>
            )}
            {a.status === "APPLIED" && (
              <form action={withdrawAction}><input type="hidden" name="id" value={a.id} /><button className="btn-danger">Withdraw</button></form>
            )}
          </div>
        );
      })}
    </div>
  );
}

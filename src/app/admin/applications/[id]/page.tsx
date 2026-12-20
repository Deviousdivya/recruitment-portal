import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { updateApplicationAction } from "@/lib/actions";
import { ActionForm } from "@/components/action-form";
import { StatusBadge } from "@/components/status-badge";
import { STATUS_LABEL, fmtDate } from "@/lib/labels";
import { STATUSES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await db.application.findUnique({ where: { id }, include: { user: true, job: true } });
  if (!a) notFound();
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <section className="card space-y-3 lg:col-span-3">
        <Link href="/admin" className="text-sm text-brand-600">← Pipeline</Link>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">{a.user.name}</h1><StatusBadge status={a.status} />
        </div>
        <p className="text-sm">Applied for <Link className="font-semibold text-brand-600" href={`/jobs/${a.jobId}`}>{a.job.title}</Link> on {fmtDate(a.createdAt)}</p>
        <dl className="grid grid-cols-[7rem_1fr] gap-y-1 text-sm">
          <dt>Email</dt><dd>{a.user.email}</dd>
          <dt>Phone</dt><dd>{a.phone}</dd>
          <dt>Resume</dt><dd><a className="break-all text-brand-600 underline" href={a.resumeUrl} target="_blank" rel="noopener noreferrer nofollow">{a.resumeUrl}</a></dd>
        </dl>
        <h2 className="pt-2 font-semibold">Cover letter</h2>
        <p className="whitespace-pre-line">{a.coverLetter}</p>
      </section>
      <aside className="card h-fit lg:col-span-2">
        <h2 className="mb-3 text-lg font-semibold">Decision</h2>
        <ActionForm action={updateApplicationAction} submit="Save">
          <input type="hidden" name="id" value={a.id} />
          <div><label className="label" htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={a.status} className="input">{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></div>
          <div><label className="label" htmlFor="adminNotes">Internal notes (not visible to candidate)</label>
            <textarea id="adminNotes" name="adminNotes" rows={5} maxLength={2000} defaultValue={a.adminNotes} className="input" /></div>
        </ActionForm>
      </aside>
    </div>
  );
}

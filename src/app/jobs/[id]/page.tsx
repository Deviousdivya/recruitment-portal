import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { applyAction } from "@/lib/actions";
import { ActionForm } from "@/components/action-form";
import { JOB_TYPE_LABEL } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await db.job.findUnique({ where: { id } });
  if (!job) notFound();
  const user = await getCurrentUser();
  const existing = user ? await db.application.findUnique({ where: { jobId_userId: { jobId: id, userId: user.id } } }) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <article className="card lg:col-span-3">
        <Link href="/" className="text-sm text-brand-600">← All jobs</Link>
        <h1 className="mt-2 text-2xl font-bold">{job.title}</h1>
        <p className="mt-1 text-sm">{job.department} · {job.location} · {JOB_TYPE_LABEL[job.type]}{job.status === "CLOSED" && " · Closed"}</p>
        <h2 className="mt-6 font-semibold">About the role</h2>
        <p className="mt-1 whitespace-pre-line">{job.description}</p>
        <h2 className="mt-6 font-semibold">Requirements</h2>
        <p className="mt-1 whitespace-pre-line">{job.requirements}</p>
      </article>

      <aside className="card h-fit lg:col-span-2">
        <h2 className="mb-3 text-lg font-semibold">Apply</h2>
        {job.status === "CLOSED" ? (
          <p>This position is closed.</p>
        ) : !user ? (
          <p>
            <Link className="font-semibold text-brand-600" href={`/login?next=/jobs/${id}`}>Sign in</Link> or{" "}
            <Link className="font-semibold text-brand-600" href="/register">create an account</Link> to apply.
          </p>
        ) : user.role === "ADMIN" ? (
          <p>Admins manage jobs from the <Link className="font-semibold text-brand-600" href="/admin">admin area</Link>.</p>
        ) : existing ? (
          <p>You applied on this role. Track it in <Link className="font-semibold text-brand-600" href="/dashboard">My applications</Link>.</p>
        ) : (
          <ActionForm action={applyAction} submit="Submit application">
            <input type="hidden" name="jobId" value={job.id} />
            <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" className="input" required placeholder="+91 98765 43210" /></div>
            <div><label className="label" htmlFor="resumeUrl">Resume link (https)</label><input id="resumeUrl" name="resumeUrl" type="url" className="input" required placeholder="https://drive.example.com/my-cv.pdf" /></div>
            <div><label className="label" htmlFor="coverLetter">Cover letter</label><textarea id="coverLetter" name="coverLetter" rows={6} className="input" required minLength={30} maxLength={3000} /></div>
          </ActionForm>
        )}
      </aside>
    </div>
  );
}

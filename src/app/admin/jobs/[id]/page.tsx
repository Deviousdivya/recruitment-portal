import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { JobForm } from "@/components/job-form";

export const dynamic = "force-dynamic";

export default async function EditJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await db.job.findUnique({ where: { id } });
  if (!job) notFound();
  return <div className="card max-w-3xl"><h1 className="mb-4 text-2xl font-bold">Edit job</h1><JobForm job={job} /></div>;
}

import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="space-y-6">
      <nav className="flex gap-2 text-sm font-medium" aria-label="Admin">
        <Link className="btn-ghost" href="/admin">Pipeline</Link>
        <Link className="btn-ghost" href="/admin/jobs">Manage jobs</Link>
      </nav>
      {children}
    </div>
  );
}

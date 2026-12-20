import Link from "next/link";
import { loginAction } from "@/lib/actions";
import { ActionForm } from "@/components/action-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "" } = await searchParams;
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="card">
        <h1 className="mb-4 text-2xl font-bold">Sign in</h1>
        <ActionForm action={loginAction} submit="Sign in">
          <input type="hidden" name="next" value={next} />
          <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" className="input" required /></div>
          <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" className="input" required /></div>
        </ActionForm>
        <p className="mt-4 text-sm">New here? <Link className="font-semibold text-brand-600" href="/register">Create an account</Link></p>
      </div>
      <div className="card text-sm">
        <p className="font-semibold text-slate-900 dark:text-white">Demo accounts (synthetic data)</p>
        <p className="mt-2">Admin: <code>admin@demo.test</code> / <code>Admin@12345</code></p>
        <p>Candidate: <code>candidate@demo.test</code> / <code>Candidate@123</code></p>
      </div>
    </div>
  );
}

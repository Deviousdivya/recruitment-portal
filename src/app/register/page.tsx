import Link from "next/link";
import { registerAction } from "@/lib/actions";
import { ActionForm } from "@/components/action-form";

export default function RegisterPage() {
  return (
    <div className="card mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Create candidate account</h1>
      <ActionForm action={registerAction} submit="Create account">
        <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" autoComplete="name" className="input" required /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" className="input" required /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" className="input" required minLength={8} /><p className="mt-1 text-xs">At least 8 characters, with a letter and a number.</p></div>
      </ActionForm>
      <p className="mt-4 text-sm">Already registered? <Link className="font-semibold text-brand-600" href="/login">Sign in</Link></p>
    </div>
  );
}

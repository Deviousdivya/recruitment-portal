import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { ThemeToggle } from "./theme-toggle";

export async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <Link href="/" className="mr-auto text-lg font-bold text-slate-900 dark:text-white">
          Talent<span className="text-brand-600">Hub</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-2 text-sm font-medium">
          <Link className="px-2 py-1 hover:text-brand-600" href="/">Jobs</Link>
          {user?.role === "CANDIDATE" && <Link className="px-2 py-1 hover:text-brand-600" href="/dashboard">My applications</Link>}
          {user?.role === "ADMIN" && <Link className="px-2 py-1 hover:text-brand-600" href="/admin">Admin</Link>}
          {user ? (
            <form action={logoutAction}><button className="btn-ghost">Sign out ({user.name.split(" ")[0]})</button></form>
          ) : (
            <>
              <Link className="btn-ghost" href="/login">Sign in</Link>
              <Link className="btn-primary" href="/register">Register</Link>
            </>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

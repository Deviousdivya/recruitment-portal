# TalentHub — mini recruitment portal

A full stack recruitment portal with **candidate** and **admin** views, built for the Synovo Full Stack Developer assessment. All data is synthetic.

- **Live demo:** see the link in the submission
- **Stack:** Next.js 15 (App Router, Server Actions) · TypeScript · Prisma · PostgreSQL · Tailwind CSS v4 · Zod · jose (JWT) · bcryptjs

## Features

**Candidate**
- Browse and search open jobs (text search + job-type filter)
- Register / sign in, apply with phone, resume link and cover letter
- "My applications" dashboard with a progress tracker (Applied → Screening → Interview → Offer → Hired) and withdraw while still in *Applied*

**Admin**
- Pipeline dashboard: counts per stage, filter by job / status / candidate name or email
- Application review page: candidate details, resume link, change status, private internal notes
- Job management: create, edit, close/reopen, delete

**General:** responsive layout, dark mode (persisted, respects OS setting), accessible labelled forms.

## Demo accounts (seeded, synthetic)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.test | Admin@12345 |
| Candidate | candidate@demo.test | Candidate@123 |

## Security decisions

- Passwords hashed with bcrypt (cost 11); sessions are signed JWTs in `httpOnly`, `sameSite=lax`, `secure` (prod) cookies.
- **Authorisation is enforced on the server** in the admin layout *and* inside every admin server action (`requireAdmin`), never only by hiding UI. Candidates can only withdraw their own applications (query scoped by `userId`).
- Public registration can only create `CANDIDATE` accounts; role is never read from form data.
- All input validated with Zod; resume links must be `https://` (blocks `javascript:` URLs); resume links open with `rel="noopener noreferrer nofollow"`.
- Prisma parameterised queries (no SQL injection); React escaping (no XSS); login uses a generic error message to prevent account enumeration; in-memory rate limiting on login/register.
- Security headers (HSTS, `X-Frame-Options: DENY`, `nosniff`, referrer and permissions policies). One-application-per-job enforced by a DB unique constraint.

## Run locally

```bash
cp .env.example .env            # set DATABASE_URL and AUTH_SECRET
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev                     # http://localhost:3000
```

Tests: `npm test` (unit), `npm run typecheck`, `npm run lint`; browser smoke test: start the app and run `npm run test:e2e` (needs Chrome).

## Data model

`User (CANDIDATE | ADMIN)` 1—n `Application` n—1 `Job`; `Application` has a unique `(jobId, userId)` and a status enum.

## Known limitations / next steps

Resume is a link rather than a file upload (would use object storage + virus scanning); rate limiter is per instance (use Redis in production); no email notifications.

## AI assistance disclosure

Built with assistance from Claude Code (AI). The author reviewed, tested and can explain all of the code.

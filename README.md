# Global AutoApply AI

Approval-first SaaS platform for Java backend job hunting, resume tailoring, cover-letter generation, and future Gmail/Playwright assisted applications.

## Phase 1 Status

Implemented:

- Monorepo with `apps/api`, `apps/web`, `packages/shared`, and `packages/config`.
- NestJS API with JWT auth, refresh-token rotation, DTO validation, Prisma, SQL Server schema, secure middleware, file upload validation, local/Cloudinary storage, AI provider abstraction, resume parsing, manual job intake, job matching, tailored resume generation, cover-letter generation, and dashboard summary.
- Next.js 15 web app with login, register, dashboard, resumes, jobs, job detail, matches, profile, and future module route visibility.
- Future-ready Prisma models for applications, Gmail accounts, email applications, email replies, recruiters, notifications, settings, audit logs, and approval-safe application state.
- GitHub Actions CI, tests, and an initial SQL Server migration.

Not enabled in Phase 1:

- Gmail sending.
- Playwright form submission.
- Automated job search scheduler.
- Application submission.

The approval invariant is built into the schema and UI: future submission channels must require an approved application record before sending or submitting anything.

## Architecture

```text
global-autoapply-ai/
  apps/
    api/      NestJS, Prisma, SQL Server, JWT, AI/document services
    web/      Next.js 15, TypeScript, Tailwind, React Query
  packages/
    shared/   shared product constants and types
    config/   shared runtime constants
```

Backend layers:

```text
Controller -> Service -> Prisma -> SQL Server
                    -> AI Provider
                    -> Storage Provider
                    -> Document Generator
```

AI provider architecture:

```text
AiService
  OpenAiProvider
  SafeLocalAiProvider
```

`SafeLocalAiProvider` is for local development and tests. Production should configure OpenAI via `OPENAI_API_KEY`.

## ERD Summary

```mermaid
erDiagram
  users ||--|| user_profiles : owns
  users ||--o{ resumes : uploads
  users ||--o{ refresh_tokens : rotates
  users ||--o{ jobs : creates
  users ||--o{ job_matches : receives
  users ||--o{ tailored_resumes : generates
  users ||--o{ cover_letters : generates
  users ||--o{ applications : approves
  users ||--o{ gmail_accounts : connects
  jobs ||--o{ job_matches : scored
  jobs ||--o{ tailored_resumes : tailored_for
  jobs ||--o{ cover_letters : written_for
  jobs ||--o{ applications : applied_to
  applications ||--o{ application_logs : logs
  applications ||--o{ email_applications : sends
  email_applications ||--o{ email_replies : receives
```

## API Contracts

Phase 1 active endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/profile`
- `PUT /api/profile`
- `PUT /api/profile/preferences`
- `PUT /api/profile/application-answers`
- `POST /api/resumes/upload`
- `GET /api/resumes`
- `GET /api/resumes/:id`
- `PUT /api/resumes/:id/active`
- `DELETE /api/resumes/:id`
- `POST /api/resumes/:id/parse`
- `GET /api/resumes/:id/preview`
- `POST /api/jobs/search`
- `POST /api/jobs/manual`
- `GET /api/jobs`
- `GET /api/jobs/latest`
- `GET /api/jobs/:id`
- `GET /api/jobs/matched`
- `POST /api/jobs/:id/save`
- `POST /api/jobs/:id/ignore`
- `DELETE /api/jobs/:id`
- `POST /api/matches/run/:jobId`
- `POST /api/matches/run-bulk`
- `GET /api/matches`
- `GET /api/matches/excellent`
- `GET /api/matches/:id`
- `POST /api/ai/tailor-resume/:jobId`
- `POST /api/ai/generate-cover-letter/:jobId`
- `GET /api/tailored-resumes`
- `GET /api/tailored-resumes/:id`
- `GET /api/tailored-resumes/:id/download/pdf`
- `GET /api/tailored-resumes/:id/download/docx`
- `GET /api/cover-letters`
- `GET /api/cover-letters/:id`
- `GET /api/cover-letters/:id/download/pdf`
- `GET /api/dashboard/summary`

Reserved for later phases:

- Applications approval APIs.
- Gmail OAuth/send/reply APIs.
- Playwright automation APIs.
- Recruiter CRM APIs.
- Notification/settings APIs.

## Local Setup

Requirements:

- Node.js 22+
- npm 10+
- SQL Server Express or SQL Server Developer Edition

Install:

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Generate Prisma client:

```bash
npm -w apps/api run prisma:generate
```

Run migrations when SQL Server is available:

```bash
npm -w apps/api run prisma:migrate -- --name init
```

Run apps directly:

```bash
npm -w apps/api run dev
npm -w apps/web run dev
```

API: `http://localhost:4000/api/health`

Web: `http://localhost:3000`

For SQL Server Express, enable TCP/IP in SQL Server Configuration Manager and use a fixed TCP port such as `1433`. Prisma does not use Python/SQLAlchemy URLs such as `mssql+aioodbc://...`; use a Prisma SQL Server URL:

```env
DATABASE_URL=sqlserver://localhost:1433;database=global_autoapply_ai;user=sa;password=YOUR_PASSWORD;trustServerCertificate=true
```

If you want to target the named instance from the URL you shared, configure SQL Server Express TCP/IP first, then use either the fixed port form above or a named-instance form:

```env
DATABASE_URL=sqlserver://CRM-PSG-REHMAN\\SQLEXPRESS;database=global_autoapply_ai;user=sa;password=YOUR_PASSWORD;trustServerCertificate=true
```

## Environment

Backend variables are documented in [apps/api/.env.example](apps/api/.env.example).

Frontend variables are documented in [apps/web/.env.example](apps/web/.env.example).

Production must set:

- `DATABASE_URL` using Prisma SQL Server format
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `OPENAI_API_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- Gmail variables before Phase 4
- Sentry variables before production launch

## Security Notes

- Passwords are hashed with BCrypt.
- Refresh tokens are rotated and stored hashed.
- DTO validation uses class-validator/class-transformer.
- Frontend forms use Zod.
- File uploads are limited to PDF, DOCX, and TXT.
- Generated application submission channels are disabled in Phase 1.
- Gmail tokens are modeled for encrypted-at-rest storage in future phases.
- npm audit currently reports zero vulnerabilities after dependency dedupe.

## Testing

```bash
npm -w apps/api run prisma:validate
npm -w apps/api run typecheck
npm -w apps/web run typecheck
npm -w apps/api run test
npm -w apps/web run test
npm -w apps/api run build
npm -w apps/web run build
npm audit --audit-level=high
```

Current tests cover:

- Auth registration defaults and approval-safe settings.
- Safe local AI matching and no unsupported skill insertion.
- Manual job intake and skill extraction.
- Dashboard summary counters.
- Frontend accessible button smoke test.

## Deployment

Frontend:

1. Push to GitHub.
2. Connect `apps/web` to Vercel or Render Static Site.
3. Set frontend env vars.
4. Deploy over HTTPS.

Backend:

1. Deploy `apps/api` as a normal Node.js web service on Render, Railway, Fly.io, or a VPS.
2. Configure SQL Server, Cloudinary, OpenAI, Sentry, and JWT secrets.
3. Run `npm -w apps/api run prisma:deploy`.
4. Confirm `GET /api/health`.

Database:

1. Use local SQL Server Express for development.
2. For public hosting, use a reachable SQL Server instance or managed Azure SQL Database.
3. Set `DATABASE_URL` in Prisma SQL Server format.
4. Run Prisma migrations.

## Phase Roadmap

1. Core MVP: auth, profile, resume upload/parse, manual job paste, AI match, resume tailoring, cover letters, dashboard.
2. Job Search Engine: sources, dedupe, latest filters, scheduler, bulk matching.
3. Approval Workflow: application preparation, previews, approvals, tracker, notifications.
4. Gmail Applications: OAuth2, email generation, send after approval, thread tracking, reply analyzer.
5. Playwright Assisted Apply: form detection, autofill, upload, CAPTCHA/sensitive stops, approved submit.
6. Recruiter CRM and Analytics: contacts, follow-ups, charts, timeline, interviews.
7. Production Hardening: monitoring, rate limiting, retries, audit logs, CI/CD, deployment docs.

## Example Phase 1 Flow

1. Register or log in.
2. Upload a master resume.
3. Paste a job description in Jobs.
4. Open the job detail page.
5. Run Match.
6. Generate tailored resume.
7. Generate cover letter.
8. Review generated outputs.

No application is sent in Phase 1.

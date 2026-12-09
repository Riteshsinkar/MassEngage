# MassEngage

A lead management platform for marketing teams, built with React, Vite and Supabase (Auth, PostgreSQL, Row Level Security).

## Features
- Email/password authentication with protected routes and session persistence
- Dashboard: lead counts, growth, status and campaign charts, recent leads and activities, campaign performance
- Leads: search, filters (status, campaign, source), sorting, pagination, add/edit/delete, status change, detail page, CSV export
- Campaigns: create/edit/delete, search and filters, details with related leads and performance
- Activities: calls, emails, meetings, follow-ups and notes on a timeline
- Reports: date filters, leads by month/status/campaign, conversion rate, CSV export
- Settings: update profile, change password, account information
- Each user can only see and change their own data, enforced by database policies

## Stack
React 18, Vite, React Router, Supabase JS, Recharts, Lucide icons, plain CSS (JavaScript, no TypeScript).

## Structure
```
src/
  components/ common/ layout/ leads/ campaigns/
  context/AuthContext.jsx
  pages/  AuthPage, Dashboard, Leads, LeadDetails, Campaigns, CampaignDetails, Activities, Reports, Settings
  services/ supabase, dashboard, lead, campaign, activity, report
  styles/index.css
supabase/ schema.sql, policies.sql, seed.sql
```

## Setup (Windows, VS Code)
1. Install Node.js LTS and open this folder in VS Code.
2. Create a project at supabase.com. In the SQL Editor run `supabase/schema.sql`, then `supabase/policies.sql`, once each on a fresh project.
3. Copy `.env.example` to `.env` and fill in the Project URL and the anon/publishable key (Project Settings > API Keys). Never use the service-role or secret key, and never commit `.env`.
4. In Authentication > URL Configuration, set Site URL to `http://localhost:5173` and add `http://localhost:5173/**` as a redirect URL.
5. `npm install`, then `npm run dev` and open the printed address. The dev server must stay running.
6. Register, confirm the email, log in.
7. Optional demo data: register first, then edit the email in `supabase/seed.sql` and run it once in the SQL Editor.

## Production build
`npm run build` creates `dist/`. Preview it with `npm run preview`. When deploying, set the two `VITE_` variables on the host and add the live site URL to Supabase Site URL and Redirect URLs.

## Troubleshooting
- "Add your Supabase URL and key": `.env` is missing or misnamed; restart `npm run dev` after editing it.
- "Site can't be reached" after the confirmation email: the dev server is stopped, or Supabase Site URL does not match your port.
- No email arrives: check spam. Supabase's built-in sender is rate limited; configure custom SMTP for heavier use.
- Pages load but show permission or "relation does not exist" errors: run `schema.sql` and `policies.sql` in order.
- PowerShell blocks npm: use `npm.cmd` or Command Prompt.

# Alma Bella Showcase

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://alma-bella-showcase.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ca1c9a64-7c23-471f-a560-7e8f02449b47).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Appointment requests

Before enabling requests in the deployed site, apply `drizzle/migrations/0003_appointment_requests.sql` to the connected Supabase project. It creates the private appointment table and row-level security policies. Only accounts with the existing `admin` role can view requests or change their status; public visitors can submit pending requests without creating an account. The existing admin role must be assigned to the studio's account in Supabase.

Studio hours are configured in `src/lib/booking-config.ts` as 8:00 a.m.–9:00 p.m. daily in the Africa/Nairobi time zone. The booking form offers 30-minute time preferences during those hours; the studio must still confirm availability. The booking horizon remains unlimited until a limit is specified. Customer reference pictures are attached manually in WhatsApp; the site only includes permanent public image URLs in prepared messages.


## Supabase on Vercel

In the Vercel project settings, add these environment variables for Production (and Preview if needed):

- `VITE_SUPABASE_URL` — the Supabase project URL
- `SUPABASE_URL` — the same project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — the Supabase publishable key
- `SUPABASE_PUBLISHABLE_KEY` — the same publishable key

The `VITE_` variables are used by the browser app; the server-side variables support server routes. Redeploy after changing environment variables. Never put a Supabase secret or service-role key in a `VITE_` variable.

Website analytics use a random per-tab session ID to estimate visitor sessions without storing names or IP addresses. Apply migrations `0006_site_media_and_analytics.sql` and `0009_visitor_sessions.sql` to Supabase for the admin dashboard totals and visitor counts.

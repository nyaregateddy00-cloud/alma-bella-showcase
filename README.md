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

Verified studio hours and any booking horizon can be configured in `src/lib/booking-config.ts`. The schedule is intentionally empty until Alma Bella confirms its hours. With no schedule configured, times are collected as preferences and the studio must confirm them. Customer reference pictures are attached manually in WhatsApp; the site only includes permanent public Pexels image URLs in prepared messages.


## Supabase on Vercel

In the Vercel project settings, add these environment variables for Production (and Preview if needed):

- `VITE_SUPABASE_URL` — the Supabase project URL
- `SUPABASE_URL` — the same project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — the Supabase publishable key
- `SUPABASE_PUBLISHABLE_KEY` — the same publishable key

The `VITE_` variables are used by the browser app; the server-side variables support server routes. Redeploy after changing environment variables. Never put a Supabase secret or service-role key in a `VITE_` variable.

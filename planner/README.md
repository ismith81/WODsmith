# WODsmith coach planner

The head coach plans workouts per week inside a planning period, such as a calendar year or a September to August season, and publishes weeks. Other coaches see only published versions.

This folder is a Vite + React app with Supabase for sign-in and storage, deployed on Vercel. It is separate from the workout generator in the repository root.

- `src/lib/` holds the pure rules (weeks, periods, publishing) and the Supabase client.
- `supabase/schema.sql` holds the tables, functions and row level security.
- `tests/` tests the rules and runs the schema against an in-process Postgres (PGlite).

## Commands

Run these in `planner/`:

```sh
npm install
npm test          # rules and schema tests
npm run dev       # local app on http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the build
```

## One-time setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open SQL Editor, paste all of `supabase/schema.sql` and run it. Run it again after a change to a function, policy or grant; it is safe to run twice.
3. Under Authentication > Users, add each coach with **Add user**. Only these accounts can sign in.
4. Under Authentication > URL Configuration, set the Site URL to the Vercel address and add `http://localhost:5173` to the Redirect URLs, so the sign-in link returns to the app.
5. Give each user a profile in the SQL Editor. Copy the user id from Authentication > Users:

   ```sql
   insert into public.profiles (user_id, role, name)
   values ('00000000-0000-0000-0000-000000000000', 'head_coach', 'Head coach');
   ```

   Use `'coach'` as the role for every other coach. A signed-in user without a profile sees nothing.
6. Copy `.env.example` to `.env.local` and fill in both values: the project URL (Integrations > Data API, without `/rest/v1/`) and the publishable key (Settings > API Keys, starts with `sb_publishable_`). Never use the secret key here.
7. In Vercel, import the repository, set the root directory to `planner`, and add the same two environment variables.

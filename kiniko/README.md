# KINIKO teacher website

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project settings. Set `VITE_API_URL` to the Express API origin (locally, `http://localhost:4000`).
3. Apply `backend/supabase/schema.sql` to the Supabase project and invite teachers through Supabase Authentication.
4. Start the API from `backend/` with `npm run dev`, then start this frontend with `npm run dev`.

The website's login accepts a teacher username and password. Express resolves the username to the invited Supabase Auth account; Supabase Auth handles passwords. Teachers can browse and send any quiz set, but the API only allows the owner to edit or delete it. Quiz questions are stored as relational rows and sent to Unity with the rest of the quiz data.

## Vercel

Deploy this `kiniko/` directory as the website project with the Vite preset, `npm run build`, and `dist` output. The included `vercel.json` handles React Router deep links. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_URL` in the Vercel project. Deploy `backend/` as a second Vercel project; deployment and environment-variable details are in [the API setup guide](../backend/README.md). Never expose the Supabase service-role key in the frontend.

For MAXHUB delivery setup, device polling, and acknowledgements, see [the API setup guide](../backend/README.md).

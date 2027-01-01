# KINIKO API

Express API for the KINIKO teacher website and Unity app. It uses Supabase Auth for teacher accounts and Supabase Postgres for quiz sets, devices, and delivery status.

## Current database ERD

```mermaid
erDiagram
  AUTH_USERS {
    uuid id PK
    text email
  }

  PROFILES {
    uuid id PK "FK auth.users.id"
    text username UK
    text email
    text name
    text short_name
    text role
    timestamptz created_at
  }

  QUIZ_SETS {
    uuid id PK
    uuid user_id FK
    text title
    text subject_id
    text grade_id
    text mode_id
    timestamptz created_at
    timestamptz updated_at
  }

  QUESTIONS {
    uuid question_id PK
    uuid quiz_id FK
    text description
    text image
    jsonb choices
    smallint correct_index
    integer time_duration
  }

  DEVICES {
    uuid id PK
    text name
    text location
    text brand
    text token_hash UK
    boolean enabled
    timestamptz last_seen_at
    timestamptz created_at
  }

  QUIZ_DELIVERIES {
    uuid id PK
    uuid batch_id
    uuid quiz_set_id FK
    uuid device_id FK
    uuid requested_by FK
    text status
    text error_message
    timestamptz created_at
    timestamptz updated_at
  }

  AUTH_USERS ||--|| PROFILES : "has profile"
  PROFILES ||--o{ QUIZ_SETS : owns
  PROFILES ||--o{ QUIZ_DELIVERIES : requests
  QUIZ_SETS ||--o{ QUESTIONS : contains
  QUIZ_SETS ||--o{ QUIZ_DELIVERIES : "sent as"
  DEVICES ||--o{ QUIZ_DELIVERIES : receives
```

`AUTH_USERS` represents the Supabase-managed `auth.users` table. Passwords and authentication credentials are managed by Supabase Auth. `profiles.username` is the teacher's login username; the profile links to the Auth email through its `id`, without duplicating that email in `profiles`.

Each quiz set belongs to one teacher and has one subject, grade, and game mode. A quiz set can contain zero or more questions and can have multiple delivery records. Each question can have text, an image, or both. Its answer choices are stored as a JSONB array; each choice can likewise contain text, an image, or both. `correct_index` is zero-based and nullable until a correct answer is selected. `time_duration` is measured in seconds and defaults to 60.

The implementation also maintains an internal `display_order` value to preserve the order supplied by the teacher when questions are saved; it is omitted from this simplified ERD. Gameplay may randomize the questions independently. Bubble Grab questions must have four answer choices; Move & Jump questions must have two.

`DEVICES` represents registered IFPs. `QUIZ_DELIVERIES` records delivery attempts. `batch_id` groups the per-device delivery records created by one send operation. Delivery statuses are `queued`, `delivering`, `delivered`, and `failed`. A delivery is considered successful only after the IFP acknowledges receipt.

Quiz ownership is permanent: only the owning teacher may edit or delete a quiz set, but any authorized teacher or admin may send a shared quiz set. Each delivery records the requesting profile so only the sender can retrieve that batch's status.
The API's `lastSentAt` value is derived from the latest delivery record rather than stored separately on `quiz_sets`.
Teachers and admins can browse shared quiz sets. The API requires every signed-in account to have a `profiles` row with a `teacher` or `admin` role. The teacher directory returns names for filtering and does not expose email addresses.

## Local API

1. Copy `.env.example` to `.env` and set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `CORS_ORIGINS`.
2. In the Supabase SQL Editor, run `supabase/schema.sql`.
3. Install dependencies with `npm install`, then start with `npm run dev`.
4. Create each MAXHUB device token using `npm run create-device -- "KINIKO MAXHUB" "Classroom"`. Configure the returned token in that device's Unity settings; it cannot be retrieved again.
5. Disable public sign-up in Supabase Authentication, set the website's deployed origin as the Auth Site URL and an allowed redirect URL, then invite each teacher by email. The profile trigger initially uses the email as the username; change `profiles.username` to the teacher's chosen, unique lowercase username in the Supabase Table Editor. Set `name` and optionally `short_name` in the user's metadata for display names. Teachers sign in with that username and their Supabase Auth password; the password hash remains managed by Supabase Auth.
6. Password recovery accepts either a teacher username or email at `POST /api/auth/password-recovery`. The API sends a Supabase recovery email back to the requesting allowed website origin at `/reset-password`; ensure the production website origin is in `CORS_ORIGINS` and its `/reset-password` path is allowed in Supabase Auth Redirect URLs. The reset page updates the password using the recovery session.

The website's Vite development server uses `VITE_API_URL=http://localhost:4000`.

## Vercel deployment

Deploy this repository as two Vercel projects:

1. **API:** Import the repository, set the Root Directory to `backend`, and deploy. Vercel detects the Express app exported from `app.js`. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` as API environment variables when your Supabase project is ready.
2. **Website:** Import the same repository as a second project, set the Root Directory to `kiniko`, use the Vite preset, build command `npm run build`, and output directory `dist`. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_URL` (the API origin only, without `/api`) for each Vercel environment.
3. Add the exact website origin, without a trailing slash, to the API's `CORS_ORIGINS`, then redeploy the API. Include each Preview origin too if you want to test previews.
4. Once Supabase is ready, add the deployed website URL to Supabase Auth's Site URL and allowed redirect URLs.

The website's `vercel.json` rewrites client-side routes to `index.html`, so refreshing a nested route works. The `/api/health` endpoint can be used to check the API deployment. Never put `SUPABASE_SERVICE_ROLE_KEY` in a `VITE_` variable or the website project.

## Unity delivery protocol

Send requests create one queued delivery per enabled device that has checked in within the last `DEVICE_ONLINE_WINDOW_SECONDS` (default 120 seconds). The current quiz is not interrupted; Unity must finish or otherwise make room for the current activity before loading queued work.

The Unity project polls while it is in `MainMenu`, opens the scene matching the received quiz set (`bubble-grab` → `BubbleGrab`, `move-jump` → `MoveAndJump`), and sends a heartbeat while a game is active. It acknowledges the delivery only after the gameplay accepts the questions. To configure the Unity app, create a `Device Connection Settings` asset from **Assets → Create → KINIKO**, place it at `Assets/Resources/DeviceConnectionSettings.asset`, and set `Api Base Url` to the API origin (without `/api`) plus the one-time token from `npm run create-device`. The settings asset is git-ignored because it contains the device credential; use a unique token per MAXHUB.

All device requests use `X-Device-Token`:

- While `MainMenu` is active, Unity calls `GET /api/device/deliveries/next` every five seconds. This also refreshes the device heartbeat; the endpoint returns `{ delivery: null }` when the queue is empty, otherwise `{ delivery: { id, batchId }, quizSet: {...} }`.
- During gameplay, Unity calls `POST /api/device/heartbeat` every 30 seconds to remain online without interrupting the current quiz.
- Unity downloads the quiz and its images, then opens the matching game scene. It automatically `POST`s to `/api/device/deliveries/:id/ack` after gameplay accepts the questions; no person needs to confirm.
- If it cannot load the quiz, `POST /api/device/deliveries/:id/fail` with `{ "message": "reason" }`.

The teacher website tracks `queued`, `delivering`, `delivered`, and `failed` states. The quiz set response contains `id`, `title`, `subjectId`, `gradeId`, `modeId`, `teacherId`, `questions`, and timestamps. Each relational question contains `id`, `text` (stored as `description`), optional `image`, `options` (stored as `choices`, each with `label`, `text`, optional `image`), `correctIndex`, and `timeDuration` in seconds. New questions default to 60 seconds; teachers do not edit the duration in the current website.

The Unity client downloads question and answer images from HTTPS URLs. Set delivery status to `failed` if the app cannot validate or load a quiz set.

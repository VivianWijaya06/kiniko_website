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
    text status
    text error_message
    timestamptz created_at
    timestamptz updated_at
  }

  AUTH_USERS ||--|| PROFILES : "has profile"
  PROFILES ||--o{ QUIZ_SETS : owns
  QUIZ_SETS ||--o{ PROFILES : requests
  QUIZ_SETS ||--o{ QUESTIONS : contains
  QUIZ_SETS ||--o{ QUIZ_DELIVERIES : "sent as"
  DEVICES ||--o{ QUIZ_DELIVERIES : receives
```

`AUTH_USERS` represents the Supabase-managed `auth.users` table. Passwords and authentication credentials are managed by Supabase Auth. `profiles.username` is the teacher's login username, while `profiles.email` is synchronized with the Auth email.

Each quiz set belongs to one teacher and has one subject, grade, and game mode. A quiz set can contain zero or more questions and can have multiple delivery records. Each question can have text, an image, or both. Its answer choices are stored as a JSONB array; each choice can likewise contain text, an image, or both. `correct_index` is zero-based and nullable until a correct answer is selected. `time_duration` is measured in seconds and defaults to 60.

The implementation also maintains an internal `display_order` value to preserve the order supplied by the teacher when questions are saved; it is omitted from this simplified ERD. Gameplay may randomize the questions independently. Bubble Grab questions must have four answer choices; Move & Jump questions must have two.

`DEVICES` represents registered IFPs. `QUIZ_DELIVERIES` records delivery attempts. `batch_id` groups the per-device delivery records created by one send operation. Delivery statuses are `queued`, `delivering`, `delivered`, and `failed`. A delivery is considered successful only after the IFP acknowledges receipt.

Quiz ownership is permanent: only the owning teacher may edit or send a quiz set. The database does not store a separate requester on each delivery because the owner can be derived through `quiz_deliveries.quiz_set_id` and `quiz_sets.user_id`.

## Local API

1. Copy `.env.example` to `.env` and set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `CORS_ORIGINS`.
2. In the Supabase SQL Editor, run `supabase/schema.sql`.
3. Install dependencies with `npm install`, then start with `npm run dev`.
4. Create each MAXHUB device token using `npm run create-device -- "KINIKO MAXHUB" "Classroom"`. Configure the returned token in the Unity app; it cannot be retrieved again.
5. Disable public sign-up in Supabase Authentication, set the website's deployed origin as the Auth Site URL and an allowed redirect URL, then invite each teacher by email. The profile trigger initially uses the email as the username; change `profiles.username` to the teacher's chosen, unique lowercase username in the Supabase Table Editor. Set `name` and optionally `short_name` in the user's metadata for display names. Teachers sign in with that username and their Supabase Auth password; the password hash remains managed by Supabase Auth.

The website's Vite development server uses `VITE_API_URL=http://localhost:4000`. For Vercel, deploy `kiniko/` and `backend/` as separate projects with `backend/` as the API project's root directory. Vercel detects the exported Express app in `app.js`. Set `VITE_API_URL` to the deployed API origin when building the website. Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and the exact frontend origin(s) in the API project's environment variables. Never put the service-role key in the website.

## Unity delivery protocol

Send requests create one queued delivery per enabled device that has checked in within the last `DEVICE_ONLINE_WINDOW_SECONDS` (default 120 seconds). The current quiz is not interrupted; Unity must finish or otherwise make room for the current activity before loading queued work.

All device requests use `X-Device-Token`:

- `POST /api/device/heartbeat` every 30 seconds to register as online.
- `GET /api/device/deliveries/next` to claim the next queued quiz. It returns `{ delivery: null }` when the queue is empty, otherwise `{ delivery: { id, batchId }, quizSet: {...} }`.
- When a delivery arrives, show the receiving popup in Unity. After the quiz is downloaded and ready, automatically `POST /api/device/deliveries/:id/ack`; no person needs to confirm.
- If it cannot load the quiz, `POST /api/device/deliveries/:id/fail` with `{ "message": "reason" }`.

The teacher website tracks `queued`, `delivering`, `delivered`, and `failed` states. The quiz set response contains `id`, `title`, `subjectId`, `gradeId`, `modeId`, `teacherId`, `questions`, and timestamps. Each relational question contains `id`, `text` (stored as `description`), optional `image`, `options` (stored as `choices`, each with `label`, `text`, optional `image`), `correctIndex`, and `timeDuration` in seconds. New questions default to 60 seconds; teachers do not edit the duration in the current website.

The Unity project is not in this repository; implement the polling and acknowledgement calls there before delivery status can advance beyond `queued`.

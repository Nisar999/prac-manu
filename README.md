# Practicals Portal

Public site for browsing and downloading practicals. Admin sign-in unlocks uploads, edits, and deletes.

Structure: Subject → Practical 1–10 → Parts (1A, 1B, …) → Files

## Setup

1. Create a Vercel project from this folder (or push it to GitHub and import it).
2. In the Vercel dashboard, add a **Neon Postgres** database and a **Blob** store to the project. Both fill in `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN` automatically.
3. Add `ADMIN_PASSWORD` and `ADMIN_SECRET` in Project Settings → Environment Variables. Use a long random value for `ADMIN_SECRET`.
4. Run `schema.sql` in the Neon SQL editor once.
5. Deploy. Open the site, click **Admin**, and sign in.

## Local development

    npm install
    cp .env.example .env.local   # fill in the values
    npm run dev

## Notes on privacy and access

- Anyone with the link can browse. Uploaded files get long random URLs, but they are public, so do not upload anything you are not allowed to share.
- No accounts are created for visitors, so the site stores no personal data about classmates.
- The admin cookie is httpOnly and signed with `ADMIN_SECRET`. Log out on shared computers.

# Runbook

What to do when SALURA breaks. Each scenario matches a row in [failure modes](failure-modes.md). Commands run from the repository root.

## Deploy

**Vercel (public demo):**
1. If the release adds a file in `packages/db/migrations`, run it first against production: set `DATABASE_URL` in `.env`, then `pnpm db:migrate`.
2. Push to the branch Vercel deploys. The build runs `pnpm build:vercel`.
3. Confirm: open the URL, sign in, send `kirim yang biasa ya` as a warung in **Percakapan**.

**Docker:**
```bash
docker compose up -d --build
```
Confirm: `curl -fsS http://localhost:8787/health` returns `{"ok":true,...}`.

## Roll back

- **Vercel:** Deployments → pick the last good deployment → Promote / Instant Rollback. Confirm with the same check as Deploy.
- **Docker:** `git checkout <last-good-commit>` then `docker compose up -d --build`.
- **Database:** there are no down-migrations. A migration that breaks data must be reversed with a new forward migration, or by restoring a Supabase backup.

## Voice or photo escalated
- **Symptom:** voice notes or photos always go to the approval queue.
- **Check:** `STT_*` and `VISION_*` are set; the escalation reason in **Persetujuan**.
- **Fix:** set the variables; for Nous Portal use `STT_API=chat` (see `.env.example`).
- **Escalate to:** the STT / vision provider.

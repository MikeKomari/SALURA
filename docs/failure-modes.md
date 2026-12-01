# Failure modes

What breaks, how we notice, and what happens next. There is **no automated alerting yet**: every "how we detect it" below needs someone to look. Links go to the [runbook](runbook.md).

| Component | Failure | How we detect it | What users see | What happens automatically | What a human does |
|---|---|---|---|---|---|
| Speech-to-text / vision | Provider down or not configured | Escalation reason in approval queue | Voice note or photo goes to an admin | Escalates instead of guessing | [Voice or photo escalated](runbook.md#voice-or-photo-escalated) |
| Bad deploy | New version broken | Login fails; errors in Vercel logs | Console or chat broken | None | [Roll back](runbook.md#roll-back) |
| Bad deploy | Code needs a migration not yet run | Vercel logs: missing column/table | Errors on affected screens | None (function never migrates) | Run `pnpm db:migrate`, see [Deploy](runbook.md#deploy) |
| Secrets | `CRON_SECRET`, `LLM_API_KEY`, passwords missing or expired | Cron routes refuse; LLM errors in trace; production run creates no accounts | Daily runs stop; replies escalate; nobody can sign in | None | Set the variable in Vercel / `.env`, redeploy |

## Gaps (no signal yet)
- No alerting on any of the above.
- No down-migrations: a schema change cannot be rolled back automatically.

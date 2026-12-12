# Architecture rules

- Keep temporary content-review entry routing in `src/lib/access-mode.ts`; it changes navigation only, never sessions or database permissions.
- Keep the single sign-in form in `OtakuGoAuth`; `/` selects the entry destination and `/auth` retains the real form for later activation.
- Render the existing storage-dependent dashboard within `ClientOnly` to prevent server/client storage mismatches.
- Keep available game metadata in `game-catalog.ts` and require a matching player for every typed game ID; derive statistics from that catalog to avoid nonfunctional entries and stale counts.

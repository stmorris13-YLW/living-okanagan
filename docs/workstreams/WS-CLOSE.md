# WS-CLOSE

| Field | Value |
|---|---|
| Task | the map's buttons lie over the button that closes a tall card, on a phone (Q143) |
| Status | ready for validation |
| Branch | `claude/close-button` |
| Owner | the session `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Owns | none |
| Interfaces | none |
| On main | none, or what of it (pull request number) |
| Kind | new |
| Queue item | `Q143` |
| Authorisation | the user, 31 December 2026: asked "Do you want me to fix the covered close button now, in its own pull request?", they answered "open the pull request once the review is done". Read as: fix it, have it reviewed, then open its pull request. Not: the merge, a map release, the rest of Q129 |
| Session | `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Worktree | the session's own container, `/home/user/living-okanagan-close` |
| Agreed shared files | none |
| Modifies | `web/src/style.css` `tests/phone-card.test.ts` `docs/WORK-QUEUE.md` `docs/changes/` |
| Depends on | nothing |
| Tests | on `01d4a02`, and one word of the queue since: types clean; Kelowna 1828 passed, 3 skipped; Boston 2656 passed, 36 skipped; Seattle 1235 passed, 35 skipped; Toronto 1251 passed, 32 skipped; Kelowna and Boston built. In Chromium with software drawing, with the tall card of a playground, at the time the map opened with (a winter morning): what a touch meets at eleven sizes before and after, 320 by 568 to 1280 by 800; touches at the closing button and then the ruler; the keyboard; the card in its green dress. By night and in summer it was not looked at: the card and the buttons are the same then. Not tried: a real phone, Safari, Firefox |
| Next action | the user decides on the merge. After it, on an iPhone: the ruler, "Done", then a tall card and its closing button |
| Stopped at | `c85034b` |
| Done | on a phone held upright an open card lies over the buttons of the map and lets nothing through; its closing button is met at the first touch |
| Not done | none |
| Reviewed | `c85034b`, by second-agent: nothing to put right. It tried `2910bc9` itself at sixteen sizes and found that the green dress of the card let the buttons shine through, put right in `01d4a02` |
| Defects | none known. A tall card covers "back", the ruler and the picture until it is closed. In Safari a button that gets the focus back after "Done" may count as reached with the keyboard, and the buttons would then lie over the card as before: not tried |
| Decisions | none |
| Ready to integrate | yes; the merge is the user's, and no map release is needed |

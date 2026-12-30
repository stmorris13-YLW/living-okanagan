# What changed, a file for each

What visitors, or the people who build here, would notice. **Each change has a file of its own**, so that two branches never write at the same spot. Until 30 December 2026
everything was one list, [CHANGELOG.md](../../CHANGELOG.md), and there nearly every pull request met the one before it. What stands in that list stays there.

Add a file called `<date>-<name>.md`, where the name is your workstream's, in small letters: `2026-12-30-changelog.md`. A second change on one day gets a longer name.

```md
# Play parks (29 December 2026)

- **Play parks**: a layer with 38 playgrounds of Kelowna.
- **Engine, for any city:** what another city gets, or that it stays as it was.
```

- The first line is the title, with the date in brackets, the same day as in the name. If it shows only with a map release, say so there: `(29 December 2026, with the map ...)`.
- Edit only your own file. The newest is last in the folder, and no list of them is kept: that would be one spot again.

`tests/changes.test.ts` checks the names and titles, and that no new title goes into the old list.

# Recovered work

**An archive. Never merge this branch, and never build or deploy from it.** It shares no history with `main`, and holds no part of the site.

It keeps unfinished code that was only in cloud containers on 24 December 2026, when eight workstreams of Living Okanagan were paused. Nothing here has been
applied to any branch. To use an idea from it, read it and write it again on a current branch. The code comes under the same licence as the project.

| File | From | What it is |
|---|---|---|
| `golf/golf-dropped-beaches-courts.patch` | golf workstream | Everything golf had begun for beaches, courts, trails and boats, before it cut back to golf alone. For `7992517` |
| `golf/golf-dropped-companion-edits.patch` | golf workstream | Four small edits that went with it and are not in that patch. For `7992517`; applies after it |
| `golf/golf-dropped-unique-parts.py` | taken from the first patch | Only the parts no other branch has, to read. Not a working part of the build |
| `pandosy/stash-cdb6e06.patch` | Pandosy workstream, stash "pandosy before downtown's detail" | An earlier way of building Pandosy Village, since replaced. For `06fee13` |
| `pandosy/stash-3b2e61e.patch` | Pandosy workstream, stash "pandosy on downtown's detail" | Earlier versions of about a dozen lines that are better in `ed83381`. For a merge of `06fee13` and `e77345c` |

## Golf

- **Found nowhere else:** a list of every beach with its outline, area, water level and shoreline (140 of them in a trial run); farmers' markets, campgrounds and skating rinks as places; names for beaches and
  courses from a hand-kept file, which was never written.
- **Done elsewhere:** golf holes became `golf.py` on the golf branch. Courts, fields, named trails, docks and links to a place's own page are on the courts branch, as good or better.
- No page code ever read what this wrote.
- Its 10 tests pass: `python3 tools/bake/test_play.py`, once applied to `7992517`.

## Pandosy

**Never apply `stash-cdb6e06.patch` to current code.** It gives ground types 44 to 46 and wall colours 18 to 20 meanings that they do not have on `main` or in what is proposed since.

- **Ideas in `cdb6e06` not found in the later version:** shopfronts with lit windows, signs and awnings on the walls that face a street, as many as the City lists shops there; paving on the street's own land in front of shops.
  What the shopfronts look like is made up.
- **`3b2e61e` holds nothing that is still needed.** It is here so that nothing had to be judged for the last time.
- Both hold the whole of `cities/kelowna/areas.geojson`, which is why they are large. That file is the same in `ed83381`.
- The two stashes themselves were not touched: they were still in the Pandosy session's checkout when this was made.

## Mission Creek

Nothing had to be kept. The two things it replaced were a download that can be made again (`layers.pkl`, from Overture Maps release 2026-12-16.0) and nine map tiles that are
the same, by checksum, as those in the published map.

## Checked

`SHA256SUMS` has the checksums: `sha256sum -c SHA256SUMS`.

| File | How it is known to be complete |
|---|---|
| `golf-dropped-beaches-courts.patch`, both stash patches | made a second time, separately, from the sessions' own records and the base commits: the same checksums as the sessions gave for theirs |
| `golf-dropped-companion-edits.patch` | made again from the session's recorded edits, by the same steps that gave the first patch exactly. The original files no longer exist, so there is no checksum of theirs to compare |
| `golf-dropped-unique-parts.py` | cut from the first patch, unchanged but for its opening lines |

Every file was searched for credentials, personal details, private addresses and paths before it was published; none were found.

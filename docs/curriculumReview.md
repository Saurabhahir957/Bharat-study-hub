# Maharashtra curriculum inventory review

This audit compares the saved catalogue, index, lessons, source register and cached link checks at the December 2026 checkpoint. It does not establish the current official prescription. No new publisher fetches were made for this review.

## What is represented

The filter on [resources](../data/resources.json) is board MSBSHSE, category textbooks, a single grade and a published record. An indexed book has at least one entry in [chapters](../data/chapters.json). Headings include literary pieces, subsections and parallel editions. Each subject count uses distinct subject labels within that grade.

| Class | Books | Indexed books | Headings | Subject labels | Recorded languages |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 | 1 | 1 | 48 | 1 | English |
| 2 | 1 | 1 | 38 | 1 | English |
| 3 | 1 | 0 | 0 | 1 | English |
| 4 | 1 | 0 | 0 | 1 | English |
| 5 | 1 | 0 | 0 | 1 | English |
| 6 | 1 | 0 | 0 | 1 | English |
| 7 | 1 | 0 | 0 | 1 | English |
| 8 | 20 | 12 | 207 | 6 | Bengali, English, Gujarati, Hindi, Kannada, Marathi, Sindhi, Telugu, Urdu |
| 9 | 6 | 6 | 76 | 5 | English, Hindi |
| 10 | 13 | 13 | 141 | 7 | English, Hindi, Marathi |
| 11 | 16 | 16 | 185 | 13 | English |
| 12 | 21 | 21 | 211 | 15 | English, Marathi |
| Total | 83 | 70 | 906 | | |

All 83 IDs and source URLs are distinct. The 78 numeric edition IDs match the publisher PDF filenames. The other five use Class 8 aliases. No edition had a repeated heading after trimming and case folding. Each of the 15 reader lessons with a source beginning `mh-` matched an exact title within its source book. The [link cache](../data/checks.json) labels all 83 URLs reachable. All 83 year fields are blank. Keep session status pending and consult the [Class 8 session evidence](mhClass8Session.md).

## Mapping risks and next checks

- Preserve the source edition and ordered position together. Printed numbers restart in `mh-1002030024` after 12 Hindi pieces, in `mh-1002030027` after 11 and in `mh-1103000662` after four IT topics. Class 12 Economics `mh-1203020029` splits printed chapter 3 into 3A and 3B. The fourth indexed entry is Elasticity of Demand. Any change to order needs a migration of study records and local progress.
- Class 10 Marathi and Hindi Maths II each end at entry 6 in the current index. English Maths II has seven. Compare [Marathi](https://books.ebalbharati.in/pdfs/1001000609.pdf) and [Hindi](https://books.ebalbharati.in/pdfs/1002000609.pdf) against their own contents before adding or translating headings. The [Marathi Kumarbharati index](https://books.ebalbharati.in/pdfs/1001030024.pdf) needs a full page-by-page check because only two titles are stored.
- Class 9 and 10 History and Political Science currently list 10 and 9 history headings respectively. Check both books for separately numbered Political Science sections. Class 9 Maths I is catalogued in English and Maths II in Hindi. Do not combine them into one medium.
- The 13 unindexed books comprise the five Class 3–7 English mathematics books, Class 8 Hindi Geography and History and Civics, and Class 8 Mathematics in Bengali, Gujarati, Kannada, Sindhi, Telugu and Urdu. Obtain independent indexes for each.
- Classes 11 and 12 have different Mathematics and Statistics editions with identical student-facing titles. Codes ending 20423 and 20424 are tagged Science and Arts, while 30418 and 30419 are tagged Commerce. Class 12 IT editions 1203010498, 1203010499 and 1203010500 are respectively tagged Arts, Commerce and Science. Keep them distinct even if chapter titles coincide. Class 11 and 12 English have blank stream tags. Verify placement and optional combinations from current board notices before assigning them.
- A book's recorded language alone does not verify all available teaching mediums. Confirm language courses and medium-specific combinations with the issuing authority.

## Gemini research reconciliation

Of the 19 research leads in [SOURCES.json](../SOURCES.json), two exact URLs already occur in the resource catalogue. SRC-EB-06 matches `mh-1203040026` and SRC-MB-01 matches `ref-1`. Reuse these identities. The other 17 require separate classification before any catalogue import. The four MSCERT maths banks and their index are documented in [SSC evidence](sscEvidence.md). Their practice status does not authenticate any past exam question.

The Class 12 Biology pilot title matches the first entry of `mh-1203030421`. This match alone cannot validate the supplied exercise identifiers, marks, solutions, redistribution terms or academic year. Keep those candidates out of published totals until checked against the edition and approved.

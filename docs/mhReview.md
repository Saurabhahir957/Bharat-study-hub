# Maharashtra independent content review · 26 December 2026

Run `node tests/mh-content.mjs` from the project root. The suite reads the local curriculum, public catalogue and latest publisher check records. It makes no requests and changes no data. For refreshes, use the approved publisher link audit separately. A reachable PDF and a prescribed textbook for a particular academic session require different evidence.

## Results

| Scope | Result and limits |
| --- | --- |
| Textbooks | All 27 added Balbharati editions matched the published edition ID, language, subject, grade and official HTTPS URL. All had HTTP 200 in the audit cache. |
| Contents | The imported catalogue preserved 177 ordered Standard Eight entries in 10 editions. The other 10 Standard Eight books and seven primary or middle-school books have no mapped chapters in this batch. The total includes parallel editions and literary pieces. |
| Selected exercises | All 52 maths records have distinct exercise and question references, at least two steps and a positive PDF page reference on the expected publisher URL. They span all 17 English maths chapters. The suite independently recomputed 27 numerical answers including cube roots, statistics, equations, compound interest, mensuration and chords. |
| Notes and quizzes | Each of 17 English maths chapters and 19 English science chapters has a structured note, two MCQs and three additional items. The suite checked 72 unique MCQ prompts, valid options and explanations, 36 true or false answers, 36 blank keys and 36 matching sets. It compared the 34 maths MCQ keys to reviewed results and recalculated six science answers. |
| Papers | 72 unique two-mark written prompts form 36 chapter checks. Each two-mark answer has two one-mark criteria. The eight unit, four term and two whole-book arrangements match the chapter questions and answers, with one question per listed chapter. For each subject, the units together, the terms together and the whole-book paper each cover the indexed sequence exactly once. |

I reviewed the selected solution reasoning and worked arithmetic, the science concepts and keyed responses, and the written bank against its keys. Review led to clarification of the line of action of opposing forces and explicit geometry assumptions in three maths MCQs. After those edits the regression suite passed. The calculations include a 1,408 L cylinder using the stipulated approximation for π and a 756 cm² triangle using Heron's formula. The thermal scale example correctly distinguishes a temperature reading from a temperature change.

## Outstanding verification

These are editorial and automated checks. A qualified educator still needs to compare each selected prompt and diagram with its exact printed exercise, verify the page in the current edition and assess explanations, translations and marking criteria for classroom use. Some prompts depend on figures or data in the linked book. Regional script lists have only structural checks here. This review does not establish current session prescriptions, full solution coverage or official assessment patterns. See [assessment scope](mhAssessment.md) for the independent practice design.

The site team handles browser, security and production checks separately. Re-run this suite after edits, including changes to chapter order or answer keys. A test failure after a legitimate edition change requires checking dependent lessons and answers against the revised book.

## Extended checks after integration

The initial review above covered maths and science. The team expanded the structural checks to 84 notes, 168 MCQs, 252 mixed prompts, 149 selected answers and 121 paper arrangements. Each entry in the five indexed English-medium books has a selected exercise or reading response. The 149 include 52 maths, 39 science, 20 geography, 20 history and civics and 18 English answers. English includes subparts and an in-text prompt. The geography field questionnaire is an example. PDF page 78 contains the relevant voting machine questions. The response is not an actual field observation.

Each answer must have an edition-matched publisher URL, a page anchor, a question identifier and at least two explanatory steps. Structural checks cannot establish whether an interpretation is complete or a printed reference is the right one. The extended corpus still needs an independent teacher check of each question, solution, translation, suggested marking rule and interactive diagram.

Primary mathematics books for Classes 1 and 2 now include 48 and 38 index entries respectively. They were drawn from page 10 of each publisher PDF. Coverage beyond those index entries remains open. The class-by-class record is in [MH_TRACKER.md](../MH_TRACKER.md).

The final expanded checks include five independent chapter banks in English. In the combined book, Civics 1–6 map to index positions 15–20. Each of the 18 English lessons is a skills exercise. The chapter tracker uses contents position for navigation, retaining printed lesson labels where the publisher uses separate numbering.

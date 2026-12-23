# Known limitations

## Content

- There are 50 directory entries, with a mixture of national, state, regional and open-school bodies. The Ministry snapshot is historical. Some names and domains have changed. Present-day recognition, every jurisdiction, all class ranges, academic sessions and stream combinations have not been established. The grade shortcuts are provisional.
- There are 76 external resources. 60 returned nonempty HTTP 200 responses. The rest include 14 inconclusive robots checks, one redirect and one pending status. The checker does not follow redirects or certify the document’s authenticity. Inconclusive links are labelled. Publisher sites may change or impose regional restrictions.
- Board-tagged publisher resources cover 27 entries. The remaining entries have directory-level coverage. 19 of the 28 original modules reference CBSE syllabuses. The other nine are general practice. Grade 1–12 access does not imply all subjects or textbooks are present. The strongest coverage is Class 10 mathematics and science. The site contains no complete set of official board papers, full textbook solutions, or guidebooks.
- Original teaching materials, exam guides and questions require independent educator review. The 56 school MCQs double as flashcards. The seven competitive drills have three questions each and do not simulate complete official examination formats. Video learning uses links to publisher platforms and schedules.
- The interface is in English. Original lessons include 27 in English and one in Hindi. Other languages are medium filters for known collections, with explicit empty states. Some publishers offer different subjects by medium. An alternate-language pairing exists for equivalent fractions only.

## Operation

- The preview is private. No public domain, remote repository, live Supabase project, payment service, analytics, ad account or feedback inbox was configured. The staff interface is a local CLI. Feedback requires downloading a JSON report and sharing it with an authorized operator separately.
- Study progress is device- and browser-specific. Clearing site storage, private browsing or storage eviction can remove it. A running timed mock may reset after navigation or refresh. Only selected original lesson pages are saved for offline reading. Publisher PDFs, videos and live official sites require connectivity.
- Search indexes public catalogue metadata and lesson text on the client. It tolerates simple single-character spelling errors. It does not search inside external PDFs or translate queries. Split the index and lesson bundles before large-scale ingestion.
- Tests used local Chromium and simulated viewport sizes. Physical Android/iOS devices, Safari, Firefox, assistive technology, external production hosts, sustained load and live Supabase were not tested. Accessibility automation covers a subset. A local Lighthouse result cannot predict field metrics.
- The release needs a qualified content and privacy review. Free hosting quotas can change. See DEPLOYMENT_GUIDE.md for rollout steps.

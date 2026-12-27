# SSC study room release

## Linear equations checkpoint

Practice Sets 1.3–1.5 added 20 worked answers. The two SSC books now have 66 solutions. Next is Problem Set 1 on PDF pages 37–39. The staged build passed with 167 routes, along with data, import, lint and Class 8 content checks. The Chromium test in tests/ssc-linear.mjs checked 36 answers and source links, with layout at 320, 768 and 1440 pixels. Educator review pending.

The existing Cloud preview on port 3000 serves the staged production build. The prior build remains in .cache/release-k990mlqz/previous-dist. The private preview serves the Class 10 study room locally and returned 401 to an unauthenticated external request. Indexing remains disabled. No separate public hosting workflow was found in the checkout.

Use /class/10?board=MSBSHSE&book=mh-1003000608&chapter=3 for Arithmetic Progression. Change the final book digit to 9 for Mathematics II. No PDF is served by this repository. Classroom use needs publisher access for external links.

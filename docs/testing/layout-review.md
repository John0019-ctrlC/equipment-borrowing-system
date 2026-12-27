# BorrowBuddy layout checks

Edge rendered 32 page and role combinations and seven expanded forms or dialogs at 360, 390, 820 and 1440 CSS pixels. The 156 samples used isolated test records. No horizontal document overflow, clipped measured controls or visible hidden controls were detected. The notification badge intentionally extends outside its icon and is excluded from the clipping check. Members edit and cancel visibility was checked separately.

The Google profile template used a simulated profile. Google authentication and real phones were not tested. The scripted geometry checks do not cover every possible text value. See layout-results.json, layout-regression.txt and tests/layout.cjs. The optional layout test needs Playwright and Edge. Set LAYOUT_DIR to an empty output directory and CAPTURE=1 to save screenshots.

# Accessibility test with Playwright + axe-core (written by Claude Code)

Companion project for the Tester 2.0 bonus episode:  
**Claude Code + Playwright + axe-core: WCAG 2.2 AA Accessibility Test Without Coding**  
▶ Video: https://youtu.be/1tGPOkNbZSw

The test opens the Deque University **Mars Commuter** demo page (built with accessibility bugs on purpose),
scans it with axe-core for **WCAG 2.0 / 2.1 / 2.2 Level A and AA** rules, prints a readable list of every
violation, outlines each failing element in red, and attaches the full axe results to the HTML report.

> Expect the test to FAIL. The page has known accessibility problems; a failure with a list of violations means the test works.

## What you need
- Node.js, a current LTS version (22 or 24): https://nodejs.org
- Any code editor (the video uses VS Code with the Claude Code extension, but you don't need Claude to run this project)

## Run it (3 commands)
Open a terminal in this folder:

```
npm install
npx playwright install chromium
npm test
```

Watch it run in a visible browser, slowed down like in the video:

```
# macOS / Linux
SLOWMO=500 npm run test:headed
# Windows PowerShell
$env:SLOWMO=500; npm run test:headed
```

Open the HTML report (errors, every step, and the `axe-results.json` attachment):

```
npm run report
```

## Files
- `playwright.config.ts`: Chromium only, HTML reporter, 2-minute timeout, optional slow motion
- `tests/mars-a11y.spec.ts`: the test, with a plain-English comment on every line

## Rebuild it yourself with Claude Code
These are the four prompts used in the video, in an empty folder, with Claude Code in **Manual** mode.

### Prompt 1
```text
I'm a manual accessibility tester and new to automation. In this empty folder, set up a Playwright project in TypeScript for accessibility testing:
1. Initialise npm.
2. Install @playwright/test and @axe-core/playwright as dev dependencies.
3. Install the Chromium browser for Playwright.
4. Create a simple playwright.config.ts that uses Chromium only and the HTML reporter.
Before each step, explain in one simple sentence what it does and why. Don't write any tests yet.
```

### Prompt 2
```text
Now write my first accessibility test in tests/mars-a11y.spec.ts.
1. Open https://dequeuniversity.com/demo/mars/
2. Scan the page with axe-core, checking only WCAG 2.0, 2.1 and 2.2 Level A and AA rules (tags: wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa).
3. If there are violations, the test should fail and print a readable list of each one: rule id, impact, WCAG success criterion, number of elements affected, and the help link.
4. Attach the full axe results to the HTML report as JSON.
Add plain-English comments so a beginner can follow every line. Don't run it yet.
```

### Prompt 3
```text
Run the test now. Then explain the results to me like a manual accessibility tester:
- How many violations were found, and which WCAG success criteria do they map to?
- Which ones would hurt real users the most, and why?
- What could this automated scan NOT check on this page, that I still need to test manually?
```

### Prompt 4
```text
I want viewers to watch the test happen. Update the setup so the browser opens in headed mode (visible on screen) and runs a little slower (slowMo 500 ms). After the axe scan, draw a thick red outline around every element that failed, scroll slowly down the page so we can see them, and keep the browser open for 10 seconds before it closes. Then run the test again.
```

## Important
- Automated scans find only part of the accessibility issues. Keyboard, screen reader, zoom/reflow,
  form errors and media still need manual testing.
- Only scan sites you own or have permission to test. To test your own page, change the URL in `page.goto(...)`.
- Review every change an AI makes to your code, and verify any numbers it gives you.

## Credits
- Practice page: Deque University Mars Commuter demo, https://dequeuniversity.com/demo/mars/
- axe-core by Deque Systems (MPL-2.0), Playwright by Microsoft (Apache-2.0)

License: MIT (this project's own files)

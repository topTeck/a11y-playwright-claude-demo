// Bring in the two tools we need from Playwright:
// - "test" lets us define a test.
// - "expect" lets us check that something is true (and fail the test if it isn't).
import { test, expect } from '@playwright/test';

// Bring in AxeBuilder, which runs the axe accessibility engine on a page.
import AxeBuilder from '@axe-core/playwright';

// The WCAG rule groups we want axe to check. axe calls these "tags".
// We only check Level A and AA rules from WCAG 2.0, 2.1 and 2.2.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// axe labels each rule with tags such as "wcag143" (meaning success criterion 1.4.3).
// This helper turns those tags into readable criteria such as "1.4.3".
function getSuccessCriteria(tags: string[]): string {
  const criteria = tags
    // Keep only tags that are "wcag" followed by digits only, such as "wcag143" or "wcag1410".
    // Group tags such as "wcag2aa" contain letters after the number, so they are skipped.
    .map((tag) => tag.match(/^wcag(\d)(\d)(\d+)$/))
    // Throw away tags that didn't match.
    .filter((match) => match !== null)
    // Join the pieces with dots: "1", "4", "3" becomes "1.4.3".
    .map((match) => `${match![1]}.${match![2]}.${match![3]}`);

  // Some rules (best practices) have no success criterion, so we say so plainly.
  return criteria.length > 0 ? criteria.join(', ') : 'none listed';
}

// Define the test. The name in quotes is what you'll see in the report.
// "page" is a fresh browser tab Playwright gives us.
// "testInfo" lets us add extra things, such as files, to the HTML report.
test('Mars demo page has no WCAG 2.x A/AA violations', async ({ page }, testInfo) => {
  // Step 1: Open the Mars demo page.
  // "domcontentloaded" means: carry on once the page's HTML is ready.
  // We don't wait for the full "load" event, because a slow embedded item on this page
  // can keep it from firing for more than 30 seconds, even though the content is already there.
  await page.goto('https://dequeuniversity.com/demo/mars/', { waitUntil: 'domcontentloaded' });

  // Wait until the demo banner text at the top is visible, so we know the content has appeared.
  await expect(page.getByText('This web page is for demonstration purposes')).toBeVisible();

  // Step 2: Scan the page with axe, checking only the WCAG tags listed above.
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  // Step 4 (done before the check so it's saved even when the test fails):
  // attach the full axe results to the HTML report as a JSON file.
  await testInfo.attach('axe-results.json', {
    body: JSON.stringify(results, null, 2), // Turn the results into neatly indented text.
    contentType: 'application/json', // Tell the report this is a JSON file.
  });

  // --- Show the failures on screen for viewers ---

  // Collect the location of every element that failed a rule.
  // axe describes each element's location as a list of CSS selectors. Usually there is one,
  // but an element inside an iframe (such as the YouTube player) has two: first the iframe,
  // then the element inside it. We can't draw inside another website's iframe,
  // so for those we outline the iframe itself (the first selector).
  const failedSelectors = results.violations.flatMap((violation) =>
    violation.nodes.map((node) => String(node.target[0])),
  );

  // Draw a thick red outline around each failed element.
  // "page.evaluate" runs this code inside the browser page itself.
  await page.evaluate((selectors) => {
    for (const selector of selectors) {
      // Find every element on the page that matches this selector.
      for (const element of document.querySelectorAll<HTMLElement>(selector)) {
        // A 5-pixel solid red outline, set as "important" so the page's own styles can't hide it.
        element.style.setProperty('outline', '5px solid red', 'important');
        // Leave a small gap between the element and the outline so both are easy to see.
        element.style.setProperty('outline-offset', '2px', 'important');
      }
    }
  }, failedSelectors);

  // Scroll slowly from the top to the bottom of the page so viewers can see each outline.
  await page.evaluate(() => window.scrollTo(0, 0)); // Start at the very top.
  const pageHeight = await page.evaluate(() => document.body.scrollHeight); // How tall the page is, in pixels.
  for (let scrolled = 0; scrolled < pageHeight; scrolled += 300) {
    await page.mouse.wheel(0, 300); // Scroll down 300 pixels, like turning the mouse wheel.
    await page.waitForTimeout(700); // Pause briefly so viewers can look before the next scroll.
  }

  // Keep the browser open for 10 seconds (10,000 milliseconds) before the test finishes.
  await page.waitForTimeout(10_000);

  // Step 3: Build a readable list of each violation (each failed rule).
  const report = results.violations
    .map((violation, index) =>
      [
        `${index + 1}. Rule: ${violation.id}`, // The axe rule that failed, e.g. "color-contrast".
        `   Impact: ${violation.impact}`, // How serious it is: minor, moderate, serious or critical.
        `   WCAG success criterion: ${getSuccessCriteria(violation.tags)}`, // e.g. "1.4.3".
        `   Elements affected: ${violation.nodes.length}`, // How many elements on the page fail the rule.
        `   Help: ${violation.helpUrl}`, // Link to Deque's explanation and how to fix it.
      ].join('\n'), // Put each piece on its own line.
    )
    .join('\n\n'); // Leave a blank line between violations.

  // Print the list in the terminal so you can read it straight away.
  if (results.violations.length > 0) {
    console.log(`\nFound ${results.violations.length} accessibility violation(s):\n\n${report}\n`);
  }

  // The actual check: we expect zero violations.
  // If there are any, the test fails and shows the readable list as the failure message.
  expect(results.violations.length, `Accessibility violations found:\n\n${report}`).toBe(0);
});

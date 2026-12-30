import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import axe from "axe-core";

const dist = fileURLToPath(new URL("../../dist/", import.meta.url));
const base = "http://mortgage.test/Mortgage-Calculator/";
let browser;

before(async () => {
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
});

async function open(t, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  t.after(() => page.close());
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const relative = new URL(url).pathname.slice(new URL(base).pathname.length);
    const path = resolve(dist, relative || "index.html");
    return path.startsWith(resolve(dist) + sep) && existsSync(path)
      ? route.fulfill({ path })
      : route.fulfill({ status: 404, body: "Not found" });
  });
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const focused = (locator) => locator.evaluate((element) => document.activeElement === element);
const amount = (page) => page.getByRole("textbox", { name: /Mortgage Amount/ });
const years = (page) => page.getByRole("textbox", { name: /Mortgage Term/ });
const rate = (page) => page.getByRole("textbox", { name: /Interest Rate/ });
const submit = (page) => page.getByRole("button", { name: "Calculate Repayments" });
const clear = (page) => page.getByRole("button", { name: "Clear All" });
const radio = (page, name) => page.getByRole("radio", { name });

async function fillExample(page, type = "Repayment") {
  await amount(page).fill("300,000");
  await years(page).fill("25");
  await rate(page).fill("5.25");
  await radio(page, type).check();
}

async function assertResults(page, expected) {
  assert.deepEqual(await page.locator(".result-card dd").allTextContents(), expected);
  assert.ok(await focused(page.getByRole("heading", { name: "Your results" })));
  assert.match(await page.locator(".results [role=status]").textContent(), /Monthly repayments:/);
}

test("complete the entire repayment calculation using only the keyboard", async (t) => {
  const page = await open(t);
  await page.keyboard.press("Tab");
  assert.ok(await focused(clear(page)));
  await page.keyboard.press("Tab");
  assert.ok(await focused(amount(page)));
  assert.equal(await amount(page).evaluate((el) => getComputedStyle(el.closest(".input-group")).outlineStyle), "solid");
  await page.keyboard.type("300,000");
  await page.keyboard.press("Tab");
  assert.ok(await focused(years(page)));
  await page.keyboard.type("25");
  await page.keyboard.press("Tab");
  assert.ok(await focused(rate(page)));
  await page.keyboard.type("5.25");
  await page.keyboard.press("Tab");
  assert.ok(await focused(radio(page, "Repayment")));
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  assert.ok(await radio(page, "Interest Only").isChecked());
  await page.keyboard.press("ArrowUp");
  assert.ok(await radio(page, "Repayment").isChecked());
  await page.keyboard.press("Tab");
  assert.ok(await focused(submit(page)));
  await page.keyboard.press("Enter");
  await assertResults(page, ["£1,797.74", "£239,322.94", "£539,322.94"]);
  await page.keyboard.press("Shift+Tab");
  assert.ok(await focused(submit(page)));
});

test("interest-only results include principal and can be cleared without navigation", async (t) => {
  const page = await open(t);
  await fillExample(page, "Interest Only");
  await submit(page).click();
  await assertResults(page, ["£1,312.50", "£393,750.00", "£693,750.00"]);
  assert.match(await page.locator(".results p").first().textContent(), /original mortgage amount is due/);
  await clear(page).click();
  assert.equal(page.url(), base);
  assert.ok(await focused(amount(page)));
  assert.equal(await amount(page).inputValue(), "");
  assert.equal(await years(page).inputValue(), "");
  assert.equal(await rate(page).inputValue(), "");
  assert.equal(await radio(page, "Repayment").isChecked(), false);
  assert.equal(await radio(page, "Interest Only").isChecked(), false);
  assert.equal(await page.getByRole("heading", { name: "Results shown here" }).count(), 1);
  assert.equal(await page.locator("[aria-invalid=true]").count(), 0);
});

test("invalid submission focuses the first invalid control and exposes useful errors", async (t) => {
  const page = await open(t);
  await submit(page).click();
  assert.ok(await focused(amount(page)));
  for (const field of [amount(page), years(page), rate(page), radio(page, "Repayment")]) {
    assert.equal(await field.getAttribute("aria-invalid"), "true");
    const description = await field.getAttribute("aria-describedby");
    assert.equal(await page.locator(`#${description}`).textContent(), "This field is required");
  }
  await amount(page).fill("abc");
  assert.equal(await page.locator("#amount-error").textContent(), "Enter a positive amount");
  await amount(page).fill("1000");
  assert.equal(await amount(page).getAttribute("aria-invalid"), "false");
  await years(page).fill("1.1");
  await rate(page).fill("0");
  await submit(page).click();
  assert.ok(await focused(years(page)));
  await years(page).fill("1");
  await submit(page).click();
  assert.ok(await focused(radio(page, "Repayment")));
  await radio(page, "Repayment").check();
  await submit(page).click();
  await assertResults(page, ["£83.33", "£0.00", "£1,000.00"]);
  await amount(page).fill("0");
  await submit(page).click();
  assert.ok(await focused(amount(page)));
  assert.equal(await page.locator(".result-card").count(), 0);
});

test("units are included in accessible names and tapping them focuses their fields", async (t) => {
  const page = await open(t, { viewport: { width: 375, height: 812 }, hasTouch: true });
  assert.equal(await page.getByRole("textbox", { name: "Mortgage Amount (pounds sterling)" }).count(), 1);
  assert.equal(await page.getByRole("textbox", { name: "Mortgage Term (years)" }).count(), 1);
  assert.equal(await page.getByRole("textbox", { name: "Interest Rate (annual percent)" }).count(), 1);
  assert.equal(await page.getByRole("group", { name: /Mortgage Type/ }).count(), 1);
  await page.locator(".input-group .left").tap();
  assert.ok(await focused(amount(page)));
});

test("mobile and desktop layouts preserve all controls without clipping or horizontal overflow", async (t) => {
  const page = await open(t);
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await clear(page).click();
    await submit(page).click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `empty/errors at ${width}px`);
    await fillExample(page);
    await submit(page).click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `results at ${width}px`);
    const button = await submit(page).boundingBox();
    const results = await page.locator(".results").boundingBox();
    if (width < 1150) assert.ok(button.y + button.height <= results.y, `overlap at ${width}px`);
    else assert.ok(button.x + button.width <= results.x, `overlap at ${width}px`);
  }
});

test("high contrast mode preserves native radio selection and keyboard focus", async (t) => {
  const page = await open(t, { forcedColors: "active" });
  const choice = radio(page, "Repayment");
  await choice.focus();
  await page.keyboard.press("Space");
  assert.ok(await choice.isChecked());
  assert.equal(await choice.evaluate((el) => getComputedStyle(el).appearance), "auto");
  assert.equal(await choice.evaluate((el) => getComputedStyle(el).outlineStyle), "solid");
});

test("axe finds no WCAG A/AA violations in empty, invalid, and completed states", async (t) => {
  const page = await open(t);
  await page.addScriptTag({ content: axe.source });
  const audit = async (label) => {
    const { violations } = await page.evaluate(() => window.axe.run({
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
    }));
    assert.deepEqual(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), [], label);
  };
  await audit("empty desktop");
  await submit(page).click();
  await audit("invalid desktop");
  await fillExample(page);
  await submit(page).click();
  await audit("completed desktop");
  await page.setViewportSize({ width: 375, height: 812 });
  await audit("completed mobile");
});

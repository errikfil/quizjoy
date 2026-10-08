const { chromium } = require("playwright");
const assert = require("node:assert/strict");
require("node:fs").mkdirSync("test-results", { recursive: true });
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const failures = [];
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    const host = await context.newPage();
    host.on("pageerror", (e) => failures.push(e.message));
    await host.goto("http://localhost:5173/");
    await host.locator(".hero h1").waitFor();
    await host.screenshot({
      path: "test-results/quizjoy-desktop.png",
      fullPage: true,
    });
    assert.ok(
      await host.evaluate(() => document.documentElement.scrollWidth <= 1440),
      "desktop horizontal overflow",
    );
    await host.getByRole("link", { name: "Ανακάλυψε", exact: true }).click();
    await host
      .getByRole("heading", { name: "Web development essentials", exact: true })
      .waitFor();
    await host.getByRole("textbox", { name: "Αναζήτηση quiz" }).fill("Around");
    assert.equal(await host.locator(".library-grid .quiz-card").count(), 1);
    await host.getByRole("textbox", { name: "Αναζήτηση quiz" }).fill("");
    await host
      .getByRole("button", { name: "Προεπισκόπηση Web development essentials" })
      .click();
    await host.getByRole("dialog").waitFor();
    await host.keyboard.press("Escape");
    assert.equal(await host.getByRole("dialog").count(), 0);
    assert.equal(
      await host.evaluate(() =>
        document.activeElement?.getAttribute("aria-label"),
      ),
      "Προεπισκόπηση Web development essentials",
    );
    await host.getByRole("link", { name: "Δημιούργησε", exact: true }).click();
    await host
      .getByLabel("Τίτλος", { exact: true })
      .fill("Browser validation quiz");
    await host
      .getByLabel("Περιγραφή", { exact: true })
      .fill("Created and played through the browser");
    await host
      .getByLabel("Κείμενο ερώτησης")
      .fill("Ποια είναι η σωστή επιλογή;");
    for (let i = 0; i < 4; i++)
      await host
        .getByRole("textbox", { name: `Απάντηση ${i + 1}`, exact: true })
        .fill(["Σωστή", "Λάθος Β", "Λάθος Γ", "Λάθος Δ"][i]);
    await host
      .getByRole("button", { name: "Προσθήκη ερώτησης", exact: false })
      .click();
    await host.getByLabel("Κείμενο ερώτησης").fill("Μια ερώτηση με χρονόμετρο");
    for (let i = 0; i < 4; i++)
      await host
        .getByRole("textbox", { name: `Απάντηση ${i + 1}`, exact: true })
        .fill(`Επιλογή ${i + 1}`);
    await host
      .getByLabel("Χρόνος απάντησης", { exact: false })
      .selectOption("5");
    await host.screenshot({
      path: "test-results/quizjoy-editor.png",
      fullPage: true,
    });
    await host
      .getByRole("button", { name: "Αποθήκευση & παίξε →", exact: true })
      .click();
    await host
      .getByRole("heading", { name: "Έτοιμοι για παιχνίδι;" })
      .waitFor();
    const pin = await host.locator(".pin-board strong").innerText();
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const player = await mobileContext.newPage();
    player.on("pageerror", (e) => failures.push(e.message));
    await player.goto(`http://localhost:5173/#/join?pin=${pin}`);
    await player.getByLabel("Το όνομά σου").fill("Browser Player");
    await player.getByRole("button", { name: "Πάμε να παίξουμε! →" }).click();
    await player
      .getByRole("heading", { name: "Καλώς ήρθες, Browser Player!" })
      .waitFor();
    await host.getByRole("button", { name: "Ξεκίνα το παιχνίδι ▶" }).click();
    await player
      .getByRole("heading", { name: "Ποια είναι η σωστή επιλογή;" })
      .waitFor();
    await player.screenshot({
      path: "test-results/quizjoy-mobile-question.png",
      fullPage: true,
    });
    assert.ok(
      await player.evaluate(() => document.documentElement.scrollWidth <= 390),
      "mobile game horizontal overflow",
    );
    await player.getByRole("button", { name: "▲ Σωστή", exact: true }).click();
    await player.getByText("Σωστή απάντηση!", { exact: true }).waitFor();
    await player.reload();
    await player.getByText("Σωστή απάντηση!", { exact: true }).waitFor();
    await host.getByRole("button", { name: "Επόμενη ερώτηση →" }).click();
    await player
      .getByRole("heading", { name: "Μια ερώτηση με χρονόμετρο" })
      .waitFor();
    await player
      .getByText("Ο χρόνος τελείωσε.", { exact: true })
      .waitFor({ timeout: 10000 });
    await host.getByRole("button", { name: "Δες το βάθρο ★" }).click();
    await player.getByRole("heading", { name: "Μπράβο σε όλους!" }).waitFor();
    await host.screenshot({
      path: "test-results/quizjoy-podium.png",
      fullPage: true,
    });
    await player.screenshot({
      path: "test-results/quizjoy-mobile-podium.png",
      fullPage: true,
    });
    assert.ok(
      await player.evaluate(() => document.documentElement.scrollWidth <= 390),
      "mobile podium horizontal overflow",
    );
    await host.getByRole("button", { name: "Πάμε για άλλο ένα; →" }).click();
    await host
      .getByRole("button", {
        name: "Διαγραφή Browser validation quiz",
        exact: true,
      })
      .waitFor();
    host.once("dialog", (d) => d.accept());
    await host
      .getByRole("button", {
        name: "Διαγραφή Browser validation quiz",
        exact: true,
      })
      .click();
    await host
      .getByRole("button", {
        name: "Διαγραφή Browser validation quiz",
        exact: true,
      })
      .waitFor({ state: "detached" });
    const mobile = await mobileContext.newPage();
    await mobile.goto("http://localhost:5173/");
    await mobile.screenshot({
      path: "test-results/quizjoy-mobile-home.png",
      fullPage: true,
    });
    assert.ok(
      await mobile.evaluate(() => document.documentElement.scrollWidth <= 390),
      "mobile landing horizontal overflow",
    );
    await mobile.getByRole("button", { name: "Μενού", exact: true }).click();
    await mobile
      .getByRole("link", { name: "Δημιούργησε", exact: true })
      .click();
    await mobile.getByLabel("Τίτλος", { exact: true }).waitFor();
    await mobile.screenshot({
      path: "test-results/quizjoy-mobile-editor.png",
      fullPage: true,
    });
    assert.ok(
      await mobile.evaluate(() => document.documentElement.scrollWidth <= 390),
      "mobile editor horizontal overflow",
    );
    assert.deepEqual(failures, [], "browser JavaScript errors");
    console.log(
      "PASS: landing, desktop/mobile layouts, search, preview, editor save, hosting, mobile join, live answer, refresh resume, timer, podium, owned quiz deletion; no JS errors.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

/* Rebuild from the repository root: node docs/documentation/build_pdf.cjs */
const { execFileSync } = require("node:child_process");
const { resolve } = require("node:path");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { chromium } = require("../../frontend/node_modules/playwright");
const root = resolve(__dirname, "../..");
const dir = resolve(root, "docs/documentation");
execFileSync(
  "pandoc",
  [
    resolve(dir, "Quizjoy-Documentation.md"),
    "--standalone",
    "--toc",
    "--toc-depth=2",
    "--number-sections",
    "--template",
    resolve(dir, "template.html"),
    "-o",
    resolve(dir, "Quizjoy-Documentation.html"),
  ],
  { cwd: root, stdio: "inherit" },
);
(async () => {
  const files = new Map([
    [
      "/documentation/Quizjoy-Documentation.html",
      resolve(dir, "Quizjoy-Documentation.html"),
    ],
    ["/screenshots/home.png", resolve(root, "docs/screenshots/home.png")],
    ["/screenshots/studio.png", resolve(root, "docs/screenshots/studio.png")],
    [
      "/screenshots/player-mobile.png",
      resolve(root, "docs/screenshots/player-mobile.png"),
    ],
  ]);
  const server = createServer(async (request, response) => {
    const file = files.get(request.url);
    if (!file) {
      response.writeHead(404);
      response.end();
      return;
    }
    try {
      response.setHeader(
        "Content-Type",
        file.endsWith(".png") ? "image/png" : "text/html; charset=utf-8",
      );
      response.end(await readFile(file));
    } catch {
      response.writeHead(500);
      response.end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: process.env.BROWSER_EXECUTABLE || undefined,
      args: ["--no-sandbox"],
    });
    const page = await browser.newPage();
    await page.goto(
      `http://127.0.0.1:${address.port}/documentation/Quizjoy-Documentation.html`,
      { waitUntil: "networkidle" },
    );
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => document.fonts.ready);
    const images = await page
      .locator("img")
      .evaluateAll((images) =>
        images.map((img) => ({
          src: img.src,
          ok: img.complete && img.naturalWidth > 0,
        })),
      );
    if (images.some((image) => !image.ok))
      throw Error("An illustration did not load: " + JSON.stringify(images));
    await page.pdf({
      path: resolve(dir, "Quizjoy-Documentation.pdf"),
      format: "A4",
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: "<div></div>",
      footerTemplate:
        '<div style="font-family:Arial,sans-serif;font-size:8px;color:#89729a;width:100%;padding:0 17mm;display:flex;justify-content:space-between"><span>Quizjoy! · Τεχνική τεκμηρίωση</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
      outline: true,
      tagged: true,
    });
    console.log("Created docs/documentation/Quizjoy-Documentation.pdf");
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

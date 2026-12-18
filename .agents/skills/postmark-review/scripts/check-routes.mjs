// Run from the project root with TEST_URL pointing to a running instance.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const baseURL = process.env.TEST_URL || "http://127.0.0.1:3000";
const api = "https://jsonplaceholder.typicode.com/posts";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });

async function check(path, run) {
  try {
    await run();
  } catch (error) {
    process.exitCode = 1;
    console.error(`FAIL ${path}: ${error.message}`);
  }
}

try {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  page.setDefaultTimeout(20000);

  async function open(path, reload = false) {
    const response = reload ? await page.reload() : await page.goto(path);
    assert.equal(response.status(), 200, `HTTP ${response.status()}`);
    assert(!response.request().redirectedFrom(), "Unexpected redirect");
    assert.equal(page.url(), new URL(path, baseURL).href);
  }

  async function read(path) {
    const res = await page.request.get(api + path);
    assert.equal(res.status(), 200, `JSONPlaceholder ${path} HTTP ${res.status()}`);
    return res.json();
  }

  await check("/", async () => {
    await open("/");
    const urls = await page.locator("main article a").evaluateAll(
      (links) => links.map((link) => link.getAttribute("href")),
    );
    assert.deepEqual(urls, Array.from({ length: 12 }, (_, i) => `/post-${i + 1}`));
    console.log("200 / · 12 server-rendered post links");
  });

  for (const id of [42, 100]) {
    const post = `/post-${id}`;
    const comments = post + "-comments";
    await check(post, async () => {
      const expected = await read(`/${id}`);
      for (const reload of [false, true]) {
        await open(post, reload);
        assert.equal(await page.locator("main article p").textContent(), expected.body);
        assert.ok(await page.locator(`main a[href="${comments}"]`).count(), "Missing comments link");
      }
      console.log(`200 ${post} · full post and reload`);
    });

    await check(comments, async () => {
      const expected = await read(`/${id}/comments`);
      for (const reload of [false, true]) {
        await open(comments, reload);
        const bodies = await page.locator("main li p").allTextContents();
        assert.deepEqual(bodies, expected.map((reply) => reply.body));
        assert.ok(await page.locator(`main a[href="${post}"]`).count(), "Missing post link");
        assert.equal(await page.locator("main form").count(), 1);
      }
      console.log(`200 ${comments} · ${expected.length} comments, form and reload`);
    });
  }

  const invalid = [
    "/post-0", "/post-01", "/post--1", "/post-1.5", "/post-42-extra",
    "/post-42/comments", "/post/42", "/post-42-comments-comments",
    "/post-9007199254740992",
  ];
  await check("missing ID fixture", async () => {
    const res = await page.request.get(api + "/101");
    assert.equal(res.status(), 404, `JSONPlaceholder /posts/101 returned ${res.status()}, expected 404`);
    invalid.push("/post-101", "/post-101-comments");
  });

  for (const path of invalid) {
    await check(path, async () => {
      const res = await page.request.get(path, { maxRedirects: 0 });
      assert.equal(res.status(), 404, `HTTP ${res.status()} instead of 404`);
      console.log(`404 ${path}`);
    });
  }
} finally {
  await browser.close();
}

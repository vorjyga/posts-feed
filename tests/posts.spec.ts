import { expect, test } from "@playwright/test";

test("loads twelve posts at a time through the final partial page", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.getByRole("article");
  const more = page.getByRole("button", { name: "Show More" });
  await expect(cards).toHaveCount(12);
  for (const count of [24, 36, 48, 60, 72, 84, 96, 100]) {
    await more.click();
    await expect(cards).toHaveCount(count);
  }
  await expect(more).toHaveCount(0);
  const urls = await cards
    .getByRole("link")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(new Set(urls).size).toBe(100);
});

test("opens a post and submits a comment on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("article").first().getByRole("link").click();
  await expect(page).toHaveURL(/\/post-1$/);
  await expect(page.locator("article p")).toContainText(
    "rem eveniet architecto",
  );
  await page.getByText("View comments").click();
  await expect(page).toHaveURL(/\/post-1-comments$/);
  const comments = page.getByRole("listitem");
  await expect(comments).toHaveCount(5);
  await page.getByLabel("Name", { exact: true }).fill("Reader");
  await page.getByLabel("Email", { exact: true }).fill("reader@example.com");
  await page
    .getByLabel("Comment", { exact: true })
    .fill("Thanks for this post!");
  const result = page.waitForResponse(
    (r) =>
      r.url() === "https://jsonplaceholder.typicode.com/posts/1/comments" &&
      r.request().method() === "POST",
  );
  await page.getByText("Post comment", { exact: true }).click();
  expect((await result).status()).toBe(201);
  await expect(comments).toHaveCount(6);
  await page.reload();
  await expect(comments.first()).toContainText("Thanks for this post!");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});

test("redirects internal paths once and serves public URLs directly", async ({
  request,
}) => {
  for (const [internal, canonical] of [
    ["/posts/42", "/post-42"],
    ["/posts/42/comments", "/post-42-comments"],
  ]) {
    const query = "?ref=feed&page=2";
    const response = await request.get(internal + query, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    const location = new URL(response.headers().location, response.url());
    expect(location.href).toBe(new URL(canonical + query, response.url()).href);

    const page = await request.get(location.href, { maxRedirects: 0 });
    expect(page.status()).toBe(200);
    expect(page.headers().location).toBeUndefined();
  }
});

test("keeps public URLs when returning from comments", async ({ page }) => {
  await page.goto("/post-42-comments");
  await page.getByRole("link", { name: "Back to post" }).click();
  await expect(page).toHaveURL(/\/post-42$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/post-42-comments$/);
  await expect(page.getByRole("listitem")).toHaveCount(5);
});

test("rejects malformed paths and missing posts", async ({ request }) => {
  for (const path of [
    "/post-0",
    "/post-01",
    "/post-3-other",
    "/post-101",
    "/post-101-comments",
    "/post/1",
    "/post-42/comments",
    "/posts/01",
    "/posts/0/comments",
    "/posts/1e1",
    "/posts/abc/comments",
    "/post-9007199254740992",
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
  }
});

test("searches beyond the first page and keeps bookmarks", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Search posts...").fill("at nam consequatur");
  const last = page.locator('a[href="/post-100"]');
  await expect(last).toBeVisible();
  await page.getByRole("button", { name: "Save post" }).first().click();
  await page.getByRole("link", { name: "Saved" }).click();
  await expect(
    page.getByRole("heading", { name: "Saved posts." }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(last).toBeVisible();
});

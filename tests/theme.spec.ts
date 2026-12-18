import { expect, test } from "@playwright/test";

test("theme survives client navigation and is present in server HTML", async ({
  page,
  context,
}) => {
  const html = page.locator("html");
  const toggle = page.getByRole("button", { name: "Toggle color theme" });
  const hydrationErrors: string[] = [];
  page.on("console", (msg) => {
    if (/hydrat/i.test(msg.text())) hydrationErrors.push(msg.text());
  });
  page.on("pageerror", (error) => hydrationErrors.push(error.message));

  await page.goto("/");
  await expect(html).not.toHaveClass(/\bdark\b/);
  await toggle.click();
  await expect(html).toHaveClass(/\bdark\b/);
  expect(await context.cookies()).toContainEqual(
    expect.objectContaining({ name: "theme", value: "dark", path: "/" }),
  );
  await page.locator('a[href="/post-1"]').click();
  await expect(page).toHaveURL(/\/post-1$/);
  await page.getByText("View comments").click();
  await expect(page).toHaveURL(/\/post-1-comments$/);
  await expect(html).toHaveClass(/\bdark\b/);

  const response = await page.reload();
  expect(await response?.text()).toMatch(/<html\b[^>]*class="dark"/);
  await toggle.click();
  await page.reload();
  await expect(html).not.toHaveClass(/\bdark\b/);
  expect(await context.cookies()).toContainEqual(
    expect.objectContaining({ name: "theme", value: "light", path: "/" }),
  );
  expect(hydrationErrors).toEqual([]);
});

test("migrates the previous preference and respects a newer cookie", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("pm-dark", "true"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  expect(await page.evaluate(() => localStorage.getItem("pm-dark"))).toBeNull();
  const response = await page.reload();
  expect(await response?.text()).toMatch(/<html\b[^>]*class="dark"/);

  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("pm-dark")))
    .toBeNull();
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
});

test.describe("server render", () => {
  test.use({ javaScriptEnabled: false });

  test("uses the dark cookie without JavaScript", async ({
    page,
    context,
    baseURL,
  }) => {
    if (!baseURL) throw new Error("Missing Playwright baseURL");
    await context.addCookies([{ name: "theme", value: "dark", url: baseURL }]);
    for (const path of ["/", "/post-42", "/post-42-comments"]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    }
  });
});

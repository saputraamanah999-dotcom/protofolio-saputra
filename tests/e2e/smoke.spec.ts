import { test, expect } from "@playwright/test";

/** Uji asap: halaman utama, locale, guard admin, validasi API, SEO. */
test("beranda ID tampil + section utama ada", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Saputra|Edi/i);
  await expect(page.locator("#projects")).toBeAttached();
  await expect(page.locator("#contact")).toBeAttached();
});

test("locale EN tampil", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("offline, manifest, sitemap, robots tersedia", async ({ request }) => {
  for (const path of ["/offline", "/manifest.webmanifest", "/sw.js", "/sitemap.xml", "/robots.txt"]) {
    const res = await request.get(path);
    expect(res.ok(), path).toBeTruthy();
  }
});

test("/admin tanpa login dialihkan ke login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("API menolak input invalid", async ({ request }) => {
  const contact = await request.post("/api/contact", { data: { name: "x" } });
  expect(contact.status()).toBe(400);
  const guestbook = await request.post("/api/guestbook", { data: { name: "x" } });
  expect(guestbook.status()).toBe(400);
  const pushTest = await request.post("/api/push/test");
  expect(pushTest.status()).toBe(401);
});

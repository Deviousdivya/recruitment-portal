// Browser smoke test: node e2e/smoke.mjs  (needs a running app + Chrome + playwright-core)
import { chromium } from "playwright-core";
const B = process.env.BASE_URL ?? "http://localhost:3055";
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }) });
const check = (ok, msg) => { console.log(ok ? "PASS" : "FAIL", msg); if (!ok) process.exitCode = 1; };

// Candidate: register, apply, see in dashboard, blocked from admin
const c = await browser.newPage();
const email = `e2e${Date.now()}@demo.test`;
await c.goto(`${B}/register`);
await c.fill("#name", "E2E Tester"); await c.fill("#email", email); await c.fill("#password", "Passw0rdE2E");
await c.click("button:has-text('Create account')"); await c.waitForURL("**/dashboard");
check(true, "candidate registered and landed on dashboard");
await c.goto(`${B}/`); await c.click("text=Full Stack Developer");
await c.fill("#phone", "+91 98765 43210"); await c.fill("#resumeUrl", "https://example.com/cv.pdf");
await c.fill("#coverLetter", "I would love to join and I have relevant full stack experience building products.");
await c.click("button:has-text('Submit application')"); await c.waitForURL("**/dashboard?applied=1");
check(await c.locator("text=Full Stack Developer").count() > 0, "application appears in dashboard");
await c.goto(`${B}/admin`);
check(c.url().includes("/dashboard"), "candidate is redirected away from /admin");

// Admin: change status, create job
const a = await browser.newPage();
await a.goto(`${B}/login`); await a.fill("#email", "admin@demo.test"); await a.fill("#password", "Admin@12345");
await a.click("button:has-text('Sign in')"); await a.waitForURL("**/admin");
await a.fill("input[name=q]", email); await a.click("button:has-text('Filter')");
await a.click("text=Review"); await a.selectOption("#status", "INTERVIEW"); await a.click("button:has-text('Save')");
await a.waitForSelector("text=Saved");
await c.goto(`${B}/dashboard`);
check(await c.locator("span:has-text('Interview')").count() > 0, "status change visible to candidate");
await a.goto(`${B}/admin/jobs/new`);
await a.fill("#title", "E2E Role"); await a.fill("#department", "QA"); await a.fill("#location", "Remote");
await a.fill("#description", "A role created by the automated browser test to verify job creation."); await a.fill("#requirements", "Anything at all really");
await a.click("button:has-text('Create job')"); await a.waitForURL("**/admin/jobs");
check(await a.locator("text=E2E Role").count() > 0, "admin created a job");
await c.goto(`${B}/`);
check(await c.locator("text=E2E Role").count() > 0, "new job visible on public board");
await browser.close();

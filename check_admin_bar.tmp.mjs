import { chromium } from '@playwright/test'

const browser = await chromium.launch()

async function mockAuth(page) {
  await page.route('**/api/users/me*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: { id: '1', email: 'admin@thalio.dev', collection: 'users' },
        collection: 'users',
      }),
    })
  })
}

// Desktop, wide viewport
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
await mockAuth(page)
await page.goto('http://localhost:3000/en', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await page.screenshot({ path: '/tmp/admin-bar-desktop-top.png' })

await page.evaluate(() => window.scrollTo(0, 600))
await page.waitForTimeout(400)
await page.screenshot({ path: '/tmp/admin-bar-desktop-scrolled.png' })
await context.close()

// Mobile viewport
const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } })
const mobile = await mobileContext.newPage()
await mockAuth(mobile)
await mobile.goto('http://localhost:3000/en', { waitUntil: 'networkidle' })
await mobile.waitForTimeout(1200)
await mobile.screenshot({ path: '/tmp/admin-bar-mobile-top.png' })
await mobileContext.close()

await browser.close()

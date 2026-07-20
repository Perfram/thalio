import { test, expect } from '@playwright/test'

const baseURL = 'http://localhost:3000'

test.describe('Frontend (English, default locale)', () => {
  test('blog listing renders', async ({ page }) => {
    await page.goto(`${baseURL}/blog`)
    await expect(page.locator('h1').first()).toHaveText('Blog')
  })

  test('authors listing renders', async ({ page }) => {
    await page.goto(`${baseURL}/authors`)
    await expect(page.locator('h1').first()).toContainText('Authors')
  })

  test('search page renders', async ({ page }) => {
    await page.goto(`${baseURL}/search`)
    await expect(page.locator('h1').first()).toHaveText('Search')
  })

  test('has a non-empty document title', async ({ page }) => {
    await page.goto(`${baseURL}/blog`)
    await expect(page).not.toHaveTitle('')
  })

  test('homepage does not carry a locale prefix', async ({ page }) => {
    await page.goto(`${baseURL}/`)
    await expect(page).toHaveURL(`${baseURL}/`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })
})

test.describe('Frontend (Spanish, /es locale)', () => {
  test('blog listing renders under /es', async ({ page }) => {
    await page.goto(`${baseURL}/es/blog`)
    await expect(page.locator('h1').first()).toHaveText('Blog')
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  })

  test('authors listing renders under /es', async ({ page }) => {
    await page.goto(`${baseURL}/es/authors`)
    await expect(page.locator('h1').first()).toContainText('autores')
  })

  test('search page renders under /es', async ({ page }) => {
    await page.goto(`${baseURL}/es/search`)
    await expect(page.locator('h1').first()).toHaveText('Buscar')
  })

  test('language switcher navigates back to the English version of the page', async ({ page }) => {
    await page.goto(`${baseURL}/es/blog`)
    // Open the dropdown, then follow the crawlable English <a> link.
    await page.getByLabel('Idioma').click()
    await page.getByRole('link', { name: 'English' }).click()
    // next-intl may briefly land on `/en/blog` (cookie update) before
    // redirecting to the unprefixed `/blog` under localePrefix: 'as-needed'.
    await expect(page).toHaveURL(/\/(en\/)?blog\/?$/)
  })
})

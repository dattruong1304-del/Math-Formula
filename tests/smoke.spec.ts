import { test, expect } from '@playwright/test'

test.describe('MathFormula smoke', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')
  })

  test('theme toggle persists', async ({ page }) => {
    // default light
    const html = page.locator('html')
    await expect(html).not.toHaveClass(/dark/)
    // toggle to dark
    await page.click('button:has-text("Tối")')
    await expect(html).toHaveClass(/dark/)
    // reload
    await page.reload()
    await expect(html).toHaveClass(/dark/)
    // toggle back
    await page.click('button:has-text("Sáng")')
    await expect(html).not.toHaveClass(/dark/)
  })

  test('date/time bar visible', async ({ page }) => {
    await expect(page.locator('text=Chào mừng bạn đến với MathFormula')).toBeVisible()
  })

  test('open formula adds to recent', async ({ page }) => {
    await page.click('text=Đạo hàm của sin x')
    await expect(page.locator('text=(sin x)\' = cos x')).toBeVisible()
    // go back
    await page.click('text=Quay lại danh sách')
    // recent section shows
    await expect(page.locator('button:has-text("Đạo hàm của sin x")').nth(1)).toBeVisible()
  })

  test('favorite toggle', async ({ page }) => {
    // click star on first card
    const star = page.locator('[title="Yêu thích"]').first()
    await star.click()
    // sidebar favorites count 1
    await expect(page.locator('text=Yêu thích (1)')).toBeVisible()
  })

  test('learned toggle', async ({ page }) => {
    const check = page.locator('[title="Đã học"]').first()
    await check.click()
    await expect(page.locator('text=Đã học (1)')).toBeVisible()
  })
})
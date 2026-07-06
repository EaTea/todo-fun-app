import { expect, test } from '@playwright/test'

test('an unsaved list can be recovered via the Home page draft banner', async ({ page }) => {
  await page.goto('/')
  await page.getByText('New list').click()

  await page.getByLabel('New task').fill('Unsaved task')
  await page.getByRole('button', { name: 'Add' }).click()

  // Wait for the debounced (300ms) draft auto-save before navigating away without saving.
  await page.waitForTimeout(400)

  await page.getByRole('button', { name: /Home/ }).click()
  await expect(page.getByText('You have an unsaved list in progress')).toBeVisible()

  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByLabel('Edit "Unsaved task"')).toHaveValue('Unsaved task')
})

test('dismissing the draft banner clears it, even after a reload', async ({ page }) => {
  await page.goto('/')
  await page.getByText('New list').click()
  await page.getByLabel('New task').fill('Temp task')
  await page.getByRole('button', { name: 'Add' }).click()
  await page.waitForTimeout(400)

  await page.getByRole('button', { name: /Home/ }).click()
  await expect(page.getByText('You have an unsaved list in progress')).toBeVisible()

  await page.getByRole('button', { name: 'Dismiss' }).click()
  await expect(page.getByText('You have an unsaved list in progress')).not.toBeVisible()

  await page.reload()
  await expect(page.getByText('You have an unsaved list in progress')).not.toBeVisible()
})

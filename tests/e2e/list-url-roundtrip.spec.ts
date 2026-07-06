import { expect, test } from '@playwright/test'

test('adding tasks, completing one, and reloading restores state from the URL', async ({ page }) => {
  await page.goto('/')
  await page.getByText('New list').click()

  await page.getByLabel('New task').fill('Buy milk')
  await page.getByRole('button', { name: 'Add' }).click()
  await page.getByLabel('New task').fill('Walk the dog')
  await page.getByRole('button', { name: 'Add' }).click()

  // A click, not .check() — toggling moves the task to the Completed section
  // with a different aria-label ("...active" instead of "...complete"), so
  // the original locator would never resolve to a checked state to wait for.
  await page.getByLabel('Mark "Walk the dog" complete').click()

  // The URL sync is debounced (300ms); wait for it to settle before treating
  // the current URL as the shareable snapshot to reload against.
  await page.waitForTimeout(400)
  const urlBeforeReload = page.url()

  await page.reload()

  await expect(page).toHaveURL(urlBeforeReload)
  await expect(page.getByLabel('Edit "Buy milk"')).toHaveValue('Buy milk')
  await expect(page.getByLabel('Mark "Walk the dog" active')).toBeChecked()
  await expect(page.getByText('Walk the dog')).toHaveClass(/done/)
})

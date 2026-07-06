import { expect, test } from '@playwright/test'

test('saving a list as a template and reopening it from Home restores its tasks', async ({ page }) => {
  await page.goto('/')
  await page.getByText('New list').click()

  await page.getByLabel('New task').fill('Milk')
  await page.getByRole('button', { name: 'Add' }).click()

  await page.getByLabel('Template name').fill('Groceries')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Saved as "Groceries"')).toBeVisible()

  await page.getByRole('button', { name: /Home/ }).click()
  await expect(page.getByRole('heading', { name: 'Saved templates' })).toBeVisible()

  await page.getByRole('button', { name: 'Groceries 1 tasks' }).click()
  await expect(page.getByLabel('Edit "Milk"')).toHaveValue('Milk')
})

test('deleting a template removes it from the Home page list', async ({ page }) => {
  await page.goto('/')
  await page.getByText('New list').click()
  await page.getByLabel('New task').fill('Anything')
  await page.getByRole('button', { name: 'Add' }).click()
  await page.getByLabel('Template name').fill('Throwaway list')
  await page.getByRole('button', { name: 'Save' }).click()

  await page.getByRole('button', { name: /Home/ }).click()
  await expect(page.getByText('Throwaway list')).toBeVisible()

  await page.getByRole('button', { name: 'Delete Throwaway list' }).click()
  await expect(page.getByText('Throwaway list')).not.toBeVisible()
})

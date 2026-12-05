import { test, expect } from '@playwright/test';

test.describe('06: Bookmarks', () => {
	test('opens Bookmarks modal when bookmark header button is clicked', async ({ page }) => {
		await page.goto('/af/1CLE/1');
		await expect(page.locator('.section-row').first()).toBeVisible({ timeout: 15000 });

		const bookmarkBtn = page.locator('.bookmarks-trigger-btn').first();
		await expect(bookmarkBtn).toBeVisible();
		await bookmarkBtn.click();

		const modal = page.getByRole('dialog', { name: 'Bookmarks' });
		await expect(modal).toBeVisible();
		await expect(modal).toContainText('Current Location');
	});

	test('saves a bookmark on Philo Spec 2.3, navigates to AF, and loads the saved bookmark back', async ({ page }) => {
		// 1. Navigate to Philo, On the Special Laws (SPEC) Book 2, section 3
		await page.goto('/philo/SPEC/2#3');
		await expect(page.locator('.section-row').first()).toBeVisible({ timeout: 15000 });
		await expect(page.locator('header')).toContainText('On the Special Laws');

		// 2. Open bookmarks modal and save bookmark
		await page.locator('.bookmarks-trigger-btn').first().click();
		const modal = page.getByRole('dialog', { name: 'Bookmarks' });
		await expect(modal).toBeVisible();

		await modal.getByRole('button', { name: '+ Add Bookmark' }).click();
		await expect(modal).toContainText('On the Special Laws');

		// Edit the saved bookmark's note inline
		await modal.getByRole('button', { name: /Edit note for On the Special Laws/ }).first().click();
		const editInput = modal.getByRole('textbox', { name: 'Edit bookmark note' });
		await editInput.fill('Burning bush parallel');
		await modal.getByRole('button', { name: 'Save', exact: true }).click();
		await expect(modal).toContainText('Burning bush parallel');

		// 3. Close modal
		await page.keyboard.press('Escape');
		await expect(modal).not.toBeVisible();

		// 4. Navigate to Apostolic Fathers (AF)
		await page.goto('/af/1CLE/1');
		await expect(page.locator('.section-row').first()).toBeVisible({ timeout: 15000 });
		await expect(page.locator('header')).toContainText('Apostolic Fathers');
		await expect(page.locator('header')).toContainText('1 Clement');

		// 5. Open bookmarks modal and load saved Philo bookmark
		await page.locator('.bookmarks-trigger-btn').first().click();
		await expect(modal).toBeVisible();

		await modal.getByRole('button', { name: /On the Special Laws/ }).first().click();

		// 6. Verify it navigated back to Philo Spec 2 and displays its text
		await expect(modal).not.toBeVisible();
		await expect(page.locator('header')).toContainText('On the Special Laws', { timeout: 15000 });
		await expect(page.locator('.section-row').first()).toBeVisible({ timeout: 15000 });
	});
});

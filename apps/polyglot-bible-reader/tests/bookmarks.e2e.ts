import { expect, test } from '@playwright/test';

test.describe('Bookmarks', () => {
	test('opens Bookmarks modal when bookmark header button is clicked', async ({ page }) => {
		await page.goto('/?book=Gen&chapter=1');
		await expect(page.locator('#verse-1')).toBeVisible({ timeout: 15000 });

		const bookmarkBtn = page.locator('.bookmarks-trigger-btn').first();
		await expect(bookmarkBtn).toBeVisible();
		await bookmarkBtn.click();

		const modal = page.getByRole('dialog', { name: 'Bookmarks' });
		await expect(modal).toBeVisible();
		await expect(modal).toContainText('Current Location');
	});

	test('saves a bookmark on Exod 3:3, navigates to Gen 1, and loads the saved bookmark back', async ({ page }) => {
		// 1. Navigate to Exod 3:3
		await page.goto('/?book=Exod&chapter=3&verse=3');
		await expect(page.locator('#verse-3')).toBeVisible({ timeout: 15000 });

		const bookButton = page.getByRole('button', { name: 'Select book' });
		const chapterButton = page.getByRole('button', { name: 'Select chapter' });
		await expect(bookButton).toContainText('Exod');
		await expect(chapterButton).toContainText('3');

		// 2. Open bookmarks modal and save bookmark
		await page.locator('.bookmarks-trigger-btn').first().click();
		const modal = page.getByRole('dialog', { name: 'Bookmarks' });
		await expect(modal).toBeVisible();

		await modal.getByRole('button', { name: '+ Add Bookmark' }).click();
		await expect(modal).toContainText('Exod 3:3');

		// 3. Close modal
		await page.keyboard.press('Escape');
		await expect(modal).not.toBeVisible();

		// 4. Navigate to Gen 1
		await page.goto('/?book=Gen&chapter=1');
		await expect(page.locator('#verse-1')).toBeVisible({ timeout: 15000 });
		await expect(bookButton).toContainText('Gen');
		await expect(chapterButton).toContainText('1');

		// 5. Open bookmarks modal and load saved Exod 3:3 bookmark
		await page.locator('.bookmarks-trigger-btn').first().click();
		await expect(modal).toBeVisible();

		await modal.getByRole('button', { name: /Exod 3:3/ }).first().click();

		// 6. Verify it navigated back to Exod 3:3 and displays the text
		await expect(modal).not.toBeVisible();
		await expect(bookButton).toContainText('Exod', { timeout: 15000 });
		await expect(chapterButton).toContainText('3');
		await expect(page.locator('#verse-3')).toBeVisible({ timeout: 15000 });
	});
});

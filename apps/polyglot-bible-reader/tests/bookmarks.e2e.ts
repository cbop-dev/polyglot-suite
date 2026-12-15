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
		await expect
			.poll(() =>
				page.evaluate(() => {
					const headerBottom = document.getElementById('site-header')?.getBoundingClientRect().bottom ?? 0;
					const v2Top = document.getElementById('verse-2')?.getBoundingClientRect().top ?? 0;
					return v2Top < headerBottom;
				})
			)
			.toBe(true);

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

	test('uses the top-most completely visible verse in the viewport as Current Location after scrolling', async ({ page }) => {
		await page.goto('/?book=Gen&chapter=1');
		await expect(page.locator('#verse-1')).toBeVisible({ timeout: 15000 });
		await expect(page.locator('#verse-8')).toBeVisible({ timeout: 15000 });

		// Scroll down so verse 5 is partially cut off by the sticky header, making verse 6 the top-most completely visible verse
		await page.evaluate(() => {
			const header = document.getElementById('site-header');
			const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
			const v5 = document.getElementById('verse-5');
			if (v5) {
				const rect = v5.getBoundingClientRect();
				const targetScrollY = window.scrollY + rect.top - headerBottom + Math.min(20, rect.height / 2);
				window.scrollTo({ top: targetScrollY, behavior: 'instant' as ScrollBehavior });
			}
		});

		await page.locator('.bookmarks-trigger-btn').first().click();
		const modal = page.getByRole('dialog', { name: 'Bookmarks' });
		await expect(modal).toBeVisible();
		await expect(modal).toContainText('Gen 1:6');

		await modal.getByRole('button', { name: '+ Add Bookmark' }).click();
		await expect(modal.getByRole('button', { name: /Gen 1:6/ }).first()).toBeVisible();
	});

	test('row top-right actions have a single link button and a bookmark toggle button for that verse', async ({ page }) => {
		await page.goto('/?book=Gen&chapter=1');
		const verse4 = page.locator('#verse-4');
		await expect(verse4).toBeVisible({ timeout: 15000 });

		const rowActions = verse4.locator('.verse-row-actions');
		await expect(rowActions).toBeVisible();
		await expect(rowActions.locator('button')).toHaveCount(2);

		const bookmarkBtn = verse4.getByRole('button', { name: 'Bookmark verse 4' });
		await expect(bookmarkBtn).toHaveAttribute('aria-pressed', 'false');
		await bookmarkBtn.click();

		const removeBtn = verse4.getByRole('button', { name: 'Remove bookmark for verse 4' });
		await expect(removeBtn).toHaveAttribute('aria-pressed', 'true');

		// Verify it was saved in the Bookmarks modal
		await page.locator('.bookmarks-trigger-btn').first().click();
		const modal = page.getByRole('dialog', { name: 'Bookmarks' });
		await expect(modal.getByRole('button', { name: /Gen 1:4/ }).first()).toBeVisible();

		// Close modal and toggle off
		await page.keyboard.press('Escape');
		await removeBtn.click();
		await expect(verse4.getByRole('button', { name: 'Bookmark verse 4' })).toHaveAttribute('aria-pressed', 'false');
	});

	test('mobile stacked view shows link and bookmark buttons inline per card instead of row top-right', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await page.goto('/?book=Gen&chapter=1');
		const verse2 = page.locator('#verse-2');
		await expect(verse2).toBeVisible({ timeout: 15000 });

		await expect(verse2.locator('.verse-row-actions')).toBeHidden();
		const cellActions = verse2.locator('.verse-cell-actions');
		await expect(cellActions.first()).toBeVisible();
		await expect(cellActions.first().locator('button')).toHaveCount(2);

		await cellActions.first().getByRole('button', { name: 'Bookmark verse 2' }).click();
		await expect(cellActions.first().getByRole('button', { name: 'Remove bookmark for verse 2' })).toHaveAttribute('aria-pressed', 'true');
	});

	test('loads a cross-testament bookmark (Matt 26:64) when currently viewing WLC/LXX Gen 1:1', async ({ page }) => {
		// 1. Open Matt 26 in an NT-capable version (OpenGNT) and bookmark verse 64
		await page.goto('/?version=OpenGNT&book=Matt&chapter=26');
		const verse64 = page.locator('#verse-64');
		await expect(verse64).toBeVisible({ timeout: 15000 });

		await verse64.getByRole('button', { name: 'Bookmark verse 64' }).click();

		// 2. Navigate to OT WLC/LXX Gen 1:1
		await page.goto('/?versions=WLC,LXX&book=Gen&chapter=1');
		await expect(page.locator('#verse-1')).toBeVisible({ timeout: 15000 });
		const bookButton = page.getByRole('button', { name: 'Select book' });
		await expect(bookButton).toContainText('Gen');

		// 3. Open Bookmarks modal and click the Matt 26:64 bookmark
		await page.locator('.bookmarks-trigger-btn').first().click();
		const modal = page.getByRole('dialog', { name: 'Bookmarks' });
		await expect(modal).toBeVisible();
		await modal.getByRole('button', { name: /Matt 26:64/ }).first().click();

		// 4. Verify it switches versions and loads Matt 26:64
		await expect(modal).not.toBeVisible();
		await expect(bookButton).toContainText('Matt', { timeout: 15000 });
		await expect(page.getByRole('button', { name: 'Select chapter' })).toContainText('26');
		await expect(page.locator('#verse-64')).toBeVisible({ timeout: 15000 });
	});
});

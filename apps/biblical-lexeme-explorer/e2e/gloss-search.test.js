import { expect, test } from '@playwright/test';

test.describe('BLE Lemma Search — English gloss reverse lookup', () => {
	test('finds Hebrew lemma in /bhs by English gloss', async ({ page }) => {
		await page.goto('/bhs?panel=lex');
		const checkbox = page.getByLabel('Search English glosses');
		await expect(checkbox).toBeVisible();
		await checkbox.check();

		const input = page.locator('input[type="search"]');
		await input.fill('jehovah');
		await expect(page.getByRole('button', { name: 'יהוה' }).first()).toBeVisible({ timeout: 10000 });
	});

	test('finds Greek lemma in /sblgnt by English gloss', async ({ page }) => {
		await page.goto('/sblgnt?panel=lex');
		const checkbox = page.getByLabel('Search English glosses');
		await expect(checkbox).toBeVisible();
		await checkbox.check();

		const input = page.locator('input[type="search"]');
		await input.fill('love');
		await expect(page.getByRole('button', { name: 'ἀγαπάω' }).first()).toBeVisible({ timeout: 10000 });
	});

	test('finds Greek lemma in /lxx by English gloss', async ({ page }) => {
		await page.goto('/lxx?panel=lex');
		const checkbox = page.getByLabel('Search English glosses');
		await expect(checkbox).toBeVisible();
		await checkbox.check();

		const input = page.locator('input[type="search"]');
		await input.fill('peace');
		await expect(page.getByRole('button', { name: 'εἰρήνη' }).first()).toBeVisible({ timeout: 10000 });
	});
});

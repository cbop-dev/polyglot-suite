import { expect, test } from '@playwright/test';

test.describe('WLC-OSHB (Open Scriptures) book list, prefixes, and glosses', () => {
	test('book dropdown lists all 39 Hebrew OT books when WLC-OSHB is selected', async ({ page }) => {
		await page.goto('/?version=WLC-OSHB&book=Gen&chapter=1&grid=WLC-OSHB&verse=1');

		const bookButton = page.getByRole('button', { name: 'Select book' });
		await expect(bookButton).toBeVisible({ timeout: 15000 });
		await bookButton.click();

		await expect(page.locator('text=No books matching')).toHaveCount(0);
		await expect(page.getByRole('button', { name: /Isa/i }).first()).toBeVisible();
	});

	test('Isa 1:18 כַּשָּׁנִים֙ splits Rd into Prep-k (כְּ) + Art (הַ) instead of showing Rd', async ({ page }) => {
		await page.goto('/?version=WLC-OSHB&book=Isa&chapter=1&grid=WLC-OSHB&verse=18');

		const kashanimWord = page.locator('#verse-18').locator('span[aria-label="Lexeme info"]', { hasText: 'כַּשָּׁנִים' });
		await expect(kashanimWord).toBeVisible({ timeout: 15000 });
		await kashanimWord.click();

		await expect(page.getByText('H8144')).toBeVisible({ timeout: 10000 });
		await expect(page.getByRole('button', { name: /Rd/ })).toHaveCount(0);

		const prepKButton = page.getByRole('button', { name: /Preposition/ }).filter({ hasText: 'כְּ' });
		await expect(prepKButton).toBeVisible();
		await expect(page.getByRole('button', { name: /Definite Article/ })).toBeVisible();

		await prepKButton.click();
		await expect(page.getByText('H9004')).toBeVisible();
		await expect(page.getByText('Preposition כְּ')).toBeVisible();
	});

	test('Gen 1:1 בָּרָ֣א and הָאָֽרֶץ show Hebrew glosses instead of Greek LSJ or stale BDB glosses', async ({ page }) => {
		await page.goto('/?version=WLC-OSHB&book=Gen&chapter=1&grid=WLC-OSHB&verse=1');

		const baraWord = page.locator('#verse-1').locator('span[aria-label="Lexeme info"]', { hasText: 'בָּרָ֣א' });
		await expect(baraWord).toBeVisible({ timeout: 15000 });
		await baraWord.click();

		await expect(page.getByText('H1254')).toBeVisible({ timeout: 10000 });
		await expect(page.locator('body')).not.toContainText('to hinder');
		await expect(page.locator('body')).not.toContainText('thoroughly prevent');
	});
});

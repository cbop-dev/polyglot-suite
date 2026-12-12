import { expect, test } from '@playwright/test';

test.describe('PBR main page loads Genesis 1 Hebrew (WLC) and Greek (LXX)', () => {
	test('default landing page renders Gen 1:1 Hebrew and Greek text with no page errors', async ({ page }) => {
		const pageErrors: string[] = [];
		page.on('pageerror', (err) => pageErrors.push(err.message));

		await page.goto('/');

		const verse1 = page.locator('#verse-1');
		await expect(verse1).toBeVisible({ timeout: 20000 });

		// Verify Hebrew (WLC) Gen 1:1 loaded
		await expect(verse1).toContainText('בְּרֵאשִׁ֖ית', { timeout: 20000 });
		await expect(verse1).toContainText('אֱלֹהִ֑ים');

		// Verify Greek (LXX) Gen 1:1 loaded
		await expect(verse1).toContainText('ἐν ἀρχῇ', { timeout: 20000 });
		await expect(verse1).toContainText('ἐποίησεν');

		// Verify Hebrew diacritics toggle stays visible with WLC active
		await expect(page.locator('#hebrew-diacritics')).toBeVisible();

		expect(pageErrors, `Unexpected page errors: ${pageErrors.join('\n')}`).toHaveLength(0);
	});

	test('legacy BHS URL alias resolves to WLC and loads Gen 1:1 Hebrew and Greek', async ({ page }) => {
		const pageErrors: string[] = [];
		page.on('pageerror', (err) => pageErrors.push(err.message));

		await page.goto('/?version=BHS&book=Gen&chapter=1&grid=BHS,LXX');

		const verse1 = page.locator('#verse-1');
		await expect(verse1).toBeVisible({ timeout: 20000 });
		await expect(verse1).toContainText('בְּרֵאשִׁ֖ית', { timeout: 20000 });
		await expect(verse1).toContainText('ἐν ἀρχῇ', { timeout: 20000 });

		expect(pageErrors, `Unexpected page errors: ${pageErrors.join('\n')}`).toHaveLength(0);
	});

	test('clicking Gen 1:1 בָּרָא opens Lemma Modal with BDB H1254 gloss (not Greek LSJ)', async ({ page }) => {
		await page.goto('/');

		const baraWord = page.locator('#verse-1').locator('span[aria-label="Lexeme info"]', { hasText: 'בָּרָ֣א' });
		await expect(baraWord).toBeVisible({ timeout: 20000 });
		await baraWord.click();

		await expect(page.getByText('H1254')).toBeVisible({ timeout: 10000 });
		await expect(page.locator('body')).not.toContainText('to hinder');
		await expect(page.locator('body')).not.toContainText('thoroughly prevent');
	});
});

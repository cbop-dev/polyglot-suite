import { expect, test } from '@playwright/test';

test.describe('PBR Lemma Search — English gloss reverse lookup', () => {
	test('searches English glosses in OpenGNT and WLC, disables for Peshitta, and restores lemma mode', async ({ page }) => {
		await page.goto('/');

		// Open the Lexeme Search Panel
		await page.getByRole('button', { name: 'Open Lexeme Search Panel' }).click();
		await expect(page.getByText('Lexemes & Highlighting')).toBeVisible();

		const glossCheckbox = page.getByLabel('Search English glosses');
		await expect(glossCheckbox).toBeVisible();
		await expect(glossCheckbox).toBeEnabled();

		// Select OpenGNT (Greek)
		await page.getByRole('button', { name: 'OpenGNT (Greek)' }).click();
		await glossCheckbox.check();

		const searchInput = page.getByPlaceholder(/Type English gloss/i);
		await searchInput.fill('love');

		// Greek love lemma should appear with its gloss
		await expect(page.getByRole('button', { name: 'ἀγαπάω love 143' })).toBeVisible({ timeout: 10000 });
		await expect(page.getByText('Gloss:')).toBeVisible();

		// Switch to WLC (Open Scriptures Hebrew)
		await page.getByRole('button', { name: 'WLC (Open Scriptures)' }).click();
		await searchInput.fill('son');
		await expect(page.getByRole('button', { name: 'בֵּן son 4931' })).toBeVisible({ timeout: 10000 });

		// Switching to Peshitta disables and unchecks English gloss search
		await page.getByRole('button', { name: 'Peshitta (Syriac)' }).click();
		await expect(glossCheckbox).not.toBeChecked();
		await expect(glossCheckbox).toBeDisabled();
		await expect(page.getByText('(not yet available for Syriac)')).toBeVisible();

		// Switch back to OpenGNT and verify normal transliteration mode works
		await page.getByRole('button', { name: 'OpenGNT (Greek)' }).click();
		await expect(glossCheckbox).toBeEnabled();
		const translitInput = page.getByPlaceholder(/Type in Latin/i);
		await translitInput.fill('logos');
		await expect(page.getByText('Script:')).toBeVisible();
		await expect(page.getByRole('button', { name: 'λόγος 330' })).toBeVisible({ timeout: 10000 });
	});
});

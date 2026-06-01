import {test, expect} from '@playwright/test';

test('host bootstrap resolves and marks health pass', async ({page}) => {
	await page.goto('/');
	const node = page.getByTestId('mfe-health');
	await expect(node).toHaveAttribute('data-health', 'pass', {timeout: 30_000});
});

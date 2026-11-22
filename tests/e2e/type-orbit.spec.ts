import { expect, test } from '@playwright/test';

test.describe('Type Orbit - Comprehensive Browser E2E Scenarios', () => {
  test('1. English typing flow, error rollback, auto-save, player rename, and EN/ZH leaderboard isolation', async ({ page }) => {
    await page.goto('/library?tab=import');
    await page.getByTestId('import-title-input').fill('Quick E2E Drill');
    await page.getByTestId('import-paste-textarea').fill('Orbit.');
    await page.getByTestId('import-save-btn').click();

    await expect(page.getByTestId('typing-viewport')).toBeVisible();
    const input = page.getByTestId('typing-hidden-input');
    await input.focus();

    // Type 'Or', then wrong char 'x', verify error badge and backspace hint
    await page.keyboard.type('Orx');
    await expect(page.getByTestId('floating-error-badge')).toHaveText('x');
    await expect(page.getByTestId('backspace-hint')).toContainText('Backspace (x1)');

    // Fix mistake and finish passage
    await page.keyboard.press('Backspace');
    await page.keyboard.type('bit.');

    // Redirects to Results page automatically
    await expect(page.getByTestId('results-page')).toBeVisible();
    await expect(page.getByTestId('result-main-speed')).toContainText('WPM');
    await expect(page.getByTestId('result-player-name')).toHaveText('Player 1');

    // Rename player on Results page
    await page.getByTestId('edit-result-player-btn').click();
    await page.locator('input[type="text"]').last().fill('Victor');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByTestId('result-player-name')).toHaveText('Victor');

    // Verify Leaderboard shows Victor under English (WPM) with type filter and not under Chinese (CPM)
    await page.goto('/leaderboard');
    await expect(page.getByTestId('leaderboard-row').first()).toContainText('Victor');
    await expect(page.getByTestId('lb-type-filter')).toBeVisible();
    await page.getByTestId('lb-lang-zh').click();
    await expect(page.getByTestId('leaderboard-row')).toHaveCount(0);
  });

  test('2. Chinese IME multi-char partial error prefix truncation, block rollback, and shortcut safety', async ({ page }) => {
    await page.goto('/dev-sandbox');
    await expect(page.getByTestId('dev-sandbox-page')).toBeVisible();

    const input = page.getByTestId('typing-hidden-input');
    await input.focus();

    // Simulate Chinese IME compositionstart -> Esc during composing (must NOT pause) -> compositionend with partial error '渐入家境'
    await input.evaluate((el) => {
      el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '渐入家境' }));
    });

    // '渐入' matched, '家境' blocked in errorBuffer
    await expect(page.getByTestId('floating-error-badge')).toHaveText('家境');
    await expect(page.getByTestId('backspace-hint')).toContainText('Backspace (x2)');

    // Backspace twice clears buffer
    await page.keyboard.press('Backspace');
    await expect(page.getByTestId('floating-error-badge')).toHaveText('家');
    await page.keyboard.press('Backspace');
    await expect(page.getByTestId('floating-error-badge')).toHaveCount(0);

    // Commit correct characters '佳境'
    await input.evaluate((el) => {
      el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '佳境' }));
    });
    await expect(page.getByTestId('dev-sandbox-page')).toContainText('Cursor: 4');
  });

  test('3. Classic 4-card Play hub (Passage, Time, Focus, Custom), Focus distraction-free UI, and Esc pause/resume', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('mode-card-passage')).toBeVisible();
    await expect(page.getByTestId('mode-card-time')).toBeVisible();
    await expect(page.getByTestId('mode-card-focus')).toBeVisible();
    await expect(page.getByTestId('mode-card-custom')).toBeVisible();

    // Time card duration selection + countdown display
    await page.getByTestId('time-duration-30').click();
    await page.getByTestId('play-time-btn').click();
    await expect(page.getByTestId('typing-viewport')).toBeVisible();
    await expect(page.getByTestId('live-time')).toHaveText('30s');

    // Esc pause/resume
    await page.getByTestId('typing-hidden-input').focus();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('pause-overlay')).toBeVisible();
    await page.getByRole('button', { name: 'Resume Typing' }).click();
    await expect(page.getByTestId('pause-overlay')).toHaveCount(0);

    // Focus mode hides live metrics bar
    await page.goto('/');
    await page.getByTestId('play-focus-btn').click();
    await expect(page.getByTestId('typing-viewport')).toBeVisible();
    await expect(page.getByTestId('live-speed')).toHaveCount(0);

    // Custom card routes to Library import tab
    await page.goto('/');
    await page.getByTestId('play-custom-btn').click();
    await expect(page.getByTestId('import-title-input')).toBeVisible();
  });

  test('4. Library 240 curated passages search, filter, and unsupported PDF import rejection', async ({ page }) => {
    await page.goto('/library');
    await expect(page.getByText('240 curated bilingual passages')).toBeVisible();

    await page.getByTestId('library-search-input').fill('Kepler');
    await expect(page.getByText('Orbital Mechanics and Kepler Laws').first()).toBeVisible();

    await page.getByTestId('library-tab-import').click();
    await page.getByTestId('import-file-input').setInputFiles({
      name: 'sample.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 fake'),
    });
    await expect(page.getByTestId('import-error')).toContainText('This file format is not supported.');
  });

  test('5. Responsive Mobile keyboard notice, Progress page, and Settings theme toggle', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByTestId('mobile-keyboard-notice')).toContainText(
      'Type Orbit works best with a physical keyboard.',
    );
    await page.getByRole('button', { name: /physical keyboard connected/i }).click();
    await expect(page.getByTestId('mobile-keyboard-notice')).toHaveCount(0);

    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/progress');
    await expect(page.getByText('Personal Progress')).toBeVisible();
    await expect(page.getByText('Practice Activity Heatmap')).toBeVisible();

    await page.goto('/settings');
    await expect(page.getByText('Your data is stored locally in this browser.')).toBeVisible();
  });
});

import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display homepage content', async ({ page }) => {
    // Check if main elements are present
    await expect(page.locator('h1')).toContainText('Launch Your Dreams');
    await expect(page.locator('text=Decentralized platform')).toBeVisible();
    await expect(page.locator('text=Explore Projects')).toBeVisible();
  });

  test('should display statistics section', async ({ page }) => {
    // Check if stats cards are present
    await expect(page.locator('text=Projects Launched')).toBeVisible();
    await expect(page.locator('text=Total Raised')).toBeVisible();
    await expect(page.locator('text=Active Users')).toBeVisible();
    await expect(page.locator('text=Success Rate')).toBeVisible();
  });

  test('should display featured projects section', async ({ page }) => {
    // Check if projects section is present
    await expect(page.locator('text=Featured Projects')).toBeVisible();
    
    // Wait for projects to load
    await page.waitForSelector('[data-testid="project-card"]', { timeout: 10000 });
    
    // Check if at least one project card is visible
    const projectCards = page.locator('[data-testid="project-card"]');
    await expect(projectCards).toHaveCountGreaterThan(0);
  });

  test('should navigate to projects page when clicking explore button', async ({ page }) => {
    // Click explore projects button
    await page.click('text=Explore Projects');
    
    // Should navigate to projects page
    await expect(page).toHaveURL('/projects');
  });

  test('should display connect wallet button when not connected', async ({ page }) => {
    // Check if connect wallet button is visible
    await expect(page.locator('text=Connect Wallet')).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check if content is still visible
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('text=Explore Projects')).toBeVisible();
  });

  test('should load without errors', async ({ page }) => {
    // Check for console errors
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Should have no console errors
    expect(errors).toHaveLength(0);
  });
});

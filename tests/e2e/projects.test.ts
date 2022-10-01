import { test, expect } from '@playwright/test';

test.describe('Projects Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/projects');
  });

  test('should display projects page content', async ({ page }) => {
    // Check if main elements are present
    await expect(page.locator('h1')).toContainText('Discover Projects');
    await expect(page.locator('text=Filter Projects')).toBeVisible();
  });

  test('should display projects list', async ({ page }) => {
    // Wait for projects to load
    await page.waitForSelector('[data-testid="project-card"]', { timeout: 10000 });
    
    // Check if project cards are visible
    const projectCards = page.locator('[data-testid="project-card"]');
    await expect(projectCards).toHaveCountGreaterThan(0);
  });

  test('should filter projects by status', async ({ page }) => {
    // Select live status filter
    await page.selectOption('select[id="status"]', 'live');
    
    // Wait for filtered results
    await page.waitForTimeout(1000);
    
    // Check if only live projects are shown
    const projectCards = page.locator('[data-testid="project-card"]');
    const liveProjects = page.locator('text=Live');
    await expect(liveProjects).toHaveCountGreaterThan(0);
  });

  test('should search projects', async ({ page }) => {
    // Enter search query
    await page.fill('input[id="search"]', 'DeFi');
    
    // Wait for search results
    await page.waitForTimeout(1000);
    
    // Check if search results contain the query
    const projectCards = page.locator('[data-testid="project-card"]');
    await expect(projectCards).toHaveCountGreaterThan(0);
    
    // Check if at least one project contains the search term
    const searchResults = page.locator('text=DeFi');
    await expect(searchResults).toHaveCountGreaterThan(0);
  });

  test('should navigate to project details', async ({ page }) => {
    // Wait for projects to load
    await page.waitForSelector('[data-testid="project-card"]', { timeout: 10000 });
    
    // Click on first project card
    const firstProject = page.locator('[data-testid="project-card"]').first();
    await firstProject.click();
    
    // Should navigate to project details page
    await expect(page).toHaveURL(/\/projects\/\d+/);
  });

  test('should load more projects when clicking load more', async ({ page }) => {
    // Wait for projects to load
    await page.waitForSelector('[data-testid="project-card"]', { timeout: 10000 });
    
    // Check if load more button is visible
    const loadMoreButton = page.locator('text=Load More Projects');
    if (await loadMoreButton.isVisible()) {
      const initialCount = await page.locator('[data-testid="project-card"]').count();
      
      // Click load more
      await loadMoreButton.click();
      
      // Wait for new projects to load
      await page.waitForTimeout(1000);
      
      // Check if more projects are loaded
      const newCount = await page.locator('[data-testid="project-card"]').count();
      expect(newCount).toBeGreaterThan(initialCount);
    }
  });

  test('should display empty state when no projects found', async ({ page }) => {
    // Search for non-existent project
    await page.fill('input[id="search"]', 'NonExistentProject123');
    
    // Wait for search results
    await page.waitForTimeout(1000);
    
    // Check if empty state is displayed
    await expect(page.locator('text=No projects found')).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check if content is still visible
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('text=Filter Projects')).toBeVisible();
    
    // Check if project cards are still visible
    await page.waitForSelector('[data-testid="project-card"]', { timeout: 10000 });
    const projectCards = page.locator('[data-testid="project-card"]');
    await expect(projectCards).toHaveCountGreaterThan(0);
  });
});

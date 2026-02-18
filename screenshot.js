const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Set viewport to capture full width
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  // Navigate to the dashboard
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  
  // Wait additional 2 seconds to ensure all animations complete
  await page.waitForTimeout(2000);
  
  // Take screenshot
  await page.screenshot({ path: '/tmp/dashboard.png', fullPage: true });
  
  console.log('Screenshot saved to /tmp/dashboard.png');
  
  await browser.close();
})();

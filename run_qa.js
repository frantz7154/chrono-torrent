const { chromium } = require('playwright');
const { join } = require('path');

const consoleErrors = [];
const consoleWarnings = [];

async function runQA() {
  console.log('Initiating Chrono Torrent Automated Browser QA...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // Set viewport to perfectly fit the widened widescreen cabinet and side panels
  await page.setViewportSize({ width: 1400, height: 750 });

  // Listen for console errors & warnings
  page.on('console', msg => {
    const text = msg.text();
    if (msg.type() === 'error') {
      consoleErrors.push(text);
      console.log(`[BROWSER ERROR]: ${text}`);
    } else if (msg.type() === 'warning') {
      consoleWarnings.push(text);
      console.log(`[BROWSER WARNING]: ${text}`);
    } else {
      console.log(`[BROWSER LOG]: ${text}`);
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push(err.toString());
    console.error(`[RUNTIME EXCEPTION]: ${err.toString()}`);
  });

  try {
    // 1. Navigate to local server
    console.log('Navigating to http://localhost:8000 ...');
    await page.goto('http://localhost:8000', { waitUntil: 'load', timeout: 5000 });
    
    // Wait briefly for preloader to finish and transition to TITLE screen
    console.log('Waiting for preloader asset compiles...');
    await page.waitForTimeout(1000);

    // Save Title Screen Screenshot
    const titlePath = join(__dirname, 'assets', 'screenshot_title.png');
    await page.screenshot({ path: titlePath });
    console.log(`Captured Title Screen screenshot at: ${titlePath}`);

    // 2. Press Space to switch to SHIP_SELECT state
    console.log('Pressing SPACE to enter Fighter Selection Screen...');
    await page.keyboard.press('Space');
    await page.waitForTimeout(1200); // Wait for progress bar stats animations

    // Save Fighter Selection Screen Screenshot
    const selectPath = join(__dirname, 'assets', 'screenshot_select.png');
    await page.screenshot({ path: selectPath });
    console.log(`Captured Fighter Selection screenshot at: ${selectPath}`);

    // 3. Press Space again to start the gameplay state
    console.log('Pressing SPACE to initiate deployment into Gameplay...');
    await page.keyboard.press('Space');
    await page.waitForTimeout(1000); // Let some gameplay frame ticks occur

    // Save Active Gameplay Screen Screenshot
    const gameplayPath = join(__dirname, 'assets', 'screenshot_gameplay.png');
    await page.screenshot({ path: gameplayPath });
    console.log(`Captured Active Gameplay screenshot at: ${gameplayPath}`);

  } catch (error) {
    console.error('QA Automation Script encountered a failure:', error);
    consoleErrors.push(error.toString());
  } finally {
    await browser.close();
    console.log('--------------------------------------------------');
    console.log('AUTOMATED BROWSER TESTING SUMMARY:');
    console.log(`Total Runtime Exceptions / Errors: ${consoleErrors.length}`);
    console.log(`Total Console Warnings: ${consoleWarnings.length}`);
    console.log('--------------------------------------------------');
    
    if (consoleErrors.length === 0) {
      console.log('BUILD QA SUCCESSFUL: Chrono Torrent compiles with 0 canvas rendering errors.');
      process.exit(0);
    } else {
      console.error('BUILD QA FAILURE: Found errors in console or runtime compilation.');
      process.exit(1);
    }
  }
}

runQA();

/**
 * Automated Screenshot Capture Script
 * Spawns Vite preview server, launches Playwright Chromium, navigates all 9 views,
 * and saves high-resolution 1440x900 PNG screenshots into docs/screenshots/.
 */

import { chromium } from 'playwright';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const screenshotsDir = path.resolve(projectRoot, 'docs', 'screenshots');

if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log('Starting Vite preview server on port 4173...');
  const server = spawn('npm.cmd', ['run', 'preview', '--', '--port', '4173', '--host'], {
    cwd: projectRoot,
    stdio: 'pipe',
    shell: true,
  });

  server.stdout.on('data', (d) => process.stdout.write(`[Vite] ${d}`));
  server.stderr.on('data', (d) => process.stderr.write(`[Vite ERR] ${d}`));

  // Wait 3 seconds for server startup
  await wait(3000);

  console.log('Launching Playwright Chromium browser...');
  const browser = await chromium.launch({
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1.5,
  });

  const page = await context.newPage();

  const baseUrl = 'http://localhost:4173';

  try {
    console.log('Navigating to', baseUrl);
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await wait(1000);

    // 1. Dashboard Overview
    console.log('Capturing 01_dashboard_overview.png...');
    await page.locator('nav button:has-text("Overview & examples")').click();
    await wait(800);
    await page.screenshot({ path: path.join(screenshotsDir, '01_dashboard_overview.png') });

    // 2. Machine Editor (Mealy)
    console.log('Capturing 02_machine_editor_mealy.png...');
    await page.locator('nav button:has-text("Define states and transitions")').click();
    await wait(800);
    await page.screenshot({ path: path.join(screenshotsDir, '02_machine_editor_mealy.png') });

    // 3. Mealy to Moore Conversion
    console.log('Capturing 03_mealy_to_moore_conversion.png...');
    await page.locator('nav button:has-text("Step through the construction")').click();
    await wait(1200);
    await page.screenshot({ path: path.join(screenshotsDir, '03_mealy_to_moore_conversion.png') });

    // 4. Moore to Mealy Conversion
    console.log('Capturing 04_moore_to_mealy_conversion.png...');
    // Load EX-02 Moore preset from selector
    await page.locator('select').first().selectOption('EX-02');
    await wait(800);
    await page.locator('nav button:has-text("Step through the construction")').click();
    await wait(1200);
    await page.screenshot({ path: path.join(screenshotsDir, '04_moore_to_mealy_conversion.png') });

    // 5. Graph Studio
    console.log('Capturing 05_graph_visualization_studio.png...');
    await page.locator('nav button:has-text("Diagrams")').click();
    await wait(1200);
    await page.screenshot({ path: path.join(screenshotsDir, '05_graph_visualization_studio.png') });

    // 6. Step-by-Step Debugger (Step 3)
    console.log('Capturing 06_step_by_step_debugger.png...');
    await page.locator('select').first().selectOption('EX-01');
    await wait(800);
    await page.locator('nav button:has-text("Step through the construction")').click();
    await wait(800);
    // Click Next Step button twice
    const nextBtn = page.getByTitle('Next step (→)');
    await nextBtn.click();
    await wait(400);
    await nextBtn.click();
    await wait(600);
    await page.screenshot({ path: path.join(screenshotsDir, '06_step_by_step_debugger.png') });

    // 7. String Simulator Lockstep
    console.log('Capturing 07_string_simulator_lockstep.png...');
    await page.locator('nav button:has-text("Run an input string on both")').click();
    await wait(800);
    const stepForwardBtn = page.getByTitle('Next step (→)');
    if (await stepForwardBtn.isVisible()) {
      await stepForwardBtn.click();
      await wait(300);
      await stepForwardBtn.click();
      await wait(300);
    }
    await page.screenshot({ path: path.join(screenshotsDir, '07_string_simulator_lockstep.png') });

    // 8. Equivalence Testing Exhaustive
    console.log('Capturing 08_equivalence_checker_exhaustive.png...');
    await page.locator('nav button:has-text("Compare outputs on many strings")').click();
    await wait(800);
    const runExhaustiveBtn = page.getByRole('button', { name: /Run again|Run for/i });
    if (await runExhaustiveBtn.isVisible()) {
      await runExhaustiveBtn.click();
      await wait(800);
    }
    await page.screenshot({ path: path.join(screenshotsDir, '08_equivalence_checker_exhaustive.png') });

    // 9. Validation Error Diagnostics
    console.log('Capturing 09_validation_error_diagnostics.png...');
    await page.locator('nav button:has-text("Define states and transitions")').click();
    await wait(600);
    // Remove state to trigger diagnostic
    const removeBtn = page.locator('button:has-text("×")').first();
    if (await removeBtn.isVisible()) {
      await removeBtn.click();
      await wait(600);
    }
    await page.screenshot({ path: path.join(screenshotsDir, '09_validation_error_diagnostics.png') });

    console.log('All 9 screenshots captured successfully!');
  } catch (err) {
    console.error('Error during screenshot capture:', err);
  } finally {
    await browser.close();
    server.kill();
    process.exit(0);
  }
}

main();

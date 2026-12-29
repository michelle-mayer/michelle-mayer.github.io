import { execFile, fork } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Wait for the listener before printing the link, but let Playwright exit afterwards.
function startViewer(directory) {
  return new Promise((resolve, reject) => {
    const child = fork(new URL('./gallery-server.mjs', import.meta.url), [directory], {
      detached: true, stdio: 'ignore', execArgv: [],
    });
    child.once('error', reject);
    child.once('exit', (code) => reject(new Error(`Gallery server exited before startup (code ${code}).`)));
    child.once('message', ({ url, alternate, error }) => {
      if (child.connected) child.disconnect();
      child.unref();
      if (alternate) console.log('The usual gallery port is busy. Using a free local port instead.');
      if (error) reject(new Error(error));
      else resolve(url);
    });
  });
}

export async function showGallery(directory) {
  if (!existsSync(join(directory, 'index.html'))) {
    throw new Error('No layout gallery yet. Run npm run test:layout first.');
  }
  if (process.env.CI) {
    console.log(`Layout review saved in ${directory} (CI: browser and viewer disabled).`);
    return;
  }
  const url = await startViewer(directory);
  console.log(`Layout review: ${url}`);
  console.log('Stops after 30 minutes idle. Reopen with: npm run review:layout');
  if (process.env.LAYOUT_OPEN === '0') return;
  const [command, ...args] = process.platform === 'win32'
    ? ['rundll32.exe', 'url.dll,FileProtocolHandler', url]
    : [process.platform === 'darwin' ? 'open' : 'xdg-open', url];
  execFile(command, args, { windowsHide: true }, (error) => {
    if (error) console.warn(`Could not open the layout gallery automatically: ${error.message}\nOpen ${url} manually.`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  showGallery(resolve('.cache', 'playwright', 'views')).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

import fs from 'node:fs';
import path from 'node:path';

const polyfill = `if (typeof MessageChannel === "undefined") {
  globalThis.MessageChannel = class MessageChannel {
    constructor() {
      this.port1 = { onmessage: null, postMessage: () => {}, close: () => {} };
      this.port2 = { onmessage: null, postMessage: () => {}, close: () => {} };
    }
  };
}\n`;

const workerDir = path.resolve('dist/_worker.js');
if (fs.existsSync(workerDir)) {
  const files = fs.readdirSync(workerDir, { recursive: true });
  for (const f of files) {
    if (typeof f === 'string' && f.endsWith('.mjs')) {
      const fullPath = path.join(workerDir, f);
      const content = fs.readFileSync(fullPath, 'utf8');
      if (!content.startsWith('if (typeof MessageChannel')) {
        fs.writeFileSync(fullPath, polyfill + content, 'utf8');
      }
    }
  }
  console.log('✅ Injected MessageChannel polyfill into all Cloudflare Worker chunks.');
}

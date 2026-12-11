const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.PORT) || 5173;
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

// The legal pages live on the platform; the site only points at them.
const PLATFORM = 'https://social.kartavyatech.com';
const legalPages = {
  '/privacy': '/privacy', '/privacy-policy': '/privacy',
  '/terms': '/terms', '/termsofuse': '/terms', '/terms-of-use': '/terms', '/terms-of-service': '/terms',
  '/data-deletion': '/data-deletion',
};

http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host}`).pathname);
  const legal = legalPages[pathname.toLowerCase().replace(/\/+$/, '')];
  if (legal) {
    res.writeHead(301, { Location: `${PLATFORM}${legal}` }).end();
    return;
  }
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.resolve(root, `.${requestedPath}`);

  if (!filePath.startsWith(`${root}${path.sep}`) && filePath !== path.join(root, 'index.html')) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Not found');
      return;
    }

    res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream' });
    res.end(content);
  });
}).listen(port, '127.0.0.1', () => {
  console.log(`Staffstream marketing site running at http://127.0.0.1:${port}`);
});

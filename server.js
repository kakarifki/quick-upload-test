const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3080;
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (req.method === 'POST' && req.url === '/upload') {
    const startTime = Date.now();
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
    });

    req.on('end', () => {
      const elapsed = (Date.now() - startTime) / 1000 || 0.001;
      const speedMbps = (totalBytes * 8) / (elapsed * 1_000_000);
      const speedMBs = totalBytes / (elapsed * 1_000_000);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        size: totalBytes,
        timeSeconds: parseFloat(elapsed.toFixed(3)),
        speedMbps: parseFloat(speedMbps.toFixed(2)),
        speedMBs: parseFloat(speedMBs.toFixed(2)),
      }));
    });

    req.on('error', () => {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Upload failed' }));
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Upload Tester running on http://0.0.0.0:${PORT}`);
});

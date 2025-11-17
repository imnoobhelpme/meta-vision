const {
    createServer
} = require('http');
const {
    createReadStream,
    existsSync,
    statSync
} = require('fs');
const {
    extname,
    join,
    normalize
} = require('path');

const PORT = 3000;
const root = process.cwd();

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    'default': 'application/octet-stream'
};

createServer((req, res) => {
    try {
        let urlPath = decodeURIComponent(req.url.split('?')[0]);
        if (urlPath === '/' || urlPath.endsWith('/')) urlPath += 'index.html';

        // 디렉터리 탈출 방지
        const safePath = normalize(join(root, urlPath));
        if (!safePath.startsWith(root)) {
            res.writeHead(403);
            res.end('Forbidden');
            return;
        }

        if (!existsSync(safePath)) {
            res.writeHead(404);
            res.end('Not Found');
            return;
        }

        if (statSync(safePath).isDirectory()) {
            const idx = join(safePath, 'index.html');
            if (!existsSync(idx)) {
                res.writeHead(404);
                res.end('Not Found');
                return;
            }
            return serve(idx, res);
        }
        serve(safePath, res);
    } catch {
        res.writeHead(500);
        res.end('Server Error');
    }
}).listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
});

function serve(filePath, res) {
    const ext = extname(filePath).toLowerCase();
    res.writeHead(200, {
        'Content-Type': MIME[ext] || MIME.default
    });
    createReadStream(filePath).pipe(res);
}
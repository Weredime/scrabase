#!/usr/bin/env node
// Serve ./dist locally, the way the live site does:
//   /*            -> dist/* (SPA fallback to dist/index.html)
//   /v1/*         -> proxied to the live API (HTTP and the /v1/live/counts WebSocket)
// Usage: node scripts/serve-dist.mjs [port]   (default 4173)
import { createServer, request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { connect as tlsConnect } from 'node:tls';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const UPSTREAM = new URL(process.env.SCRABASE_API ?? 'https://scrabase.weredime.dev');
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.ico': 'image/x-icon',
	'.txt': 'text/plain; charset=utf-8'
};

async function file(path) {
	try {
		const s = await stat(path);
		return s.isFile() ? path : null;
	} catch {
		return null;
	}
}

function proxy(req, res) {
	const send = UPSTREAM.protocol === 'https:' ? httpsRequest : httpRequest;
	const up = send(
		{
			hostname: UPSTREAM.hostname,
			port: UPSTREAM.port || (UPSTREAM.protocol === 'https:' ? 443 : 80),
			path: req.url,
			method: req.method,
			headers: { ...req.headers, host: UPSTREAM.host }
		},
		(r) => {
			res.writeHead(r.statusCode ?? 502, r.headers);
			r.pipe(res);
		}
	);
	up.on('error', (e) => {
		res.writeHead(502, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ error: { code: 'bad_gateway', message: String(e) } }));
	});
	req.pipe(up);
}

const server = createServer(async (req, res) => {
	const url = new URL(req.url ?? '/', 'http://x');
	if (url.pathname.startsWith('/v1/') || url.pathname === '/v1') return proxy(req, res);
	// Test helper: /__viewport?w=390&h=2000&src=/... wraps a page in an
	// iframe of exactly that size (headless Chrome won't make windows < ~500px).
	if (url.pathname === '/__viewport') {
		const w = Number(url.searchParams.get('w') ?? 390);
		const h = Number(url.searchParams.get('h') ?? 2000);
		const src = url.searchParams.get('src') ?? '/';
		if (!src.startsWith('/') || src.startsWith('//')) return res.writeHead(400).end();
		res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		return res.end(
			`<!doctype html><body style="margin:0;background:#888"><iframe src="${src.replace(/"/g, '&quot;')}" style="width:${w}px;height:${h}px;border:0;display:block;margin:0 auto"></iframe>`
		);
	}
	if (url.pathname === '/app' || url.pathname.startsWith('/app/')) {
		res.writeHead(301, { location: (url.pathname.slice(4) || '/') + url.search });
		return res.end();
	}
	const rel = normalize(decodeURIComponent(url.pathname.slice(1))).replace(/^(\.\.[/\\])+/, '');
	let path = await file(join(DIST, rel));
	let status = 200;
	if (!path) {
		if (rel.startsWith('_app/')) {
			res.writeHead(404);
			return res.end();
		}
		path = join(DIST, 'index.html');
	}
	const body = await readFile(path);
	const immutable = rel.startsWith('_app/immutable/');
	res.writeHead(status, {
		'content-type': TYPES[extname(path)] ?? 'application/octet-stream',
		'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache'
	});
	res.end(body);
});

// WebSocket upgrade for /v1/live/counts: tunnel the raw socket to the upstream.
server.on('upgrade', (req, socket, head) => {
	if (!req.url?.startsWith('/v1/')) return socket.destroy();
	const port = Number(UPSTREAM.port || 443);
	const up = tlsConnect({ host: UPSTREAM.hostname, port, servername: UPSTREAM.hostname }, () => {
		const headers = { ...req.headers, host: UPSTREAM.host, origin: UPSTREAM.origin };
		let raw = `${req.method} ${req.url} HTTP/1.1\r\n`;
		for (const [k, v] of Object.entries(headers)) raw += `${k}: ${v}\r\n`;
		up.write(raw + '\r\n');
		if (head?.length) up.write(head);
		up.pipe(socket);
		socket.pipe(up);
	});
	up.on('error', () => socket.destroy());
	socket.on('error', () => up.destroy());
});

server.listen(PORT, () => {
	console.log(`serving ${DIST} at http://localhost:${PORT}/  (/v1 -> ${UPSTREAM.origin})`);
});

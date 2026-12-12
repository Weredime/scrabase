// Thin client for the same-origin /v1 API. All URLs are relative so the app
// works unchanged behind the Vite dev proxy and on the production origin.

export type Params = Record<string, string | number | boolean | null | undefined>;

export class ApiError extends Error {
	constructor(
		public status: number,
		public code: string,
		message: string
	) {
		super(message);
		this.name = 'ApiError';
	}
	get notFound() {
		return this.status === 404;
	}
}

const TTL = 60_000;
const cache = new Map<string, { at: number; value: Promise<unknown> }>();

export function apiUrl(path: string, params: Params = {}): string {
	const q = new URLSearchParams();
	for (const [k, v] of Object.entries(params)) {
		if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
	}
	const qs = q.toString();
	return `/v1${path}${qs ? `?${qs}` : ''}`;
}

async function request<T>(url: string, signal: AbortSignal | undefined, timeoutMs: number): Promise<T> {
	const timeout = AbortSignal.timeout(timeoutMs);
	const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
	let res: Response;
	try {
		res = await fetch(url, { signal: combined, headers: { accept: 'application/json' } });
	} catch (e) {
		if (signal?.aborted) throw e;
		if (timeout.aborted) {
			throw new ApiError(0, 'timeout', 'The server took too long to answer.');
		}
		throw new ApiError(0, 'network', 'Could not reach the Scrabase API. Check your connection.');
	}
	if (res.ok) return (await res.json()) as T;
	let code = 'http_' + res.status;
	let message = `The server answered ${res.status}${res.statusText ? ' ' + res.statusText : ''}.`;
	if (res.status === 502 || res.status === 503 || res.status === 504) {
		code = 'timeout';
		message = 'The server took too long to answer this one. It may work on a second try.';
	}
	let text = '';
	try {
		text = await res.text();
	} catch {
		/* no body */
	}
	try {
		const body = JSON.parse(text);
		if (body?.error?.message) {
			code = body.error.code ?? code;
			message = body.error.message;
		}
	} catch {
		/* not JSON (e.g. a proxy's plain-text error page) */
	}
	throw new ApiError(res.status, code, message);
}

/**
 * GET a /v1 path. Successful responses are cached in memory for a minute so
 * switching tabs back and forth does not refetch.
 */
export function api<T>(
	path: string,
	params: Params = {},
	opts: { signal?: AbortSignal; timeoutMs?: number; fresh?: boolean } = {}
): Promise<T> {
	const url = apiUrl(path, params);
	const hit = cache.get(url);
	if (!opts.fresh && hit && Date.now() - hit.at < TTL) return hit.value as Promise<T>;
	const p = request<T>(url, opts.signal, opts.timeoutMs ?? 30_000);
	cache.set(url, { at: Date.now(), value: p });
	p.catch(() => {
		if (cache.get(url)?.value === p) cache.delete(url);
	});
	return p;
}

export function errorMessage(e: unknown): string {
	if (e instanceof ApiError) return e.message;
	if (e instanceof Error) return e.message;
	return String(e);
}

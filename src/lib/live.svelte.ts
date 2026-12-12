// Live index counts: /v1/stats once, then the /v1/live/counts WebSocket,
// which pushes the same JSON on every change. Falls back to polling.
import { api } from './api';
import type { Stats } from './types';

export class LiveCounts {
	stats = $state.raw<Stats | undefined>(undefined);
	status = $state<'connecting' | 'live' | 'polling' | 'error'>('connecting');
	#ws: WebSocket | undefined;
	#timer: ReturnType<typeof setTimeout> | undefined;
	#tries = 0;
	#closed = false;

	constructor() {
		$effect(() => {
			this.#start();
			return () => this.#stop();
		});
	}

	#start() {
		api<Stats>('/stats', {}, { fresh: true })
			.then((s) => {
				if (!this.stats) this.stats = s;
			})
			.catch(() => {
				if (!this.stats) this.status = 'error';
			});
		this.#connect();
	}

	#connect() {
		if (this.#closed || typeof WebSocket === 'undefined') return;
		const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
		let ws: WebSocket;
		try {
			ws = new WebSocket(`${proto}//${location.host}/v1/live/counts`);
		} catch {
			this.#poll();
			return;
		}
		this.#ws = ws;
		ws.onopen = () => {
			this.#tries = 0;
			this.status = 'live';
		};
		ws.onmessage = (ev) => {
			try {
				const s = JSON.parse(ev.data) as Stats;
				if (s?.counts) this.stats = s;
			} catch {
				/* ignore malformed frames */
			}
		};
		ws.onclose = () => {
			if (this.#closed) return;
			this.#tries++;
			if (this.#tries > 4) this.#poll();
			else {
				this.status = 'connecting';
				this.#timer = setTimeout(() => this.#connect(), Math.min(30_000, 1000 * 2 ** this.#tries));
			}
		};
	}

	#poll() {
		if (this.#closed) return;
		this.status = 'polling';
		this.#timer = setTimeout(async () => {
			try {
				this.stats = await api<Stats>('/stats', {}, { fresh: true });
			} catch {
				/* keep the last numbers */
			}
			this.#poll();
		}, 30_000);
	}

	#stop() {
		this.#closed = true;
		clearTimeout(this.#timer);
		this.#ws?.close();
	}
}

export function perMinute(rate: number | undefined) {
	return Math.round((rate ?? 0) * 60);
}

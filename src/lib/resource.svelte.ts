// Reactive loaders for API data. Construct them during component init; they
// abort their in-flight request when the component is destroyed.
import { api, ApiError, type Params } from './api';
export type { Params };
import type { Page } from './types';

function onTeardown(fn: () => void) {
	try {
		$effect(() => fn);
	} catch {
		/* constructed outside a component: no teardown */
	}
}

export class Resource<T> {
	data = $state.raw<T | undefined>(undefined);
	error = $state.raw<ApiError | Error | undefined>(undefined);
	loading = $state(true);
	#ctrl: AbortController | undefined;
	#fetch: (signal: AbortSignal, fresh: boolean) => Promise<T>;

	constructor(fetcher: (signal: AbortSignal, fresh: boolean) => Promise<T>, lazy = false) {
		this.#fetch = fetcher;
		onTeardown(() => this.#ctrl?.abort());
		if (!lazy) this.load();
		else this.loading = false;
	}

	get notFound() {
		return this.error instanceof ApiError && this.error.notFound;
	}

	async load(fresh = false) {
		this.#ctrl?.abort();
		const ctrl = (this.#ctrl = new AbortController());
		this.loading = true;
		this.error = undefined;
		try {
			const d = await this.#fetch(ctrl.signal, fresh);
			if (ctrl.signal.aborted) return;
			this.data = d;
		} catch (e) {
			if (ctrl.signal.aborted) return;
			this.error = e as Error;
		} finally {
			if (!ctrl.signal.aborted) this.loading = false;
		}
	}

	retry = () => this.load(true);
}

export function get<T>(path: string, params: Params = {}, timeoutMs?: number) {
	return new Resource<T>((signal, fresh) => api<T>(path, params, { signal, fresh, timeoutMs }));
}

/** An offset-paginated list with "Load more". */
export class Paged<T> {
	items = $state.raw<T[]>([]);
	hasMore = $state(false);
	loading = $state(false);
	started = $state(false);
	error = $state.raw<ApiError | Error | undefined>(undefined);
	#ctrl: AbortController | undefined;

	constructor(
		public path: string,
		public params: Params = {},
		public limit = 24,
		public timeoutMs?: number
	) {
		onTeardown(() => this.#ctrl?.abort());
		this.more();
	}

	get notFound() {
		return this.error instanceof ApiError && this.error.notFound;
	}

	async more(fresh = false) {
		if (this.loading) return;
		const ctrl = (this.#ctrl = new AbortController());
		this.loading = true;
		this.started = true;
		this.error = undefined;
		try {
			const page = await api<Page<T>>(
				this.path,
				{ ...this.params, limit: this.limit, offset: this.items.length },
				{ signal: ctrl.signal, fresh, timeoutMs: this.timeoutMs }
			);
			if (ctrl.signal.aborted) return;
			this.items = [...this.items, ...page.data];
			this.hasMore = page.has_more;
		} catch (e) {
			if (ctrl.signal.aborted) return;
			this.error = e as Error;
		} finally {
			if (!ctrl.signal.aborted) this.loading = false;
		}
	}

	retry = () => this.more(true);
	loadMore = () => this.more();
}

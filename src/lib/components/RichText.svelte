<script lang="ts">
	// Plain text from Scratch (bios, notes, comments) with URLs and @mentions
	// turned into links. Built from text nodes, never {@html}.
	import { userHref } from '$lib/links';

	let { text, clamp = 0 }: { text: string | null | undefined; clamp?: number } = $props();

	type Tok = { t: 'text' | 'url' | 'user'; v: string };
	const RE = /(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+|@[A-Za-z0-9_-]{1,20})/g;

	const toks = $derived.by(() => {
		const s = text ?? '';
		const out: Tok[] = [];
		let last = 0;
		for (const m of s.matchAll(RE)) {
			if (m.index > last) out.push({ t: 'text', v: s.slice(last, m.index) });
			const v = m[0];
			out.push({ t: v.startsWith('@') ? 'user' : 'url', v });
			last = m.index + v.length;
		}
		if (last < s.length) out.push({ t: 'text', v: s.slice(last) });
		return out;
	});
	let open = $state(false);
	const long = $derived(clamp > 0 && (text ?? '').length > clamp);
</script>

<div class="rt prewrap" class:clamped={long && !open}>
	{#each toks as tk, i (i)}{#if tk.t === 'text'}{tk.v}{:else if tk.t === 'user'}<a href={userHref(tk.v.slice(1))}
				>{tk.v}</a
			>{:else}<a
				href={tk.v.startsWith('http') ? tk.v : `https://${tk.v}`}
				rel="nofollow noopener noreferrer"
				target="_blank">{tk.v}</a
			>{/if}{/each}
</div>
{#if long}
	<button class="more" type="button" onclick={() => (open = !open)} aria-expanded={open}>
		{open ? 'Show less' : 'Show more'}
	</button>
{/if}

<style>
	.rt.clamped {
		max-height: 9.5em;
		overflow: hidden;
		mask-image: linear-gradient(to bottom, #000 60%, transparent);
	}
	.more {
		border: 0;
		background: none;
		color: var(--link);
		font: inherit;
		font-weight: 700;
		font-size: 0.85rem;
		padding: 4px 0;
		cursor: pointer;
	}
</style>

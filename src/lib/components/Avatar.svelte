<script lang="ts">
	let {
		src,
		name,
		size = 48,
		decorative = false,
		still = false
	}: {
		src: string | null | undefined;
		name: string | null | undefined;
		size?: number;
		decorative?: boolean;
		/** Hold animated avatars on their first frame until an ancestor with
		 * the class `play-avatars` is hovered or focused. */
		still?: boolean;
	} = $props();
	let failed = $state(false);
	let frame: HTMLCanvasElement | undefined = $state();
	let drawn = $state(false);
	// Paint the image's first frame onto a canvas that covers it. If that fails
	// the image just shows as normal.
	function hold(e: Event) {
		const img = e.currentTarget as HTMLImageElement;
		const ctx = frame?.getContext('2d');
		if (!ctx || !frame) return;
		try {
			ctx.drawImage(img, 0, 0, frame.width, frame.height);
			drawn = true;
		} catch {
			drawn = false;
		}
	}
	const initial = $derived((name ?? '?').slice(0, 1).toUpperCase());
</script>

{#if src && !failed && still}
	<span class="hold" class:drawn style:width="{size}px" style:height="{size}px">
		<img
			class="av"
			{src}
			alt={decorative ? '' : `${name ?? 'Unknown user'}'s avatar`}
			width={size}
			height={size}
			style:width="{size}px"
			style:height="{size}px"
			loading="lazy"
			referrerpolicy="no-referrer"
			onload={hold}
			onerror={() => (failed = true)}
		/>
		<canvas class="av frame" bind:this={frame} width={size * 2} height={size * 2} aria-hidden="true"></canvas>
	</span>
{:else if src && !failed}
	<img
		class="av"
		{src}
		alt={decorative ? '' : `${name ?? 'Unknown user'}'s avatar`}
		width={size}
		height={size}
		style:width="{size}px"
		style:height="{size}px"
		loading="lazy"
		referrerpolicy="no-referrer"
		onerror={() => (failed = true)}
	/>
{:else}
	<span
		class="av ph"
		style:width="{size}px"
		style:height="{size}px"
		style:font-size="{Math.round(size * 0.45)}px"
		role={decorative ? undefined : 'img'}
		aria-label={decorative ? undefined : `${name ?? 'Unknown user'}'s avatar`}
		aria-hidden={decorative ? 'true' : undefined}>{initial}</span
	>
{/if}

<style>
	.av {
		border-radius: 8px;
		flex: none;
		object-fit: cover;
		background: var(--surface-3);
		display: block;
		border: 1px solid var(--border);
	}
	.hold {
		position: relative;
		display: block;
		flex: none;
	}
	.frame {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		visibility: hidden;
	}
	.drawn .frame {
		visibility: visible;
	}
	:global(.play-avatars:hover) .drawn .frame,
	:global(.play-avatars:focus-within) .drawn .frame {
		visibility: hidden;
	}
	.ph {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--ink-2);
		font-weight: 700;
	}
</style>

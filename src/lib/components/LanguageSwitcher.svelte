<script lang="ts">
	import { page } from '$app/state';
	import { Languages } from 'lucide-svelte';
	import { locales, getLocale, localizeHref } from '$lib/paraglide/runtime';
	import { m as msgs } from '$lib/paraglide/messages';

	let open = $state(false);
	let root: HTMLDivElement | undefined = $state();
	let trigger: HTMLButtonElement | undefined = $state();

	const current = $derived(getLocale());

	const labels: Record<string, () => string> = {
		en: msgs.locale_label_en,
		ru: msgs.locale_label_ru
	};

	function toggle(e: MouseEvent) {
		e.stopPropagation();
		open = !open;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) {
			event.preventDefault();
			open = false;
			trigger?.focus();
		}
	}

	function onFocusOut(event: FocusEvent) {
		if (open && root && !root.contains(event.relatedTarget as Node | null)) {
			open = false;
		}
	}

	$effect(() => {
		const onDocClick = (e: MouseEvent) => {
			if (root && !root.contains(e.target as Node)) open = false;
		};
		document.addEventListener('click', onDocClick);
		return () => document.removeEventListener('click', onDocClick);
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="ls" bind:this={root} onkeydown={onKeydown} onfocusout={onFocusOut}>
	<button
		type="button"
		class="ls-button"
		bind:this={trigger}
		aria-haspopup="menu"
		aria-expanded={open}
		aria-controls="language-switcher-menu"
		onclick={toggle}
	>
		<Languages size={14} strokeWidth={1.75} aria-hidden="true" />
		<span>{current.toUpperCase()}</span>
	</button>

	<div class="ls-menu" id="language-switcher-menu" class:open role="menu" inert={!open}>
		{#each locales as locale (locale)}
			{@const active = locale === current}
			<a
				class="ls-item"
				class:active
				href={localizeHref(page.url.pathname, { locale })}
				role="menuitem"
				data-sveltekit-reload
			>
				<span class="ls-code">{locale.toUpperCase()}</span>
				<span class="ls-name">{labels[locale]?.() ?? locale}</span>
			</a>
		{/each}
	</div>
</div>

<style>
	.ls {
		position: relative;
		display: inline-flex;
	}
	.ls-button {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 32px;
		padding: 4px 10px 4px 9px;
		font-family: inherit;
		font-size: 13px;
		color: hsl(var(--muted-foreground));
		background: transparent;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-full);
		cursor: pointer;
		transition: color 150ms, border-color 150ms, background-color 150ms;
	}
	.ls-button:hover {
		color: hsl(var(--foreground));
		border-color: hsl(var(--c-pepo));
		background: hsl(var(--content-secondary));
	}
	.ls-menu {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		min-width: 160px;
		background: hsl(var(--popover));
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-popover);
		padding: 4px;
		z-index: 60;
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
		transform: translateY(-4px);
		transition:
			opacity 180ms ease-out,
			transform 180ms ease-out,
			visibility 0ms linear 180ms;
	}
	.ls-menu.open {
		opacity: 1;
		visibility: visible;
		pointer-events: auto;
		transform: translateY(0);
		transition:
			opacity 180ms ease-out,
			transform 180ms ease-out,
			visibility 0ms linear 0ms;
	}
	.ls-item {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 8px 10px;
		border-radius: var(--radius-md);
		color: hsl(var(--foreground));
		font-size: 13px;
		cursor: pointer;
		transition: background-color 150ms ease-out;
	}
	.ls-item:hover { background: hsl(var(--accent)); }
	.ls-item.active { color: var(--c-pepo-ring); }
	.ls-code {
		font-family: var(--font-mono);
		font-size: 11px;
		min-width: 22px;
		color: hsl(var(--muted-foreground));
	}
	.ls-item.active .ls-code { color: var(--c-pepo-ring); }
	.ls-name { font-size: 13px; }

	@media (max-width: 768px) {
		.ls-button {
			min-height: 36px;
			padding: 4px 9px 4px 8px;
		}
	}

	@media (max-width: 420px) {
		.ls-button {
			gap: 4px;
			padding: 4px 8px 4px 7px;
			font-size: 12px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ls-button,
		.ls-menu,
		.ls-menu.open,
		.ls-item {
			transition: none;
		}
	}
</style>

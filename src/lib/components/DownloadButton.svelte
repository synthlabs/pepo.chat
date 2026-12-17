<script lang="ts">
	import { onMount } from 'svelte';
	import { ChevronDown } from 'lucide-svelte';
	import {
		PLATFORMS,
		RELEASES_URL,
		detectPlatform,
		type PlatformId,
		type ReleaseState
	} from '$lib/platform';
	import PlatformGlyph from '$lib/glyphs/PlatformGlyph.svelte';
	import GithubGlyph from '$lib/glyphs/GithubGlyph.svelte';
	import { m as msgs } from '$lib/paraglide/messages';

	let { releaseState }: { releaseState: ReleaseState } = $props();

	let platformId: PlatformId = $state('macos');
	let menuOpen = $state(false);
	let wrap: HTMLDivElement | undefined = $state();
	let caretButton: HTMLButtonElement | undefined = $state();

	const current = $derived(PLATFORMS.find((p) => p.id === platformId) ?? PLATFORMS[0]);
	const currentAsset = $derived(
		releaseState.status === 'ready' ? releaseState.assets[current.id] : undefined
	);

	function closeMenu(returnFocus = false) {
		menuOpen = false;
		if (returnFocus) caretButton?.focus();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) {
			event.preventDefault();
			closeMenu(true);
		}
	}

	function onFocusOut(event: FocusEvent) {
		if (menuOpen && wrap && !wrap.contains(event.relatedTarget as Node | null)) {
			menuOpen = false;
		}
	}

	onMount(() => {
		platformId = detectPlatform();

		function onDoc(e: MouseEvent) {
			if (wrap && !wrap.contains(e.target as Node)) menuOpen = false;
		}
		document.addEventListener('mousedown', onDoc);

		return () => {
			document.removeEventListener('mousedown', onDoc);
		};
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="download-wrap" bind:this={wrap} onkeydown={onKeydown} onfocusout={onFocusOut}>
	<div class="btn-split">
		<a class="primary" href={currentAsset?.url ?? RELEASES_URL}>
			<PlatformGlyph icon={current.icon} size={18} />
			<span class="download-label">
				<span>{msgs.dl_download_for()} {current.short}</span>
				<span class="download-file">
					{#if releaseState.status === 'loading'}
						<span class="release-name-skeleton" aria-hidden="true"></span>
					{:else}
						{currentAsset?.name ?? `${msgs.dl_latest_release()} · ${current.ext}`}
					{/if}
				</span>
			</span>
		</a>
		<button
			class="caret"
			type="button"
			bind:this={caretButton}
			aria-label={msgs.dl_other_platforms()}
			aria-haspopup="menu"
			aria-expanded={menuOpen}
			aria-controls="download-platform-menu"
			onclick={() => (menuOpen = !menuOpen)}
		>
			<ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" />
		</button>
	</div>

	{#if menuOpen}
		<div class="menu" id="download-platform-menu" role="menu">
			{#each PLATFORMS as p (p.id)}
				{@const asset = releaseState.status === 'ready' ? releaseState.assets[p.id] : undefined}
				<a class="menu-item" role="menuitem" href={asset?.url ?? RELEASES_URL} onclick={() => closeMenu()}>
					<PlatformGlyph icon={p.icon} size={14} />
					<span>{p.label}</span>
					<span class="k-file">{p.ext}</span>
				</a>
			{/each}
			<div class="menu-divider" role="separator"></div>
			<a class="menu-item" role="menuitem" href={RELEASES_URL} onclick={() => closeMenu()}>
				<GithubGlyph size={14} />
				<span>{msgs.dl_all_releases()}</span>
				<span class="k-file">GitHub</span>
			</a>
		</div>
	{/if}
</div>

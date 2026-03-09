<script lang="ts">
	import { exportTexturePacks, getTexturePacks, importTexturePacks } from '$lib/storage';
	import type { TexturePack as TexturePackRecord } from '../types';
	import TexturePackCard from '../components/texture-pack.svelte';

	type SortOption = 'recent' | 'name' | 'version';

	let packs = $state<TexturePackRecord[]>(getTexturePacks());
	let query = $state('');
	let sortBy = $state<SortOption>('recent');
	let importError = $state('');

	const refresh = () => {
		packs = getTexturePacks();
	};

	const filteredPacks = $derived.by(() => {
		const lowerQuery = query.trim().toLowerCase();
		const result = packs.filter((pack) => {
			if (!lowerQuery) {
				return true;
			}
			return (
				pack.name.toLowerCase().includes(lowerQuery) ||
				pack.version.toLowerCase().includes(lowerQuery)
			);
		});

		result.sort((a, b) => {
			if (sortBy === 'name') {
				return a.name.localeCompare(b.name);
			}
			if (sortBy === 'version') {
				return a.version.localeCompare(b.version);
			}
			return b.lastModified.getTime() - a.lastModified.getTime();
		});

		return result;
	});

	const download = (filename: string, text: string) => {
		const blob = new Blob([text], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		link.click();
		URL.revokeObjectURL(url);
	};

	const onExport = () => {
		download('texture-packs.json', exportTexturePacks());
	};

	const onImport = async (event: Event) => {
		importError = '';
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) {
			return;
		}

		try {
			const text = await file.text();
			const parsed = JSON.parse(text) as TexturePackRecord[];
			importTexturePacks(parsed);
			refresh();
		} catch {
			importError = 'Unable to import texture packs. Check your JSON file format.';
		}
		input.value = '';
	};
</script>

<div class="flex flex-col gap-4">
	<h1 class="text-2xl font-semibold">Dashboard</h1>
	<div class="flex flex-wrap items-end gap-3">
		<div class="flex flex-col">
			<label class="text-sm font-semibold" for="search">Search</label>
			<input id="search" class="w-60 border-2" bind:value={query} placeholder="name or version" />
		</div>
		<div class="flex flex-col">
			<label class="text-sm font-semibold" for="sort">Sort by</label>
			<select id="sort" class="w-40 border-2" bind:value={sortBy}>
				<option value="recent">Recently modified</option>
				<option value="name">Name</option>
				<option value="version">Version</option>
			</select>
		</div>
		<button class="btn" onclick={onExport}>Export packs</button>
		<label class="btn" for="import-packs">Import packs</label>
		<input
			id="import-packs"
			type="file"
			accept="application/json"
			class="hidden"
			onchange={onImport}
		/>
		<a href="/create" class="btn w-44">New texture pack</a>
	</div>
	{#if importError}
		<p class="font-semibold text-red-600">{importError}</p>
	{/if}

	<div class="flex flex-wrap gap-4">
		{#each filteredPacks as tp}
			<TexturePackCard {tp} onDuplicated={refresh} />
		{/each}
		{#if filteredPacks.length === 0}
			You do not have any texture packs matching your filters.
		{/if}
	</div>
</div>

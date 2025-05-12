<script lang="ts">
	import type { TexturePack, TexturePackBlockData } from '../../types';

	const {
		tp,
		blockData
	}: { tp: TexturePack; blockData: TexturePackBlockData } = $props();

	import { onMount } from 'svelte';
	import { initWasmModule } from '$lib/init-wasm';

	onMount(async () => {
		await initWasmModule('pixel_editor');
	});
</script>

<canvas id="workspace" class="w-full h-full bg-green-100"></canvas>

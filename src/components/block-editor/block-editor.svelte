<script lang="ts">
	import SimpleCubeEditor from './cube/simple-cube-editor.svelte';
	import type { TexturePack, TexturePackBlockData } from '../../types';

	const {
		tp,
		blockData
	}: { tp: TexturePack; blockName: string; blockData: TexturePackBlockData } = $props();

	console.log(tp);
</script>

<div>
	<div class="flex flex-col border ">
		<div class="bg-slate-100">
			<p class="text-2xl font-semibold mx-4 my-1">Block Editor: {blockData.prettyName}</p>
		</div>
		{#if blockData.type === "simpleCube"}
			<SimpleCubeEditor  tp={tp} blockData={blockData} />
		{/if}
	</div>
</div>

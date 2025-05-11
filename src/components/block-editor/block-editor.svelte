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
	<div class="flex flex-col border h-[calc(100vh-6rem)]">
		<div class="bg-slate-100">
			<p class="text-2xl font-semibold mx-4 my-1">Block Editor: {blockData.prettyName}</p>
		</div>
		<div class="flex bg-red-100 w-full flex-1 justify-evenly items-center overflow-auto ">
    <div class="w-full h-full aspect-video">
			{#if blockData.type === "simpleCube"}
				<SimpleCubeEditor  tp={tp} blockData={blockData} />
			{/if}
		</div>
		</div>
	</div>
</div>

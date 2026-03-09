<script lang="ts">
	import SimpleCubeEditor from './cube/simple-cube-editor.svelte';
	import type { TexturePack, TexturePackBlockData } from '../../types';

	const {
		tp,
		blockName,
		blockData
	}: { tp: TexturePack; blockName: string; blockData: TexturePackBlockData } = $props();
</script>

<div>
	<div class="flex h-[calc(100vh-6rem)] flex-col border">
		<div class="bg-slate-100">
			<p class="mx-4 my-1 text-2xl font-semibold">Block Editor: {blockData.prettyName}</p>
		</div>
		<div class="flex w-full flex-1 items-center justify-evenly overflow-auto bg-red-100">
			<div class="aspect-video h-full w-full">
				{#if blockData.type === 'simpleCube'}
					<SimpleCubeEditor {tp} blockId={blockName} {blockData} />
				{/if}
			</div>
		</div>
	</div>
</div>

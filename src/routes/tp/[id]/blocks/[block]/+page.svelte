<script lang="ts">
	import BlockEditor from '../../../../../components/block-editor/block-editor.svelte';

	const { data } = $props();
	const { log } = console;

	log(data);

	const blockInfo = data.texturePackData.blocks[data.block];
</script>

<div class="flex flex-col">
	<!-- <p class="text-2xl font-medium">Block Editor: {blockInfo.prettyName}</p> -->
	<BlockEditor tp={data.currentTexturePack} blockName={data.block} blockData={blockInfo} />
</div>

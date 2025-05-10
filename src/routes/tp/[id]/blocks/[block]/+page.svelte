<script lang="ts">
	import BlockEditor from '../../../../../components/block-editor/block-editor.svelte';
	const { data } = $props();

	const blockInfo = data.texturePackData.blocks[data.block];
</script>

<div class="flex flex-col">
	<BlockEditor tp={data.currentTexturePack} blockName={data.block} blockData={blockInfo} />
</div>

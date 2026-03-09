<script lang="ts">
	import BlockEditor from '../../../../../components/block-editor/block-editor.svelte';
	const { data } = $props();

	const blockInfo = data.texturePackData.blocks[data.block];
</script>

<div class="flex flex-col gap-3">
	<BlockEditor tp={data.currentTexturePack} blockName={data.block} blockData={blockInfo} />
	<div class="rounded border bg-slate-100 p-3">
		<p class="font-semibold">Version adapter preview</p>
		<p class="text-sm text-slate-700">File: {data.adaptedModel.filename}</p>
		<pre class="mt-2 overflow-auto bg-white p-2 text-xs">{JSON.stringify(
				data.adaptedModel.payload,
				null,
				2
			)}</pre>
	</div>
</div>

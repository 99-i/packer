<script lang="ts">
	import type { TexturePack, TexturePackBlockData } from '../../types';

	const {
		tp,
		blockData
	}: { tp: TexturePack; blockData: TexturePackBlockData } = $props();

	console.log(tp);
</script>

<div class="grow">
<canvas class="bg-slate-100"></canvas>
</div>

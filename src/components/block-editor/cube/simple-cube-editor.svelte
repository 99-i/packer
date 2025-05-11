<script lang="ts">
	import type { TexturePack, TexturePackBlockData } from '../../types';

	const {
		tp,
		blockData
	}: { tp: TexturePack; blockData: TexturePackBlockData } = $props();

	console.log(tp);
</script>

<canvas id="workspace" class="w-full h-full bg-green-100"></canvas>

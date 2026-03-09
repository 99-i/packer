<script lang="ts">
	import { goto } from '$app/navigation';
	import { duplicateTexturePack } from '$lib/storage';
	import type { TexturePack } from '../types';
	import { v4 } from 'uuid';

	let props = $props();

	const tp: TexturePack = props.tp;
	const onDuplicated: (() => void) | undefined = props.onDuplicated;

	const open = () => goto(`/tp/${tp.id}`);

	const duplicate = () => {
		duplicateTexturePack(tp, v4());
		onDuplicated?.();
	};
</script>

<div
	class="flex flex-col bg-slate-200 p-2 text-left transition-all duration-300 hover:bg-slate-300"
>
	<div class="flex items-start justify-between gap-3">
		<div class="p-1 text-xl font-semibold">{tp.name}</div>
		<div class="flex gap-2">
			<button class="btn" onclick={open}>Open</button>
			<button class="btn" onclick={duplicate}>Duplicate</button>
		</div>
	</div>
	<div class="p-1">
		<p class="font-bold">Version: {tp.version}</p>
		<p class="font-bold">Last Modified: {tp.lastModified.toLocaleString()}</p>
	</div>
</div>

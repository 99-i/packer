<script lang="ts">
	import { getBlockFaces, saveBlockFaces, type BlockFaces } from '$lib/storage';
	import type { CubeFace, TexturePack, TexturePackBlockData } from '../../../types';
	import { onMount } from 'svelte';

	const {
		tp,
		blockId,
		blockData
	}: { tp: TexturePack; blockId: string; blockData: TexturePackBlockData } = $props();

	const GRID_SIZE = 16;
	const PIXEL_SIZE = 24;
	const CANVAS_SIZE = GRID_SIZE * PIXEL_SIZE;

	type Tool = 'pencil' | 'eraser' | 'fill' | 'eyedropper';

	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D;
	let currentColor = $state('#ff0000');
	let activeTool = $state<Tool>('pencil');
	let activeFace = $state<CubeFace>('north');
	let mouseDown = false;
	let saveStatus = $state<'idle' | 'saved'>('idle');

	let faces = $state<BlockFaces>(getBlockFaces(tp.id, blockId));
	let undoStack: BlockFaces[] = [];
	let redoStack: BlockFaces[] = [];

	const faceOrder: CubeFace[] = ['north', 'south', 'east', 'west', 'up', 'down'];

	const cloneFaces = (value: BlockFaces): BlockFaces => structuredClone(value);

	const getIndex = (x: number, y: number): number => y * GRID_SIZE + x;

	const captureState = (): void => {
		undoStack.push(cloneFaces(faces));
		if (undoStack.length > 100) undoStack.shift();
		redoStack = [];
		saveStatus = 'idle';
	};

	const drawCanvas = (): void => {
		if (!ctx) return;
		ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
		ctx.imageSmoothingEnabled = false;

		const currentFace = faces[activeFace];
		for (let y = 0; y < GRID_SIZE; y++) {
			for (let x = 0; x < GRID_SIZE; x++) {
				ctx.fillStyle = currentFace[getIndex(x, y)];
				ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
			}
		}

		ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
		for (let i = 0; i <= GRID_SIZE; i++) {
			const off = i * PIXEL_SIZE;
			ctx.beginPath();
			ctx.moveTo(off, 0);
			ctx.lineTo(off, CANVAS_SIZE);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(0, off);
			ctx.lineTo(CANVAS_SIZE, off);
			ctx.stroke();
		}
	};

	const coords = (event: MouseEvent): [number, number] | null => {
		const rect = canvas.getBoundingClientRect();
		const x = Math.floor(((event.clientX - rect.left) / rect.width) * GRID_SIZE);
		const y = Math.floor(((event.clientY - rect.top) / rect.height) * GRID_SIZE);
		if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) return null;
		return [x, y];
	};

	const floodFill = (sx: number, sy: number, replacement: string) => {
		const face = [...faces[activeFace]];
		const target = face[getIndex(sx, sy)];
		if (target === replacement) return;
		const queue: Array<[number, number]> = [[sx, sy]];
		while (queue.length) {
			const [x, y] = queue.pop()!;
			if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) continue;
			const idx = getIndex(x, y);
			if (face[idx] !== target) continue;
			face[idx] = replacement;
			queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
		}
		faces = { ...faces, [activeFace]: face };
	};

	const paint = (event: MouseEvent, capture: boolean) => {
		const xy = coords(event);
		if (!xy) return;
		const [x, y] = xy;
		if (capture && activeTool !== 'eyedropper') captureState();

		const face = [...faces[activeFace]];
		const idx = getIndex(x, y);
		if (activeTool === 'eyedropper') {
			currentColor = face[idx];
			activeTool = 'pencil';
		} else if (activeTool === 'fill') {
			floodFill(x, y, currentColor);
		} else {
			face[idx] = activeTool === 'eraser' ? '#ffffff' : currentColor;
			faces = { ...faces, [activeFace]: face };
		}
		drawCanvas();
	};

	const save = () => {
		saveBlockFaces(tp.id, blockId, faces);
		saveStatus = 'saved';
	};

	const undo = () => {
		const prev = undoStack.pop();
		if (!prev) return;
		redoStack.push(cloneFaces(faces));
		faces = prev;
		drawCanvas();
	};

	const redo = () => {
		const next = redoStack.pop();
		if (!next) return;
		undoStack.push(cloneFaces(faces));
		faces = next;
		drawCanvas();
	};

	onMount(() => {
		ctx = canvas.getContext('2d')!;
		drawCanvas();
		window.addEventListener('mouseup', () => (mouseDown = false));
	});

	$effect(() => {
		drawCanvas();
	});
</script>

<div class="flex h-full w-full flex-col gap-3 bg-slate-100 p-3">
	<div class="flex flex-wrap items-center gap-2">
		<div class="font-semibold">{tp.name} · {blockData.prettyName}</div>
		{#each faceOrder as face}
			<button class="btn" onclick={() => (activeFace = face)}>{face}</button>
		{/each}
	</div>
	<div class="flex flex-wrap items-center gap-2">
		<input type="color" bind:value={currentColor} class="h-10 w-10 border p-0" />
		<button class="btn" onclick={() => (activeTool = 'pencil')}>Pencil</button>
		<button class="btn" onclick={() => (activeTool = 'eraser')}>Eraser</button>
		<button class="btn" onclick={() => (activeTool = 'fill')}>Fill</button>
		<button class="btn" onclick={() => (activeTool = 'eyedropper')}>Eyedropper</button>
		<button class="btn" onclick={undo}>Undo</button>
		<button class="btn" onclick={redo}>Redo</button>
		<button class="btn-green" onclick={save}>Save</button>
		{#if saveStatus === 'saved'}
			<span class="text-sm font-semibold text-green-700">Saved</span>
		{/if}
	</div>
	<p class="text-sm text-slate-700">Face: {activeFace} · Tool: {activeTool}</p>
	<div class="flex-1 overflow-auto">
		<canvas
			bind:this={canvas}
			width={CANVAS_SIZE}
			height={CANVAS_SIZE}
			class="border bg-white"
			style="image-rendering: pixelated; touch-action: none;"
			onmousedown={(e) => {
				mouseDown = true;
				paint(e, true);
			}}
			onmousemove={(e) => {
				if (!mouseDown || activeTool === 'fill' || activeTool === 'eyedropper') return;
				paint(e, false);
			}}
		></canvas>
	</div>
</div>

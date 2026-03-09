<script lang="ts">
	import type { TexturePack, TexturePackBlockData } from '../../../types';
	import { onMount } from 'svelte';

	const { tp, blockData }: { tp: TexturePack; blockData: TexturePackBlockData } = $props();

	const GRID_SIZE = 16;
	const PIXEL_SIZE = 24;
	const CANVAS_SIZE = GRID_SIZE * PIXEL_SIZE;

	type Pixel = [number, number, number, number];
	type Tool = 'pencil' | 'eraser' | 'fill' | 'eyedropper';

	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D;
	let currentColor = $state('#ff0000');
	let activeTool = $state<Tool>('pencil');
	let mouseDown = false;

	let undoStack: Uint8ClampedArray[] = [];
	let redoStack: Uint8ClampedArray[] = [];

	const blankPixels = (): Uint8ClampedArray => {
		const pixels = new Uint8ClampedArray(GRID_SIZE * GRID_SIZE * 4);
		for (let i = 0; i < pixels.length; i += 4) {
			pixels[i + 3] = 255;
		}
		return pixels;
	};

	let pixelData = $state(blankPixels());

	const hexToRgba = (hex: string): Pixel => {
		const value = hex.replace('#', '');
		const parsed = Number.parseInt(value, 16);
		return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255, 255];
	};

	const getPixelOffset = (x: number, y: number): number => (y * GRID_SIZE + x) * 4;

	const getPixel = (x: number, y: number): Pixel => {
		const offset = getPixelOffset(x, y);
		return [pixelData[offset], pixelData[offset + 1], pixelData[offset + 2], pixelData[offset + 3]];
	};

	const colorsMatch = (a: Pixel, b: Pixel): boolean =>
		a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];

	const setPixel = (x: number, y: number, color: Pixel): void => {
		const offset = getPixelOffset(x, y);
		pixelData[offset] = color[0];
		pixelData[offset + 1] = color[1];
		pixelData[offset + 2] = color[2];
		pixelData[offset + 3] = color[3];
	};

	const captureState = (): void => {
		undoStack.push(pixelData.slice());
		if (undoStack.length > 100) {
			undoStack.shift();
		}
		redoStack = [];
	};

	const drawCanvas = (): void => {
		if (!ctx) {
			return;
		}

		ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
		ctx.imageSmoothingEnabled = false;

		for (let y = 0; y < GRID_SIZE; y++) {
			for (let x = 0; x < GRID_SIZE; x++) {
				const [r, g, b, a] = getPixel(x, y);
				ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a / 255})`;
				ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
			}
		}

		ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
		ctx.lineWidth = 1;
		for (let i = 0; i <= GRID_SIZE; i++) {
			const offset = i * PIXEL_SIZE;
			ctx.beginPath();
			ctx.moveTo(offset, 0);
			ctx.lineTo(offset, CANVAS_SIZE);
			ctx.stroke();

			ctx.beginPath();
			ctx.moveTo(0, offset);
			ctx.lineTo(CANVAS_SIZE, offset);
			ctx.stroke();
		}
	};

	const floodFill = (startX: number, startY: number, replacement: Pixel): void => {
		const target = getPixel(startX, startY);
		if (colorsMatch(target, replacement)) {
			return;
		}

		const queue: Array<[number, number]> = [[startX, startY]];
		while (queue.length > 0) {
			const [x, y] = queue.pop()!;
			if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) {
				continue;
			}
			if (!colorsMatch(getPixel(x, y), target)) {
				continue;
			}

			setPixel(x, y, replacement);
			queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
		}
	};

	const canvasCoordinates = (event: MouseEvent): [number, number] | null => {
		const rect = canvas.getBoundingClientRect();
		const x = Math.floor(((event.clientX - rect.left) / rect.width) * GRID_SIZE);
		const y = Math.floor(((event.clientY - rect.top) / rect.height) * GRID_SIZE);
		if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) {
			return null;
		}
		return [x, y];
	};

	const paint = (event: MouseEvent, shouldCapture: boolean): void => {
		const coords = canvasCoordinates(event);
		if (!coords) {
			return;
		}
		const [x, y] = coords;

		if (shouldCapture && activeTool !== 'eyedropper') {
			captureState();
		}

		if (activeTool === 'eyedropper') {
			const [r, g, b] = getPixel(x, y);
			currentColor = `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
			activeTool = 'pencil';
		} else if (activeTool === 'fill') {
			floodFill(x, y, hexToRgba(currentColor));
		} else {
			setPixel(x, y, activeTool === 'eraser' ? [255, 255, 255, 255] : hexToRgba(currentColor));
		}

		drawCanvas();
	};

	const onPointerDown = (event: MouseEvent): void => {
		mouseDown = true;
		paint(event, true);
	};

	const onPointerMove = (event: MouseEvent): void => {
		if (!mouseDown || activeTool === 'fill' || activeTool === 'eyedropper') {
			return;
		}
		paint(event, false);
	};

	const onPointerUp = (): void => {
		mouseDown = false;
	};

	const undo = (): void => {
		const prev = undoStack.pop();
		if (!prev) {
			return;
		}
		redoStack.push(pixelData.slice());
		pixelData = prev;
		drawCanvas();
	};

	const redo = (): void => {
		const next = redoStack.pop();
		if (!next) {
			return;
		}
		undoStack.push(pixelData.slice());
		pixelData = next;
		drawCanvas();
	};

	const clearCanvas = (): void => {
		captureState();
		pixelData = blankPixels();
		drawCanvas();
	};

	onMount(() => {
		ctx = canvas.getContext('2d')!;
		drawCanvas();
		window.addEventListener('mouseup', onPointerUp);

		return () => {
			window.removeEventListener('mouseup', onPointerUp);
		};
	});
</script>

<div class="flex h-full w-full flex-col gap-3 bg-slate-100 p-3">
	<div class="flex flex-wrap items-center gap-2">
		<div class="font-semibold">{tp.name} · {blockData.prettyName}</div>
		<input type="color" bind:value={currentColor} class="h-10 w-10 border p-0" />
		<button class="btn" onclick={() => (activeTool = 'pencil')}>Pencil</button>
		<button class="btn" onclick={() => (activeTool = 'eraser')}>Eraser</button>
		<button class="btn" onclick={() => (activeTool = 'fill')}>Fill</button>
		<button class="btn" onclick={() => (activeTool = 'eyedropper')}>Eyedropper</button>
		<button class="btn" onclick={undo}>Undo</button>
		<button class="btn" onclick={redo}>Redo</button>
		<button class="btn-red" onclick={clearCanvas}>Clear</button>
	</div>
	<p class="text-sm text-slate-700">Active tool: {activeTool}</p>
	<div class="flex-1 overflow-auto">
		<canvas
			bind:this={canvas}
			width={CANVAS_SIZE}
			height={CANVAS_SIZE}
			class="border bg-white"
			style="image-rendering: pixelated; touch-action: none;"
			onmousedown={onPointerDown}
			onmousemove={onPointerMove}
		></canvas>
	</div>
</div>

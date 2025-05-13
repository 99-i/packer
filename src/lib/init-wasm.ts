declare global {
	interface Window {
		Module: unknown;
	}
}

const modulePromises: Record<string, Promise<any>> = {};

/**
 * Load an arbitrary Emscripten module by path.
 * Assumes files are named `<moduleName>.js` and `<moduleName>.wasm` under the folder.
 *
 * @param modulePath Folder path, e.g. `/wasm/pixel-editor`
 * @returns Promise resolving to the Emscripten Module object
 */
export function loadWasmModule(modulePath: string): Promise<unknown> {
	// Derive moduleName and URLs
	const parts = modulePath.split('/').filter(Boolean);
	const moduleName = parts[parts.length - 1];
	const jsUrl = `/wasm/${modulePath}/mod.js`;
	const wasmUrl = `/wasm/${modulePath}/mod.wasm`;

	if (modulePromises[moduleName]) {
		return modulePromises[moduleName];
	}

	modulePromises[moduleName] = (async () => {
		window.Module = window.Module || {};
		window.Module.locateFile = (path: string) => {
			return path.endsWith('.wasm') ? wasmUrl : path;
		};

		const resp = await fetch(jsUrl);
		if (!resp.ok) {
			throw new Error(`Failed to load WASM glue for ${moduleName}: ${resp.status}`);
		}
		const jsText = await resp.text();

		const dataAttr = `data-wasm-module="${moduleName}"`;
		if (!document.querySelector(`script[${dataAttr}]`)) {
			const blob = new Blob([jsText], { type: 'application/javascript' });
			const blobUrl = URL.createObjectURL(blob);
			await new Promise<void>((resolve, reject) => {
				const script = document.createElement('script');
				script.setAttribute('data-wasm-module', moduleName);
				script.src = blobUrl;
				script.onload = () => resolve();
				script.onerror = () => reject(new Error(`Failed to load WASM script for ${moduleName}`));
				document.body.appendChild(script);
			});
		}

		await new Promise<void>((resolve) => {
			window.Module.onRuntimeInitialized = () => resolve();
		});

		return window.Module;
	})();

	return modulePromises[moduleName];
}

export async function initWasmModule(modulePath: string): Promise<void> {
	const Module = await loadWasmModule(modulePath);
	if (typeof Module.ccall === 'function') {
		Module.ccall('init', null, [], []);
	}
}

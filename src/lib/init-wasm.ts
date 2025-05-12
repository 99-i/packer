// src/lib/initWasm.ts

// Function to dynamically load any Emscripten-generated WASM module
// under a folder structure like `/wasm/<moduleName>/<moduleName>.js` and `.wasm`

declare global {
  interface Window {
    Module: any;
  }
}

// Keep track of module-loading promises to avoid double-init
const modulePromises: Record<string, Promise<any>> = {};

/**
 * Load an arbitrary Emscripten module by path.
 * Assumes files are named `<moduleName>.js` and `<moduleName>.wasm` under the folder.
 *
 * @param modulePath Folder path, e.g. `/wasm/pixel-editor`
 * @returns Promise resolving to the Emscripten Module object
 */
export function loadWasmModule(modulePath: string): Promise<any> {
  // Derive moduleName and URLs
  const parts = modulePath.split('/').filter(Boolean);
  const moduleName = parts[parts.length - 1];
  const jsUrl = `/wasm/${modulePath}/${moduleName}.js`;
  const wasmUrl = `/wasm/${modulePath}/${moduleName}.wasm`;

  if (modulePromises[moduleName]) {
    return modulePromises[moduleName];
  }

  modulePromises[moduleName] = (async () => {
    // 1) Configure locateFile so the glue script finds its .wasm
    window.Module = window.Module || {};
    window.Module.locateFile = (path: string) => {
      return path.endsWith('.wasm') ? wasmUrl : path;
    };

    // 2) Fetch the JS glue
    const resp = await fetch(jsUrl);
    if (!resp.ok) {
      throw new Error(`Failed to load WASM glue for ${moduleName}: ${resp.status}`);
    }
    const jsText = await resp.text();

    // 3) Inject as a <script> if not already present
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

    // 4) Wait for the runtime to initialize
    await new Promise<void>((resolve) => {
      window.Module.onRuntimeInitialized = () => resolve();
    });

    // 5) Return the Module object
    return window.Module;
  })();

  return modulePromises[moduleName];
}

/**
 * Convenience: load and immediately call the module's exported init function
 */
export async function initWasmModule(modulePath: string): Promise<void> {
  const Module = await loadWasmModule(modulePath);
  if (typeof Module.ccall === 'function') {
    Module.ccall('init', null, [], []);
  }
}

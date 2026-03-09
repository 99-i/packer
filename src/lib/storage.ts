import { browser } from '$app/environment';
import type { JavaVersion, TexturePack } from '../types';

const STORAGE_KEY = 'texturePacks';
const BLOCK_STORAGE_KEY = 'texturePackBlocks';

export type FaceGrid = string[];
export type BlockFaces = Record<'up' | 'down' | 'north' | 'south' | 'east' | 'west', FaceGrid>;

const persistTexturePacks = (packs: TexturePack[]): void => {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(packs));
};

const blockStorage = (): Record<string, BlockFaces> => {
	if (!browser) return {};
	return JSON.parse(localStorage.getItem(BLOCK_STORAGE_KEY) || '{}');
};

const writeBlockStorage = (data: Record<string, BlockFaces>): void => {
	localStorage.setItem(BLOCK_STORAGE_KEY, JSON.stringify(data));
};

export const getTexturePacks = (): TexturePack[] => {
	if (!browser) return [];

	const texturePacks: TexturePack[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

	for (const pack of texturePacks) {
		pack.lastModified = new Date(pack.lastModified);
	}

	return texturePacks;
};

export const createTexturePack = (id: string, name: string, version: JavaVersion) => {
	const packs = getTexturePacks();
	packs.push({
		id,
		name,
		version,
		lastModified: new Date()
	});
	persistTexturePacks(packs);
};

export const duplicateTexturePack = (source: TexturePack, id: string): TexturePack => {
	const duplicate: TexturePack = {
		...source,
		id,
		name: `${source.name} (copy)`,
		lastModified: new Date()
	};

	const packs = getTexturePacks();
	packs.push(duplicate);
	persistTexturePacks(packs);
	return duplicate;
};

export const importTexturePacks = (packsToImport: TexturePack[]) => {
	const existing = getTexturePacks();
	const byId = new Map(existing.map((pack) => [pack.id, pack]));

	for (const pack of packsToImport) {
		byId.set(pack.id, {
			...pack,
			lastModified: new Date(pack.lastModified)
		});
	}

	persistTexturePacks(Array.from(byId.values()));
};

export const exportTexturePacks = (): string => JSON.stringify(getTexturePacks(), null, 2);

export const deleteTexturePack = (id: string) => {
	const packs = getTexturePacks().filter((pack) => pack.id !== id);
	persistTexturePacks(packs);
};

const blockKey = (tpId: string, blockId: string): string => `${tpId}:${blockId}`;

const createEmptyFace = (): FaceGrid => new Array(16 * 16).fill('#ffffff');

export const createEmptyBlockFaces = (): BlockFaces => ({
	up: createEmptyFace(),
	down: createEmptyFace(),
	north: createEmptyFace(),
	south: createEmptyFace(),
	east: createEmptyFace(),
	west: createEmptyFace()
});

export const saveBlockFaces = (tpId: string, blockId: string, faces: BlockFaces): void => {
	if (!browser) return;
	const all = blockStorage();
	all[blockKey(tpId, blockId)] = faces;
	writeBlockStorage(all);
};

export const getBlockFaces = (tpId: string, blockId: string): BlockFaces => {
	if (!browser) return createEmptyBlockFaces();
	const all = blockStorage();
	return all[blockKey(tpId, blockId)] || createEmptyBlockFaces();
};

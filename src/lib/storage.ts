import { browser } from '$app/environment';
import type { JavaVersion, TexturePack } from '../types';

const STORAGE_KEY = 'texturePacks';

const persistTexturePacks = (packs: TexturePack[]): void => {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(packs));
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

import { error } from "@sveltejs/kit";
import type { TexturePack, TexturePackDatas } from "../types";
import { getTexturePacks } from "./storage";

export const getTexturePackById = (id: string) => {
	const texturePacks = getTexturePacks();

	let texturePack: TexturePack | undefined;


	for (let i = 0; i < texturePacks.length; i++) {
		if (texturePacks[i].id === id) {
			texturePack = texturePacks[i];
		}
	}

	if (!texturePack) {
		error(404, 'Cannot find texture pack');
	}

	return texturePack;
}

export const getTexturePackData = async (ftch: typeof fetch) => {
	const texturePackFetch = await ftch('/data/texture-packs.json');

	return ((await texturePackFetch.json()) as TexturePackDatas)
}

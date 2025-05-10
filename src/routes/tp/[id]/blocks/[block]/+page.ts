import type { PageLoad } from './$types';
import { getTexturePackById, getTexturePackData } from '$lib/api';

export const load: PageLoad = async ({ fetch, params }) => {
	const id = params.id;

	const texturePack = getTexturePackById(id);

	const texturePackData = (await getTexturePackData(fetch))[texturePack.version];

	return {
		texturePackData,
		block: params.block,
		currentTexturePack: texturePack,
		title: texturePackData.blocks[params.block].prettyName
	};
};

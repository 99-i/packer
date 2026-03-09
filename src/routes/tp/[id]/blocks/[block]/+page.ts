import { adaptInternalBlockToVersion } from '$lib/block-format';
import { getTexturePackById, getTexturePackData } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, params }) => {
	const id = params.id;
	const texturePack = getTexturePackById(id);
	const texturePackData = (await getTexturePackData(fetch))[texturePack.version];
	const block = texturePackData.blocks[params.block];

	return {
		texturePackData,
		block: params.block,
		currentTexturePack: texturePack,
		title: block.prettyName,
		adaptedModel: adaptInternalBlockToVersion(block, texturePack.version)
	};
};

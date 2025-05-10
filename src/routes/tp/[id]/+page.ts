import type { PageLoad } from './$types';
import { getTexturePackById } from '$lib/api';

export const load: PageLoad = ({ params }) => {
	const id = params.id;

	const texturePack = getTexturePackById(id);

	return {
		currentTexturePack: texturePack,
		title: `Edit ${texturePack.name}`
	}
};

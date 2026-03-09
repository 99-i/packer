import type { CubeFace, InternalBlockDefinition, JavaVersion } from '../types';

export type VersionedModelFile = {
	filename: string;
	payload: Record<string, unknown>;
};

const toTextureReference = (texturePath: string): string =>
	texturePath.startsWith('#') ? texturePath : `#${texturePath.split('/').pop()}`;

const textureKeyOrder: CubeFace[] = ['down', 'up', 'north', 'south', 'west', 'east'];

export const adaptInternalBlockToVersion = (
	block: InternalBlockDefinition,
	version: JavaVersion
): VersionedModelFile => {
	if (block.type !== 'simpleCube') {
		throw new Error(`Unsupported block type: ${(block as { type?: string }).type}`);
	}

	const textureEntries = Object.entries(block.textures).map(([face, texture]) => [
		face,
		texture.replace(/^#/, '')
	]);

	if (version === '1.16.5') {
		return {
			filename: `assets/models/block/${block.id}.json`,
			payload: {
				parent: 'minecraft:block/cube',
				textures: Object.fromEntries(textureEntries)
			}
		};
	}

	const unique = new Set(Object.values(block.textures));
	if (unique.size === 1) {
		return {
			filename: `assets/models/block/${block.id}.json`,
			payload: {
				parent: 'block/cube_all',
				textures: {
					all: Array.from(unique)[0].replace(/^#/, '')
				}
			}
		};
	}

	const faces: Record<string, { texture: string }> = {};
	for (const face of textureKeyOrder) {
		faces[face] = { texture: toTextureReference(block.textures[face]) };
	}

	return {
		filename: `assets/models/block/${block.id}.json`,
		payload: {
			parent: 'block/cube',
			textures: {
				down: block.textures.down.replace(/^#/, ''),
				up: block.textures.up.replace(/^#/, ''),
				north: block.textures.north.replace(/^#/, ''),
				south: block.textures.south.replace(/^#/, ''),
				west: block.textures.west.replace(/^#/, ''),
				east: block.textures.east.replace(/^#/, '')
			},
			elements: [
				{
					from: [0, 0, 0],
					to: [16, 16, 16],
					faces
				}
			]
		}
	};
};

export enum JavaVersion {
	_1_7_10 = '1.7.10',
	_1_8_9 = '1.8.9',
	_1_16_5 = '1.16.5'
}

export interface TexturePack {
	id: string;
	name: string;
	version: JavaVersion;
	lastModified: Date;
}

export type CubeFace = 'up' | 'down' | 'north' | 'south' | 'east' | 'west';

export interface InternalSimpleCubeBlock {
	type: 'simpleCube';
	id: string;
	prettyName: string;
	textures: Record<CubeFace, string>;
	modelHints: {
		parent?: string;
		sourceModelFile?: string;
	};
}

export type InternalBlockDefinition = InternalSimpleCubeBlock;

export type TexturePackBlockData = InternalBlockDefinition;

export interface TexturePackData {
	blocks: Record<string, TexturePackBlockData>;
}

export type TexturePackDatas = Record<JavaVersion, TexturePackData>;

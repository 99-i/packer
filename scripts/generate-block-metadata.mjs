import fs from 'node:fs';
import path from 'node:path';

const modelsDir = path.resolve('assets/models/block');
const outPath = path.resolve('static/data/texture-packs.json');

const SIMPLE_PARENTS = new Set([
	'block/cube_all',
	'block/cube',
	'block/cube_column',
	'block/cube_bottom_top'
]);

const pretty = (id) =>
	id
		.split('_')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');

const faceMapForParent = (parent, textures = {}) => {
	if (parent === 'block/cube_all') {
		const all = textures.all || 'blocks/missingno';
		return { up: all, down: all, north: all, south: all, east: all, west: all };
	}
	if (parent === 'block/cube_column') {
		const side = textures.side || textures.all || 'blocks/missingno';
		const end = textures.end || textures.top || side;
		return { up: end, down: end, north: side, south: side, east: side, west: side };
	}
	if (parent === 'block/cube_bottom_top') {
		const side = textures.side || 'blocks/missingno';
		return {
			up: textures.top || side,
			down: textures.bottom || side,
			north: side,
			south: side,
			east: side,
			west: side
		};
	}
	return {
		up: textures.up || textures.top || textures.all || 'blocks/missingno',
		down: textures.down || textures.bottom || textures.all || 'blocks/missingno',
		north: textures.north || textures.side || textures.all || 'blocks/missingno',
		south: textures.south || textures.side || textures.all || 'blocks/missingno',
		east: textures.east || textures.side || textures.all || 'blocks/missingno',
		west: textures.west || textures.side || textures.all || 'blocks/missingno'
	};
};

const blocks = {};
for (const file of fs.readdirSync(modelsDir)) {
	if (!file.endsWith('.json')) continue;
	const id = file.replace('.json', '');
	const full = path.join(modelsDir, file);
	let model;
	try {
		model = JSON.parse(fs.readFileSync(full, 'utf8'));
	} catch {
		continue;
	}
	if (!SIMPLE_PARENTS.has(model.parent)) continue;

	blocks[id] = {
		type: 'simpleCube',
		id,
		prettyName: pretty(id),
		textures: faceMapForParent(model.parent, model.textures),
		modelHints: {
			parent: model.parent,
			sourceModelFile: `assets/models/block/${file}`
		}
	};
}

const sortedBlocks = Object.fromEntries(
	Object.entries(blocks).sort(([a], [b]) => a.localeCompare(b))
);
const payload = {
	'1.7.10': { blocks: sortedBlocks },
	'1.8.9': { blocks: sortedBlocks },
	'1.16.5': { blocks: sortedBlocks }
};

fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n');
console.log(`Generated ${Object.keys(sortedBlocks).length} block definitions at ${outPath}`);

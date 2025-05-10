import { browser } from "$app/environment"
import type { JavaVersion, TexturePack } from "../types"

export const getTexturePacks = (): TexturePack[] => {
	if (!browser) return []

	const texturePacks: TexturePack[] = JSON.parse(localStorage.getItem('texturePacks') || '[]')

	for (let i = 0; i < texturePacks.length; i++) {
		texturePacks[i].lastModified = new Date(texturePacks[i].lastModified)
	}

	return texturePacks
}

export const createTexturePack = (id: string, name: string, version: JavaVersion) => {
	const packs = getTexturePacks()

	packs.push({
		id, name, version, lastModified: new Date()
	})

	localStorage.setItem('texturePacks', JSON.stringify(packs))
}

export const deleteTexturePack = (id: string) => {
	const packs = getTexturePacks().filter(p => p.id !== id)

	localStorage.setItem('texturePacks', JSON.stringify(packs))
}

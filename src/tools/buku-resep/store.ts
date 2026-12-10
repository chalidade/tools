import { localStore, newId } from '@/lib/local-store'

export interface Recipe {
  id: string
  createdAt: number
  title: string
  servings: number
  /** One ingredient per line, as typed or pasted. */
  ingredients: string
  /** One step per line. */
  steps: string
  note: string
  photo?: Blob
}

const store = localStore<Recipe>('tools-buku-resep')
export const listRecipes = store.list
export const saveRecipe = store.save
export const deleteRecipe = store.remove
export { newId }

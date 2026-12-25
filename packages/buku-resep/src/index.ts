// The headless API. The source lives with the site (src/tools/buku-resep/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseIngredient,
  parseIngredients,
  formatQty,
  scaleIngredient,
  detectTimers,
  mergeShopping,
  shoppingText,
  type Ingredient,
  type Timer,
  type Line,
} from '@/tools/buku-resep/recipe'

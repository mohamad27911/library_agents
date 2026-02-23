export const LOAN_DURATION_DAYS = 14

export const ITEMS_PER_PAGE = 20

export const BOOK_COLORS = [
  '#8B5E34', // leather brown
  '#557555', // sage green
  '#8B2323', // burgundy
  '#524A42', // ink dark
  '#2B2621', // near black
  '#6B4423', // dark leather
  '#364936', // dark sage
  '#3D372F', // charcoal
  '#4A2E16', // espresso
  '#1F291F', // forest
] as const

export const getRandomBookColor = () => {
  return BOOK_COLORS[Math.floor(Math.random() * BOOK_COLORS.length)]
}

export const getBookColorByIndex = (index: number) => {
  return BOOK_COLORS[index % BOOK_COLORS.length]
}

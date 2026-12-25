// The headless API. The source lives with the site (src/tools/teka-teki/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  countSolutions,
  sudoku,
  wordSearch,
  crossword,
  type Grid,
  type Level,
  type WordSearch,
  type Entry,
  type Crossword,
} from '@/tools/teka-teki/puzzles'

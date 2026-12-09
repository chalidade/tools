// The headless API. The source lives with the site (src/tools/papan-skor/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  TEAM_COLORS,
  MAX_TEAMS,
  newTeam,
  freshBoard,
  restoreBoard,
  addPoints,
  winSet,
  resetScores,
  leaders,
  shownSeconds,
  clock,
  type Team,
  type Board,
} from '@/tools/papan-skor/board'

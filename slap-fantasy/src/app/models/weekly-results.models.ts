/**
 * Represents an individual team's performance
 * during a selected week.
 */
export interface WeeklyTeamResult {
  rosterId: number;
  teamName: string;
  points: number;
  allPlayWins: number;
  allPlayLosses: number;
  allPlayTies: number;
  expectedWins: number | null;
  result: 'Win' | 'Loss' | 'Tie' | 'Bye';
}

/**
 * Represents a head-to-head matchup between
 * two teams during a selected week.
 */
export interface WeeklyMatchupResult {
  matchupId: number;
  team1: WeeklyTeamResult;
  team2: WeeklyTeamResult;
}
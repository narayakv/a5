/**
 * Represents a team's advanced regular-season statistics.
 */
export interface TeamAnalytics {
  rosterId: number;
  allPlayWins: number;
  allPlayLosses: number;
  allPlayTies: number;
  expectedWins: number;
  actualWins: number;
  luckScore: number;
}

/**
 * Represents an individual team's performance for a single week.
 */
export interface WeeklyTeamPerformance {
  week: number;
  points: number;
  leagueAverage: number;
  opponentName: string;
  opponentPoints: number | null;
  result: 'Win' | 'Loss' | 'Tie' | 'Bye';
  allPlayWins: number;
  allPlayLosses: number;
  allPlayTies: number;
  expectedWins: number | null;
}

/**
 * Represents a team's season-wide scoring statistics.
 */
export interface TeamScoringStats {
  averagePoints: number;
  highestScore: number;
  lowestScore: number;
  averageOpponentPoints: number | null;
}
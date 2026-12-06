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
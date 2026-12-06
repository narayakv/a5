/**
 * Represents a fantasy team's standings and performance.
 * Combines information from multiple Sleeper API endpoints.
 */
export interface TeamStanding {
  // Unique roster identifier within the league.
  rosterId: number;

  // Team and owner information.
  teamName: string;
  ownerName: string;

  // Actual win-loss record.
  wins: number;
  losses: number;
  ties: number;

  // Total points scored and conceded.
  pointsFor: number;
  pointsAgainst: number;

  // Record if the team played every other team each week.
  allPlayWins: number;
  allPlayLosses: number;
  allPlayTies: number;

  // Expected wins based on weekly scoring performance.
  expectedWins: number;

  // Difference between actual head-to-head performance
  // and expected wins.
  luckScore: number;
}
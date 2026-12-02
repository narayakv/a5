// TypeScript interfaces representing data returned by the Sleeper API.

/**
 * Represents a Sleeper account retrieved using a username.
 */
export interface SleeperUser {
  user_id: string; // Stored as a string to prevent integer precision loss
  username: string;
  display_name: string;
  avatar: string | null;
}

/**
 * Represents a fantasy football league and its configuration.
 */
export interface SleeperLeague {
  league_id: string;
  name: string;
  season: string;
  total_rosters: number;
  avatar: string | null;
  status: string;

  // League settings used to determine the format and scoring period.
  settings: {
    type: number; // 0 = redraft, 1 = keeper, 2 = dynasty
    start_week: number;
    playoff_week_start: number;
    last_scored_leg: number; // Most recent scored week
    league_average_match: number; // Whether league-median matchups are enabled
  };
}

/**
 * Represents a user participating in a specific fantasy league.
 * Used to associate team names and owners with their rosters.
 */
export interface SleeperLeagueUser {
  user_id: string;
  display_name: string;
  avatar: string | null;

  // Custom team name, if one has been set by the owner.
  metadata: {
    team_name?: string;
  } | null;
}

/**
 * Represents a fantasy team's roster and cumulative season statistics.
 */
export interface SleeperRoster {
  roster_id: number;
  owner_id: string | null;
  players: string[] | null; // IDs of all rostered players
  starters: string[] | null; // IDs of players in the starting lineup

  // Season record and scoring totals.
  settings: {
    wins: number;
    losses: number;
    ties: number;
    fpts: number; // Whole-number portion of points scored
    fpts_decimal: number; // Fractional portion of points scored
    fpts_against: number; // Whole-number portion of opponent points
    fpts_against_decimal: number; // Fractional portion of opponent points
  };
}

/**
 * Represents a fantasy team's performance during a specific week.
 * Used to calculate expected wins, all-play records, luck scores,
 * scoring consistency, and other weekly analytics.
 */
export interface SleeperMatchup {
  roster_id: number;

  // Opposing teams share the same matchup ID within a given week.
  matchup_id: number | null;

  points: number; // Total weekly fantasy points
  custom_points: number | null; // Manually adjusted score, if provided

  players: string[];
  starters: string[];

  // Maps each player's ID to their weekly fantasy points.
  players_points: Record<string, number>;

  // Fantasy points corresponding to each starting lineup position.
  starters_points: number[];
}
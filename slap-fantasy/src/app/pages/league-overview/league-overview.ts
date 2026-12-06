import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom, forkJoin } from 'rxjs';
import { Analytics } from '../../services/analytics';

import { Sleeper } from '../../services/sleeper';
import {
  SleeperLeague,
  SleeperLeagueUser,
  SleeperRoster
} from '../../models/sleeper.models';
import { TeamStanding } from '../../models/standings.models';

// Statistics that can be used to sort the standings table.
type SortColumn =
  | 'wins'
  | 'pointsFor'
  | 'pointsAgainst'
  | 'allPlayWins'
  | 'expectedWins'
  | 'luckScore';

/**
 * Displays league standings and advanced fantasy football analytics
 * for the selected Sleeper league.
 */
@Component({
  selector: 'app-league-overview',
  imports: [RouterLink],
  templateUrl: './league-overview.html',
  styleUrl: './league-overview.css'
})
export class LeagueOverview implements OnInit {
  // Access the Sleeper API service.
  private readonly sleeper = inject(Sleeper);

  // Access the league ID from the current URL.
  private readonly route = inject(ActivatedRoute);

  // Access the analytics service to calculate advanced team statistics.
  private readonly analytics = inject(Analytics);

  // Notify Angular when asynchronous data retrieval finishes.
  private readonly cdr = inject(ChangeDetectorRef);

  leagueId = '';

  // Store information retrieved from the Sleeper API.
  league: SleeperLeague | null = null;
  users: SleeperLeagueUser[] = [];
  rosters: SleeperRoster[] = [];

  // Store combined team standings and analytics.
  standings: TeamStanding[] = [];

  // Track the currently selected sorting column and direction.
  sortColumn: SortColumn = 'wins';
  sortDirection: 'asc' | 'desc' = 'desc';

  // Track loading state and error messages.
  loading = false;
  errorMessage = '';

  /**
   * Runs when the component is initialized.
   * Retrieves the league ID and loads the selected league.
   */
  ngOnInit(): void {
    this.leagueId = this.route.snapshot.paramMap.get('leagueId') ?? '';
    void this.loadLeague();
  }

  /**
   * Retrieves league information, users, and rosters
   * from the Sleeper API.
   */
  async loadLeague(): Promise<void> {
    this.errorMessage = '';

    // Prevent API requests without a valid league ID.
    if (!this.leagueId) {
      this.errorMessage = 'No league selected.';
      return;
    }

    this.loading = true;

    try {
      // Execute all three API requests concurrently.
      const result = await firstValueFrom(
        forkJoin({
          league: this.sleeper.getLeague(this.leagueId),
          users: this.sleeper.getLeagueUsers(this.leagueId),
          rosters: this.sleeper.getLeagueRosters(this.leagueId)
        })
      );

      // Store the returned API data.
      this.league = result.league;
      this.users = result.users;
      this.rosters = result.rosters;

      // Combine the retrieved data into team standings.
      this.buildStandings();

      // Retrieve matchup data for all completed regular-season weeks.
      const historicalMatchups =
          await this.analytics.getHistoricalMatchups(this.league);

      // Retrieve the roster IDs for every team in the league.
      const rosterIds = this.rosters.map(roster => roster.roster_id);

      // Calculate advanced statistics for every team.
      const seasonAnalytics = this.analytics.calculateSeasonAnalytics(
          historicalMatchups,
          rosterIds
      );

      // Merge the advanced statistics into the existing standings.
      for (const team of this.standings) {
          const stats = seasonAnalytics.get(team.rosterId);

          if (stats) {
              team.allPlayWins = stats.allPlayWins;
              team.allPlayLosses = stats.allPlayLosses;
              team.allPlayTies = stats.allPlayTies;
              team.expectedWins = stats.expectedWins;
              team.luckScore = stats.luckScore;
          }
      }

    } catch {
      this.errorMessage = 'Unable to retrieve league data. Please try again.';
    } finally {
      this.loading = false;

      // Refresh the view after asynchronous operations finish.
      this.cdr.markForCheck();
    }
  }

  /**
  * Combines roster statistics with team owner information
  * to create a standings object for each fantasy team.
  */
  private buildStandings(): void {
    this.standings = this.rosters.map(roster => {
      // Find the user who owns the current roster.
      const owner = this.users.find(
        user => user.user_id === roster.owner_id
      );

      // Use the custom team name if available.
      // Otherwise, use the owner's display name or roster ID.
      const teamName =
        owner?.metadata?.team_name ||
        owner?.display_name ||
        `Team ${roster.roster_id}`;

      // Combine the integer and decimal portions of fantasy points.
      const pointsFor =
        (roster.settings.fpts ?? 0) +
        (roster.settings.fpts_decimal ?? 0) / 100;

      const pointsAgainst =
        (roster.settings.fpts_against ?? 0) +
        (roster.settings.fpts_against_decimal ?? 0) / 100;

      // Create a standings object for the current roster.
      return {
        rosterId: roster.roster_id,
        teamName: teamName,
        ownerName: owner?.display_name || 'Unknown Owner',

        wins: roster.settings.wins ?? 0,
        losses: roster.settings.losses ?? 0,
        ties: roster.settings.ties ?? 0,

        pointsFor: pointsFor,
        pointsAgainst: pointsAgainst,

        // Initialize advanced analytics until they are calculated.
        allPlayWins: 0,
        allPlayLosses: 0,
        allPlayTies: 0,
        expectedWins: 0,
        luckScore: 0
      };
    });

    // Sort by wins, using points scored as the tiebreaker.
    this.standings.sort(
      (a, b) => b.wins - a.wins || b.pointsFor - a.pointsFor
    );
  }

  /**
   * Sorts the standings by the selected statistic.
   * Reverses the direction if the same column is selected again.
   */
  sortStandings(column: SortColumn): void {

    // Reverse the direction when clicking the same column.
    if (this.sortColumn === column) {
      this.sortDirection =
        this.sortDirection === 'desc' ? 'asc' : 'desc';
    } else {
      // Default to descending order when selecting a new column.
      this.sortColumn = column;
      this.sortDirection = 'desc';
    }

    // Determine the multiplier for the sorting direction.
    const direction = this.sortDirection === 'asc' ? 1 : -1;

    // Sort teams by the selected statistic.
    this.standings.sort((a, b) => {
      const difference = a[column] - b[column];

      // Use points scored as the tiebreaker.
      return difference * direction || b.pointsFor - a.pointsFor;
    });
  }
}
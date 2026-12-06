import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom, forkJoin } from 'rxjs';

import { Sleeper } from '../../services/sleeper';
import {
  SleeperLeague,
  SleeperLeagueUser,
  SleeperRoster
} from '../../models/sleeper.models';
import { TeamStanding } from '../../models/standings.models';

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

  // Notify Angular when asynchronous data retrieval finishes.
  private readonly cdr = inject(ChangeDetectorRef);

  leagueId = '';

  // Store information retrieved from the Sleeper API.
  league: SleeperLeague | null = null;
  users: SleeperLeagueUser[] = [];
  rosters: SleeperRoster[] = [];

  // Store combined team standings and analytics.
  standings: TeamStanding[] = [];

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
}
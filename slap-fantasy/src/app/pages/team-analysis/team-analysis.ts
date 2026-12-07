import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom, forkJoin } from 'rxjs';

import { Sleeper } from '../../services/sleeper';
import { Analytics } from '../../services/analytics';

import { SleeperLeague, SleeperLeagueUser, SleeperRoster, SleeperMatchup } from '../../models/sleeper.models';

import { TeamAnalytics, WeeklyTeamPerformance, TeamScoringStats } from '../../models/analytics.models';

@Component({
  imports: [FormsModule],
  selector: 'app-team-analysis',
  styleUrl: './team-analysis.css',
  templateUrl: './team-analysis.html',
})
export class TeamAnalysis implements OnInit {
  // Access the services needed to retrieve and analyze league data.
  private readonly sleeper = inject(Sleeper);
  private readonly analytics = inject(Analytics);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  // Store league information.
  leagueId = '';
  league: SleeperLeague | null = null;
  users: SleeperLeagueUser[] = [];
  rosters: SleeperRoster[] = [];

  // Store team names using roster IDs as keys.
  teamNames = new Map<number, string>();

  // Store historical matchups and season-wide analytics.
  historicalMatchups = new Map<number, SleeperMatchup[]>();
  seasonAnalytics = new Map<number, TeamAnalytics>();

  // Track the currently selected team.
  selectedRosterId: number | null = null;
  selectedRoster: SleeperRoster | null = null;
  selectedAnalytics: TeamAnalytics | null = null;

  // Store the selected team's detailed performance statistics.
  weeklyPerformances: WeeklyTeamPerformance[] = [];
  scoringStats: TeamScoringStats | null = null;

  // Track loading state and error messages.
  loading = false;
  errorMessage = '';

  /**
   * Retrieves the league ID when the component is initialized.
   */
  ngOnInit(): void {
    this.leagueId = this.route.snapshot.paramMap.get('leagueId') ?? '';

    // Load the selected league when the page opens.
    void this.loadLeague();
  }

  /**
   * Retrieves league information and historical matchup data
   * needed to analyze individual team performances.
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
      // Retrieve league information, users, and rosters.
      const result = await firstValueFrom(
        forkJoin({
          league: this.sleeper.getLeague(this.leagueId),
          users: this.sleeper.getLeagueUsers(this.leagueId),
          rosters: this.sleeper.getLeagueRosters(this.leagueId)
        })
      );

      // Store the retrieved league data.
      this.league = result.league;
      this.users = result.users;
      this.rosters = result.rosters;

      // Associate each roster ID with its corresponding team name.
      for (const roster of this.rosters) {
        const owner = this.users.find(
          user => user.user_id === roster.owner_id
        );

        const teamName =
          owner?.metadata?.team_name ||
          owner?.display_name ||
          `Team ${roster.roster_id}`;

        this.teamNames.set(roster.roster_id, teamName);
      }

      // Retrieve all completed regular-season matchups.
      this.historicalMatchups =
        await this.analytics.getHistoricalMatchups(this.league);

      // Retrieve the roster IDs for all teams.
      const rosterIds = this.rosters.map(roster => roster.roster_id);

      // Validate matchup data and calculate season-wide analytics.
      this.seasonAnalytics = this.analytics.calculateSeasonAnalytics(
        this.historicalMatchups,
        rosterIds
      );

      // Automatically select the first team when the page loads.
      if (this.rosters.length > 0) {
        this.selectTeam(this.rosters[0].roster_id);
      }

    } catch {
      this.errorMessage = 'Unable to retrieve team data. Please try again.';
    } finally {
      this.loading = false;

      // Refresh the view after asynchronous operations finish.
      this.cdr.markForCheck();

    }
  }

  /**
   * Updates the selected team and calculates its
   * performance and scoring statistics.
   */
  selectTeam(rosterId: number): void {

    // Store the selected team's roster ID.
    this.selectedRosterId = rosterId;

    // Retrieve the selected team's roster information.
    this.selectedRoster = this.rosters.find(
      roster => roster.roster_id === rosterId
    ) ?? null;

    // Retrieve the team's previously calculated season analytics.
    this.selectedAnalytics =
      this.seasonAnalytics.get(rosterId) ?? null;

    // Calculate the selected team's weekly performances.
    this.weeklyPerformances = this.analytics.calculateTeamPerformance(
      rosterId,
      this.historicalMatchups,
      this.teamNames
    );

    // Calculate season-wide scoring statistics.
    this.scoringStats = this.analytics.calculateTeamScoringStats(
      this.weeklyPerformances
    );
  }
}

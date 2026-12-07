import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom, forkJoin } from 'rxjs';
import { Sleeper } from '../../services/sleeper';
import { Analytics } from '../../services/analytics';
import {
  SleeperLeague,
  SleeperLeagueUser,
  SleeperRoster,
  SleeperMatchup
} from '../../models/sleeper.models';
import { WeeklyTeamResult, WeeklyMatchupResult} from '../../models/weekly-results.models';

@Component({
  selector: 'app-weekly-results',
  imports: [FormsModule],
  templateUrl: './weekly-results.html',
  styleUrl: './weekly-results.css'
})
export class WeeklyResults implements OnInit{
  private readonly sleeper = inject(Sleeper);
  private readonly analytics = inject(Analytics);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  // Store the selected league and its associated data.
  leagueId = '';
  league: SleeperLeague | null = null;
  users: SleeperLeagueUser[] = [];
  rosters: SleeperRoster[] = [];

  // Store team names and historical matchup data.
  teamNames = new Map<number, string>();
  historicalMatchups = new Map<number, SleeperMatchup[]>();

  // Store the available weeks and currently selected week.
  completedWeeks: number[] = [];
  selectedWeek: number | null = null;

  // Store the results for the selected week.
  weeklyResults: WeeklyTeamResult[] = [];
  weeklyMatchups: WeeklyMatchupResult[] = [];

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    // Retrieve the league ID from the current route.
    this.leagueId = this.route.snapshot.paramMap.get('leagueId') ?? '';
    void this.loadLeague();
  }

  /**
   * Retrieves league information and completed weekly matchup data.
   */
  async loadLeague(): Promise<void> {
    this.errorMessage = '';

    if (!this.leagueId) {
      this.errorMessage = 'No league selected.';
      return;
    }

    this.loading = true;

    try {
      // Retrieve league information, users, and rosters concurrently.
      const result = await firstValueFrom(forkJoin({
        league: this.sleeper.getLeague(this.leagueId),
        users: this.sleeper.getLeagueUsers(this.leagueId),
        rosters: this.sleeper.getLeagueRosters(this.leagueId)
      }));

      this.league = result.league;
      this.users = result.users;
      this.rosters = result.rosters;

      // Associate each roster with its corresponding team name.
      for (const roster of this.rosters) {
        const owner = this.users.find(
          user => user.user_id === roster.owner_id
        );

        const teamName = owner?.metadata?.team_name ||
          owner?.display_name ||
          `Team ${roster.roster_id}`;

        this.teamNames.set(roster.roster_id, teamName);
      }

      // Retrieve completed regular-season weeks and their matchup data.
      this.completedWeeks = this.analytics.getCompletedWeeks(this.league);

      this.historicalMatchups =
        await this.analytics.getHistoricalMatchups(this.league);

      // Validate the historical matchup data before displaying results.
      const rosterIds = this.rosters.map(roster => roster.roster_id);

      this.analytics.calculateSeasonAnalytics(
        this.historicalMatchups,
        rosterIds
      );

      // Automatically select the most recently completed week.
      if (this.completedWeeks.length > 0) {
        this.selectWeek(
          this.completedWeeks[this.completedWeeks.length - 1]
        );
      }
      
    } catch {
      this.errorMessage = 'Unable to retrieve weekly results. Please try again.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  /**
   * Updates the displayed results when a different week is selected.
   */
  selectWeek(week: number): void {
    this.selectedWeek = week;

    // Retrieve the selected week's previously loaded matchup data.
    const matchups = this.historicalMatchups.get(week) ?? [];

    // Calculate the individual team scoring rankings.
    this.weeklyResults = this.analytics.calculateWeeklyResults(
      matchups,
      this.teamNames
    );

    // Group teams into their scheduled head-to-head matchups.
    this.weeklyMatchups = this.analytics.calculateWeeklyMatchups(
      matchups,
      this.weeklyResults
    );
  }
}

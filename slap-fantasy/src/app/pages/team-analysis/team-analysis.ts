import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom, forkJoin } from 'rxjs';

import { Sleeper } from '../../services/sleeper';
import { Analytics } from '../../services/analytics';

import { SleeperLeague, SleeperLeagueUser, SleeperRoster, SleeperMatchup } from '../../models/sleeper.models';

import { TeamAnalytics, WeeklyTeamPerformance, TeamScoringStats } from '../../models/analytics.models';

import { ChartConfiguration } from 'chart.js';
import { PerformanceChart } from '../../components/performance-chart/performance-chart';

@Component({
  imports: [FormsModule, PerformanceChart],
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

  // Store the configuration for the weekly scoring chart.
  weeklyScoringChart: ChartConfiguration | null = null;

  // Store the configuration for the wins comparison chart.
  winsComparisonChart: ChartConfiguration | null = null;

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
    // Rebuild performance charts for the selected team.
    this.buildWeeklyScoringChart();
    this.buildWinsComparisonChart();
  }

  /**
   * Creates a line chart comparing the selected team's weekly
   * scores, opponent scores, and league averages.
   */
  private buildWeeklyScoringChart(): void {

    this.weeklyScoringChart = {
      type: 'line',

      data: {
        // Label the horizontal axis using completed weeks.
        labels: this.weeklyPerformances.map(
          performance => `Week ${performance.week}`
        ),

        datasets: [
          {
            label: 'Team Score',
            data: this.weeklyPerformances.map(
              performance => performance.points
            ),
            borderColor: '#38bdf8',
            backgroundColor: '#38bdf8',
            pointStyle: 'circle',
            borderWidth: 3,
            tension: 0.2
          },
          {
            label: 'Opponent Score',
            data: this.weeklyPerformances.map(
              performance => performance.opponentPoints
            ),
            borderColor: '#f59e0b',
            backgroundColor: '#f59e0b',
            pointStyle: 'triangle',
            borderDash: [6, 4],
            borderWidth: 2,
            tension: 0.2
          },
          {
            label: 'League Average',
            data: this.weeklyPerformances.map(
              performance => performance.leagueAverage
            ),
            borderColor: '#94a3b8',
            backgroundColor: '#94a3b8',
            pointStyle: 'rect',
            borderDash: [2, 4],
            borderWidth: 2,
            tension: 0.2
          }
        ]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        interaction: {
          mode: 'index',
          intersect: false
        },

        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true
            }
          }
        },

        scales: {
          y: {
            title: {
              display: true,
              text: 'Fantasy Points'
            }
          }
        }
      }
    };
  }

  /**
   * Creates a bar chart comparing the selected team's
   * actual wins against its expected wins.
   */
  private buildWinsComparisonChart(): void {

    // Ensure analytics are available for the selected team.
    if (!this.selectedAnalytics) {
      this.winsComparisonChart = null;
      return;
    }

    this.winsComparisonChart = {
      type: 'bar',

      data: {
        labels: ['Actual Wins', 'Expected Wins'],

        datasets: [
          {
            label: 'Wins',
            data: [
              this.selectedAnalytics.actualWins,
              this.selectedAnalytics.expectedWins
            ],
            backgroundColor: ['#38bdf8', '#f59e0b'],
            borderColor: ['#38bdf8', '#f59e0b'],
            borderWidth: 1,
            borderRadius: 6,
            maxBarThickness: 100
          }
        ]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            display: false
          }
        },

        scales: {
          y: {
            beginAtZero: true,
            suggestedMax: this.weeklyPerformances.length,
            title: {
              display: true,
              text: 'Wins'
            }
          }
        }
      }
    };
  }
}

import { Injectable, inject } from '@angular/core';
import { firstValueFrom, forkJoin } from 'rxjs';
import { SleeperLeague, SleeperMatchup } from '../models/sleeper.models';
import { Sleeper } from './sleeper';
import { TeamAnalytics } from '../models/analytics.models';

/**
 * Calculates advanced fantasy football statistics
 * using league data retrieved from the Sleeper API.
 */
@Injectable({
    providedIn: 'root'
})
export class Analytics {
    // Access the Sleeper API service to retrieve weekly matchup data.
    private readonly sleeper = inject(Sleeper);

    /**
   * Returns the completed regular-season weeks
   * that should be included in league analytics.
   */
    getCompletedWeeks(league: SleeperLeague): number[] {
        // Determine the first week of the league's season.
        const startWeek = league.settings.start_week || 1;

        // Determine the final week before the playoffs begin.
        const regularSeasonEnd = league.settings.playoff_week_start - 1;

        // Determine the most recently scored week.
        const lastScoredWeek = league.settings.last_scored_leg ?? 0;

        // Exclude weeks beyond the end of the regular season.
        const endWeek = Math.min(regularSeasonEnd, lastScoredWeek);

        // Store the weeks that will be included in the calculations.
        const weeks: number[] = [];

        for (let week = startWeek; week <= endWeek; week++) {
            weeks.push(week);
        }

        return weeks;
    }

    /**
     * Retrieves matchup data for every completed regular-season week.
     * Maps each week number to its corresponding matchup data.
     */
    async getHistoricalMatchups(
        league: SleeperLeague
    ): Promise<Map<number, SleeperMatchup[]>> {

        // Determine which weeks should be included.
        const weeks = this.getCompletedWeeks(league);

        // Store matchup data using week numbers as keys.
        const historicalMatchups = new Map<number, SleeperMatchup[]>();

        // Return an empty map if no weeks have been completed.
        if (weeks.length === 0) {
            return historicalMatchups;
        }

        // Create an API request for each completed week.
        const requests = weeks.map(week =>
            this.sleeper.getWeeklyMatchups(league.league_id, week)
        );

        // Execute the weekly API requests.
        const results = await firstValueFrom(forkJoin(requests));

        // Associate each API response with its corresponding week.
        weeks.forEach((week, index) => {
            historicalMatchups.set(week, results[index]);
        });

        return historicalMatchups;
    }

    /**
     * Returns a team's final score for a matchup.
     * Uses the manually adjusted score if one exists.
     */
    private getMatchupScore(matchup: SleeperMatchup): number {
        return matchup.custom_points ?? matchup.points;
    }

    /**
     * Calculates a team's all-play record for a single week
     * by comparing its score against every other team.
     */
    calculateWeeklyAllPlay(
        team: SleeperMatchup,
        matchups: SleeperMatchup[]
    ): { wins: number; losses: number; ties: number } {

        let wins = 0;
        let losses = 0;
        let ties = 0;

        const teamScore = this.getMatchupScore(team);

        for (const opponent of matchups) {

            // Do not compare a team against itself.
            if (opponent.roster_id === team.roster_id) {
                continue;
            }

            const opponentScore = this.getMatchupScore(opponent);

            // Compare the team's score against the opponent.
            if (teamScore > opponentScore) {
                wins++;
            } else if (teamScore < opponentScore) {
                losses++;
            } else {
                ties++;
            }
        }

        return { wins, losses, ties };
    }

    /**
     * Calculates the actual head-to-head win value for a team.
     * Returns 1 for a win, 0.5 for a tie, and 0 for a loss.
     * Returns null if the team does not have a scheduled opponent.
     */
    private calculateActualWin(
        team: SleeperMatchup,
        matchups: SleeperMatchup[]
    ): number | null {

        // Check whether the team has a scheduled matchup.
        if (team.matchup_id === null) {
            return null;
        }

        // Find the team's scheduled opponent.
        const opponent = matchups.find(matchup =>
            matchup.matchup_id === team.matchup_id &&
            matchup.roster_id !== team.roster_id
        );

        // Return null if no opponent exists.
        if (!opponent) {
            return null;
        }

        // Retrieve the final scores for both teams.
        const teamScore = this.getMatchupScore(team);
        const opponentScore = this.getMatchupScore(opponent);

        // Determine the result of the matchup.
        if (teamScore > opponentScore) {
            return 1;
        } else if (teamScore < opponentScore) {
            return 0;
        } else {
            return 0.5;
        }
    }

    /**
     * Calculates advanced season-wide statistics for every team
     * using completed regular-season matchup data.
     */
    calculateSeasonAnalytics(
        historicalMatchups: Map<number, SleeperMatchup[]>,
        rosterIds: number[]
    ): Map<number, TeamAnalytics> {

        // Store the advanced statistics for each roster.
        const analytics = new Map<number, TeamAnalytics>();

        // Initialize every team's statistics to zero.
        for (const rosterId of rosterIds) {
            analytics.set(rosterId, {
                rosterId: rosterId,
                allPlayWins: 0,
                allPlayLosses: 0,
                allPlayTies: 0,
                expectedWins: 0,
                actualWins: 0,
                luckScore: 0
            });
        }

        // Iterate through every completed regular-season week.
        for (const matchups of historicalMatchups.values()) {

            // Verify that every roster has one valid score.
            const weeklyRosterIds = new Set(
                matchups.map(matchup => matchup.roster_id)
            );

            if (
                matchups.length !== rosterIds.length ||
                weeklyRosterIds.size !== rosterIds.length ||
                rosterIds.some(id => !weeklyRosterIds.has(id)) ||
                matchups.some(matchup =>
                    !Number.isFinite(this.getMatchupScore(matchup))
                )
            ) {
                throw new Error('Incomplete or invalid weekly matchup data.');
            }

            // Calculate each team's performance for the current week.
            for (const team of matchups) {

                const stats = analytics.get(team.roster_id);

                if (!stats) {
                    continue;
                }

                // Calculate and accumulate the weekly all-play record.
                const allPlay = this.calculateWeeklyAllPlay(team, matchups);

                stats.allPlayWins += allPlay.wins;
                stats.allPlayLosses += allPlay.losses;
                stats.allPlayTies += allPlay.ties;

                // Determine the number of possible opponents.
                const opponents = allPlay.wins + allPlay.losses + allPlay.ties;

                // Calculate the actual head-to-head result.
                const actualWin = this.calculateActualWin(team, matchups);

                // Only compare expected and actual wins for scheduled games.
                if (opponents > 0 && actualWin !== null) {
                    stats.expectedWins +=
                        (allPlay.wins + 0.5 * allPlay.ties) / opponents;

                    stats.actualWins += actualWin;
                }
            }
        }

        // Calculate each team's final luck score.
        for (const stats of analytics.values()) {
            stats.luckScore = stats.actualWins - stats.expectedWins;
        }

        return analytics;
    }
}


import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  SleeperUser,
  SleeperLeague,
  SleeperLeagueUser,
  SleeperRoster,
  SleeperMatchup
} from '../models/sleeper.models';

/**
 * Handles communication between SLAP Fantasy and the Sleeper API.
 * Provides methods for retrieving users, leagues, rosters,
 * and weekly matchup results.
 */
@Injectable({
  providedIn: 'root'
})
export class Sleeper {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api.sleeper.app/v1';

  /**
   * Retrieves a Sleeper account using its username.
   */
  getUser(username: string): Observable<SleeperUser | null> {
    return this.http.get<SleeperUser | null>(
      `${this.baseUrl}/user/${encodeURIComponent(username.trim())}`
    );
  }

  /**
   * Retrieves all NFL fantasy leagues belonging to a user
   * for the specified season.
   */
  getUserLeagues(
    userId: string,
    season: string
  ): Observable<SleeperLeague[]> {
    return this.http.get<SleeperLeague[]>(
      `${this.baseUrl}/user/${userId}/leagues/nfl/${season}`
    );
  }

  /**
   * Retrieves information and settings for a specific fantasy league.
   * @param leagueId Unique identifier of the selected league.
   * @returns An Observable containing the league's information.
   */
  getLeague(leagueId: string): Observable<SleeperLeague> {
    return this.http.get<SleeperLeague>(
      `${this.baseUrl}/league/${leagueId}`
    );
  }

  /**
   * Retrieves the users participating in a specific league.
   */
  getLeagueUsers(leagueId: string): Observable<SleeperLeagueUser[]> {
    return this.http.get<SleeperLeagueUser[]>(
      `${this.baseUrl}/league/${leagueId}/users`
    );
  }

  /**
   * Retrieves all team rosters and cumulative season statistics
   * for a specific league.
   */
  getLeagueRosters(leagueId: string): Observable<SleeperRoster[]> {
    return this.http.get<SleeperRoster[]>(
      `${this.baseUrl}/league/${leagueId}/rosters`
    );
  }

  /**
   * Retrieves the matchup results and fantasy scores
   * for a specific league and week.
   */
  getWeeklyMatchups(
    leagueId: string,
    week: number
  ): Observable<SleeperMatchup[]> {
    return this.http.get<SleeperMatchup[]>(
      `${this.baseUrl}/league/${leagueId}/matchups/${week}`
    );
  }
}
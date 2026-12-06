import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { Sleeper } from '../../services/sleeper';
import { SleeperLeague } from '../../models/sleeper.models';

/**
 * Homepage that allows users to search for their Sleeper
 * account and retrieve their fantasy football leagues.
 */
@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  /* Give our Home component access to the Sleeper API service */
  private readonly sleeper = inject(Sleeper);

  /* Notify Angular when asynchronous operations update the component state. */
  private readonly cdr = inject(ChangeDetectorRef);

  username = '';
  season = '2026';
  seasons = ['2026', '2025', '2024', '2023', '2022']; 


  /* create an empty array to store retrieved leagues */
  leagues: SleeperLeague[] = [];
  /* track loading state */
  loading = false;
  /* store error messages */
  errorMessage = '';

  /**
   * Retrieves the user's Sleeper account and leagues
   * for the selected NFL season.
   */
  async searchLeagues(): Promise<void> {
    this.errorMessage = '';
    this.leagues = [];

    // Prevent searches with an empty username.
    if (!this.username.trim()) {
      this.errorMessage = 'Please enter your Sleeper username.';
      return;
    }

    this.loading = true;

    try {
      // Retrieve the user's account information.
      const user = await firstValueFrom(
        this.sleeper.getUser(this.username.trim())
      );

      if (!user) {
        this.errorMessage = 'Sleeper user not found.';
        return;
      }
      // Retrieve all leagues for the selected season.
      this.leagues = await firstValueFrom(
        this.sleeper.getUserLeagues(user.user_id, this.season)
      );

      if (this.leagues.length === 0) {
        this.errorMessage = 'No leagues found for the selected season.';
      }
    } catch {
      this.errorMessage = 'Unable to retrieve leagues. Please try again.';
    } finally {
      this.loading = false;
      // Notify Angular to refresh the view after the API requests finish.
      this.cdr.markForCheck();
    }
  }  
}

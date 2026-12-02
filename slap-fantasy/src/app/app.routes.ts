import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { LeagueOverview } from './pages/league-overview/league-overview';
import { TeamAnalysis } from './pages/team-analysis/team-analysis';
import { WeeklyResults } from './pages/weekly-results/weekly-results';

/**
 * Defines the navigation routes for SLAP Fantasy.
 * League IDs are included in the URLs so that pages
 * can retrieve data for the selected fantasy league.
 */
export const routes: Routes = [
  {
    path: '',
    component: Home
  },
  {
    path: 'league/:leagueId',
    component: LeagueOverview
  },
  {
    path: 'league/:leagueId/teams',
    component: TeamAnalysis
  },
  {
    path: 'league/:leagueId/weekly',
    component: WeeklyResults
  },
  {
    // Redirects invalid URLs to the homepage.
    path: '**',
    redirectTo: ''
  }
];

import { Component, inject, computed } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

/**
 * Reusable navigation header displayed throughout SLAP Fantasy.
 * Displays additional navigation links when a league is selected.
 */
@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  // Access Angular's router to monitor navigation changes.
  private readonly router = inject(Router);

  // Track the current URL whenever navigation completes.
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  /**
   * Extracts the selected league ID from the current URL.
   * Returns null when the user is not viewing a league.
   */
  readonly leagueId = computed(() => {
    const match = this.currentUrl().match(/^\/league\/([^/?#]+)/);
    return match ? match[1] : null;
  });
}

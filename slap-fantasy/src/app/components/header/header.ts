import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Reusable navigation header displayed throughout SLAP Fantasy.
 */
@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {}

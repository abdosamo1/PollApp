import { Component, Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';

import { filter, map } from 'rxjs';

import { Button } from '../../shared/components/button/button';

/** Matches the start of a URL's query string or fragment. */
const URL_SUFFIX = /[?#]/;

/**
 * Removes the query string and fragment from a URL.
 *
 * @param url - Full router URL.
 * @returns The path part only.
 */
function stripSuffix(url: string): string {
  return url.split(URL_SUFFIX)[0];
}

@Component({
  imports: [Button, RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  private router = inject(Router);

  readonly buttonText: string = 'Create survey';

  /** Current URL without query string or fragment. */
  private readonly url: Signal<string> = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => stripSuffix(event.urlAfterRedirects)),
    ),
    { initialValue: stripSuffix(this.router.url) },
  );

  /** The home page has the dark background and therefore the light logo. */
  readonly isHome: Signal<boolean> = computed(() => this.url() === '/');

  /** True on a single survey page, where the "Create survey" button is shown. */
  readonly isSurveyView: Signal<boolean> = computed(() => this.url().startsWith('/survey/'));

  /**
   * Goes to the home page and asks it to open the create-survey overlay.
   */
  onCreateSurvey(): void {
    this.router.navigate(['/'], { queryParams: { create: true } });
  }
}

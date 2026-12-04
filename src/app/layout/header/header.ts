import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { Button } from '../../shared/components/button/button';

@Component({
  imports: [Button, RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  private router = inject(Router);

  btn_text: string = 'Create survey';

  /** Current URL without query string or fragment. */
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects.split(/[?#]/)[0]),
    ),
    { initialValue: this.router.url.split(/[?#]/)[0] },
  );

  /** The home page has the dark background and therefore the light logo. */
  readonly isHome = computed(() => this.url() === '/');
  readonly isSurveyView = computed(() => this.url().startsWith('/survey/'));

  /** Goes to the home page and asks it to open the create-survey overlay. */
  onCreateSurvey() {
    this.router.navigate(['/'], { queryParams: { create: true } });
  }
}

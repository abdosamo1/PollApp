import { Component } from '@angular/core';
import { Button } from '../../shared/components/button/button';

@Component({
  imports: [Button],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  path = '';
  btn_text: string = 'Create Survey';

  /** Placeholder handler for the header's "Create Survey" action. */
  onCreateSurvey() {
    // TODO: navigate to the create-survey route
  }
}

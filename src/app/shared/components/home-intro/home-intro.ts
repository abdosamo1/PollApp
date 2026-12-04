import { Component, EventEmitter, Output } from '@angular/core';

import { Button } from '../button/button';

@Component({
  imports: [Button],
  selector: 'app-home-intro',
  styleUrl: './home-intro.scss',
  templateUrl: './home-intro.html',
})
export class HomeIntro {
  @Output() newSurvey = new EventEmitter<void>();

  readonly heading: string = 'Collect Feedback, Unlock Ideas';
  readonly homeText: string =
    'Create and share surveys in minutes – from team events to workplace culture. Collect opinions, engage your audience, and turn feedback into action.';
  readonly buttonText: string = 'New Survey';

  hovered: boolean = false;
}

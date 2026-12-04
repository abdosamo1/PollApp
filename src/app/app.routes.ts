import { Routes } from '@angular/router';

import { Home } from './shared/components/home/home';
import { SurveyView } from './shared/components/survey-view/survey-view';

export const routes: Routes = [
  { path: '', component: Home, title: 'PollApp | Home' },
  { path: 'survey/:id', component: SurveyView, title: 'PollApp | Survey' },
];

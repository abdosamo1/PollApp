import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveysEndingSoon } from './surveys-ending-soon';

describe('SurveysEndingSoon', () => {
  let component: SurveysEndingSoon;
  let fixture: ComponentFixture<SurveysEndingSoon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveysEndingSoon],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveysEndingSoon);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

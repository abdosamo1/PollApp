import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategorySelect } from './category-select';

describe('CategorySelect', () => {
  let component: CategorySelect;
  let fixture: ComponentFixture<CategorySelect>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategorySelect],
    }).compileComponents();

    fixture = TestBed.createComponent(CategorySelect);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits the picked option and closes', () => {
    let picked = '';
    component.registerOnChange((v) => (picked = v));
    component.toggle();
    component.select('Team Activities');

    expect(picked).toBe('Team Activities');
    expect(component.value).toBe('Team Activities');
    expect(component.open).toBe(false);
  });
});

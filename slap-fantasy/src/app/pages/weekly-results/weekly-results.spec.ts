import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WeeklyResults } from './weekly-results';

describe('WeeklyResults', () => {
  let component: WeeklyResults;
  let fixture: ComponentFixture<WeeklyResults>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeeklyResults],
    }).compileComponents();

    fixture = TestBed.createComponent(WeeklyResults);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

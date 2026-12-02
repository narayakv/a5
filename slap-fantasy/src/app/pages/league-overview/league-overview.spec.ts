import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeagueOverview } from './league-overview';

describe('LeagueOverview', () => {
  let component: LeagueOverview;
  let fixture: ComponentFixture<LeagueOverview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeagueOverview],
    }).compileComponents();

    fixture = TestBed.createComponent(LeagueOverview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

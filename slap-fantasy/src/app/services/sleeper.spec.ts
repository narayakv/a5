import { TestBed } from '@angular/core/testing';
import { Sleeper } from './sleeper';

describe('Sleeper', () => {
  let service: Sleeper;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Sleeper);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

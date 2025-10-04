import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { checkResetPwdTowkenGuard } from './check-reset-pwd-towken.guard';

describe('checkResetPwdTowkenGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => checkResetPwdTowkenGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});

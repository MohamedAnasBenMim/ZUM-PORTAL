import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/app/ENVIRONMENTS/environment';


@Injectable({
  providedIn: 'root'
})
export class CheckResetPwdTokenGuard implements CanActivate {
  public host = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot
  ): Observable<boolean | UrlTree> {
    const token = route.paramMap.get('token');

    if (!token) {
      this.router.navigate(['/404']);
    }

    return this.http.get(`${this.host}/verify-registration-token/${token}/`).pipe(
      map(() => true), // ✅ Valid token, allow route access
      catchError(() =>  this.router.navigate(['/404'])) 
    );
  }
}
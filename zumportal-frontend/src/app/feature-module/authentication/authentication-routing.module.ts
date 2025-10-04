import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { CheckResetPwdTokenGuard } from 'src/app/Common/guards/check-reset-pwd-towken.guard';


const routes: Routes = [
  {
    path:'',
    children: [
      { path:'login' , component:LoginComponent},
      { path:'forgot-password' , component:ForgotPasswordComponent},
      { path:'reset-password/:token' , component:ResetPasswordComponent , canActivate: [CheckResetPwdTokenGuard]},
    ]
  }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthenticationRoutingModule { 
}

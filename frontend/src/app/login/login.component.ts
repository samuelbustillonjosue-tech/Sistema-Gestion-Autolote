import{ Component } from "@angular/core";
import { FormsModule} from "@angular/forms";
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrls: ['./login.component.css'],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  correo = '';
  contrasena = '';
  mensaje = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit() {
    console.log('SE EJECUTO INICIAR SESION');
    const credentials = {
      Correo: this.correo,
      Contrasena: this.contrasena
    };

    this.mensaje = '';

    this.authService.login(credentials).subscribe({
      next: (respuesta) => {
        localStorage.setItem('token', respuesta.data.token);
        this.mensaje = respuesta.message;
        this.router.navigate(['/menu']);
      },
      error: (error) => {
        this.mensaje = 'Error' + error.status + ': ' + (error.error?.message || error.message);
      }
    });
  }
}
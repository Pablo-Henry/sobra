import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideEnvironmentNgxMask()],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('redireciona a rota raiz para o Painel, dentro da Casca', async () => {
    // A rota da Casca agora exige autenticadoGuard: simula uma sessão válida no localStorage.
    localStorage.setItem('sobra-token', 'token-de-teste');
    localStorage.setItem('sobra-expira-em', String(Date.now() + 60_000));
    localStorage.setItem(
      'sobra-usuario',
      JSON.stringify({ id: '1', nome: 'Teste', email: 'teste@exemplo.com', salarioEmCentavos: 0 }),
    );

    const fixture = TestBed.createComponent(App);
    const roteador = TestBed.inject(Router);
    await roteador.navigateByUrl('/');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.casca-conteudo')).toBeTruthy();

    localStorage.removeItem('sobra-token');
    localStorage.removeItem('sobra-expira-em');
    localStorage.removeItem('sobra-usuario');
  });
});

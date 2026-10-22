import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';
import { gsap } from 'gsap';
import { Eye, EyeOff, LucideAngularModule } from 'lucide-angular';
import { AutenticacaoService } from '../../nucleo/servicos/autenticacao.service';
import { NotificacaoService } from '../../nucleo/servicos/notificacao.service';
import { MENSAGENS, formatarMensagem } from '../../nucleo/mensagens';
import { ErroApi } from '../../nucleo/modelos';
import { REGEX_EMAIL } from '../../compartilhado/utilitarios/regras';
import { CampoErro } from '../../compartilhado/componentes/campo-erro/campo-erro';

// Tela de login. Em telas grandes mostra o painel de marca com as barras animadas.
@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule, CampoErro],
  templateUrl: './entrar.html',
  styleUrl: './entrar.css',
})
export class Entrar implements AfterViewInit, OnDestroy {
  private readonly autenticacao = inject(AutenticacaoService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly roteador = inject(Router);

  protected readonly iconeMostrar = Eye;
  protected readonly iconeOcultar = EyeOff;

  protected readonly enviando = signal(false);
  protected readonly senhaVisivel = signal(false);

  protected readonly mensagensEmail = {
    required: MENSAGENS.campos.obrigatorio,
    pattern: MENSAGENS.campos.email,
  };
  protected readonly mensagensSenha = {
    required: MENSAGENS.campos.obrigatorio,
  };

  protected readonly formulario = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(REGEX_EMAIL)],
    }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  private readonly barras = viewChildren<ElementRef<HTMLElement>>('barraMarca');
  private contexto?: gsap.Context;

  constructor(titulo: Title) {
    titulo.setTitle('Sobra · Entrar');
  }

  ngAfterViewInit(): void {
    const elementos = this.barras().map((referencia) => referencia.nativeElement);
    if (elementos.length === 0) {
      return;
    }
    this.contexto = gsap.context(() => {
      const midia = gsap.matchMedia();
      midia.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(elementos, {
          scaleY: 0,
          transformOrigin: 'bottom',
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
        });
      });
      midia.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(elementos, { scaleY: 1 });
      });
    });
  }

  protected alternarSenhaVisivel(): void {
    this.senhaVisivel.update((valor) => !valor);
  }

  protected entrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valores = this.formulario.getRawValue();
    this.enviando.set(true);
    this.autenticacao.entrar(valores.email, valores.senha).subscribe({
      next: (resposta) => {
        const primeiroNome = resposta.usuario.nome.split(' ')[0];
        this.notificacao.sucesso(formatarMensagem(MENSAGENS.sucesso.login, { primeiroNome }));
        this.roteador.navigateByUrl('/painel');
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);
        this.aplicarErrosDaApi(erro);
      },
    });
  }

  // O toast de erro já vem do interceptor global. Aqui só marcamos o campo certo, se vier erros[].
  private aplicarErrosDaApi(erro: HttpErrorResponse): void {
    const corpo = erro.error as ErroApi | undefined;
    if (!corpo?.erros) {
      return;
    }
    const mapaCampos: Record<string, FormControl> = {
      email: this.formulario.controls.email,
      senha: this.formulario.controls.senha,
    };
    for (const itemErro of corpo.erros) {
      const controle = mapaCampos[itemErro.campo];
      if (!controle) {
        continue;
      }
      controle.setErrors({ ...controle.errors, api: itemErro.mensagem });
      controle.markAsTouched();
    }
  }

  ngOnDestroy(): void {
    this.contexto?.revert();
  }
}

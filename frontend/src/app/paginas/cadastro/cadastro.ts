import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';
import { NgxMaskDirective } from 'ngx-mask';
import { Eye, EyeOff, LucideAngularModule } from 'lucide-angular';
import { AutenticacaoService } from '../../nucleo/servicos/autenticacao.service';
import { NotificacaoService } from '../../nucleo/servicos/notificacao.service';
import { MENSAGENS, formatarMensagem } from '../../nucleo/mensagens';
import { ErroApi } from '../../nucleo/modelos';
import { REGEX_EMAIL } from '../../compartilhado/utilitarios/regras';
import { reaisParaCentavos, formatarBrl } from '../../compartilhado/utilitarios/dinheiro';
import { nomeValidador } from '../../compartilhado/validadores/nome.validador';
import { idadeValidador } from '../../compartilhado/validadores/idade.validador';
import { senhaForteValidador } from '../../compartilhado/validadores/senha-forte.validador';
import { senhasIguaisValidador } from '../../compartilhado/validadores/senhas-iguais.validador';
import { telefoneValidador } from '../../compartilhado/validadores/telefone.validador';
import { cpfValidador } from '../../compartilhado/validadores/cpf.validador';
import { CampoErro } from '../../compartilhado/componentes/campo-erro/campo-erro';
import { RequisitosSenha } from '../../compartilhado/componentes/requisitos-senha/requisitos-senha';

// Texto de ajuda do salário, fora de MENSAGENS porque não é erro nem toast.
const MODELO_SUGESTAO_GUARDAR = 'Sugerimos guardar 30%: {valor}';

// Cadastro em 2 passos: dados pessoais e, depois, contato e renda.
@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule, NgxMaskDirective, CampoErro, RequisitosSenha],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css',
})
export class Cadastro {
  private readonly autenticacao = inject(AutenticacaoService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly roteador = inject(Router);

  protected readonly iconeMostrar = Eye;
  protected readonly iconeOcultar = EyeOff;

  protected readonly passoAtual = signal<1 | 2>(1);
  protected readonly enviando = signal(false);
  protected readonly senhaVisivel = signal(false);
  protected readonly confirmacaoVisivel = signal(false);

  protected readonly mensagensNome = {
    required: MENSAGENS.campos.obrigatorio,
    nome: MENSAGENS.campos.nome,
  };
  protected readonly mensagensDataNascimento = {
    required: MENSAGENS.campos.obrigatorio,
    idade: MENSAGENS.campos.dataNascimento,
  };
  protected readonly mensagensEmail = {
    required: MENSAGENS.campos.obrigatorio,
    pattern: MENSAGENS.campos.email,
    maxlength: MENSAGENS.campos.email,
  };
  protected readonly mensagensSenha = {
    required: MENSAGENS.campos.obrigatorio,
    senhaForte: MENSAGENS.campos.senha,
  };
  protected readonly mensagensConfirmacaoSenha = {
    required: MENSAGENS.campos.obrigatorio,
    senhasDiferentes: MENSAGENS.campos.confirmacaoSenha,
  };
  protected readonly mensagensTelefone = {
    required: MENSAGENS.campos.obrigatorio,
    telefone: MENSAGENS.campos.telefone,
  };
  protected readonly mensagensCpf = {
    required: MENSAGENS.campos.obrigatorio,
    cpf: MENSAGENS.campos.cpf,
  };
  protected readonly mensagensSalario = {
    required: MENSAGENS.campos.obrigatorio,
    min: MENSAGENS.campos.salario,
  };

  protected readonly formulario = new FormGroup({
    dadosPessoais: new FormGroup(
      {
        nome: new FormControl('', { nonNullable: true, validators: [Validators.required, nomeValidador] }),
        dataNascimento: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, idadeValidador(16, 120)],
        }),
        email: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.pattern(REGEX_EMAIL), Validators.maxLength(150)],
        }),
        senha: new FormControl('', { nonNullable: true, validators: [Validators.required, senhaForteValidador] }),
        confirmacaoSenha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      },
      { validators: senhasIguaisValidador('senha', 'confirmacaoSenha') },
    ),
    contatoRenda: new FormGroup({
      telefone: new FormControl('', { nonNullable: true, validators: [Validators.required, telefoneValidador] }),
      cpf: new FormControl('', { nonNullable: true, validators: [Validators.required, cpfValidador] }),
      salario: new FormControl<number | null>(null, { validators: [Validators.required, Validators.min(0.01)] }),
    }),
  });

  // Atualizado a cada dígito do salário, para o computed da sugestão de 30%.
  private readonly salarioDigitado = signal<number | string | null>(null);

  protected readonly textoSugestaoGuardar = computed(() => {
    const valorDigitado = Number(this.salarioDigitado());
    if (!valorDigitado || isNaN(valorDigitado)) {
      return '';
    }
    const centavos = reaisParaCentavos(valorDigitado);
    const trintaPorCento = Math.round(centavos * 0.3);
    return formatarMensagem(MODELO_SUGESTAO_GUARDAR, { valor: formatarBrl(trintaPorCento) });
  });

  constructor(titulo: Title) {
    titulo.setTitle('Sobra · Cadastro');
    this.formulario.controls.contatoRenda.controls.salario.valueChanges.subscribe((valor) => {
      this.salarioDigitado.set(valor);
    });
    this.sincronizarErroSenhasDiferentes();
    this.observarLimpezaDeErroApi(this.formulario.controls.dadosPessoais.controls.nome);
    this.observarLimpezaDeErroApi(this.formulario.controls.dadosPessoais.controls.dataNascimento);
    this.observarLimpezaDeErroApi(this.formulario.controls.dadosPessoais.controls.email);
    this.observarLimpezaDeErroApi(this.formulario.controls.dadosPessoais.controls.senha);
    this.observarLimpezaDeErroApi(this.formulario.controls.contatoRenda.controls.telefone);
    this.observarLimpezaDeErroApi(this.formulario.controls.contatoRenda.controls.cpf);
    this.observarLimpezaDeErroApi(this.formulario.controls.contatoRenda.controls.salario);
  }

  protected alternarSenhaVisivel(): void {
    this.senhaVisivel.update((valor) => !valor);
  }

  protected alternarConfirmacaoVisivel(): void {
    this.confirmacaoVisivel.update((valor) => !valor);
  }

  // O Enter dentro de um input sempre dispara o submit do form: decide avançar ou enviar.
  protected aoSubmeter(): void {
    if (this.passoAtual() === 1) {
      this.avancar();
      return;
    }
    this.enviar();
  }

  protected avancar(): void {
    const grupo = this.formulario.controls.dadosPessoais;
    if (grupo.invalid) {
      grupo.markAllAsTouched();
      return;
    }
    this.passoAtual.set(2);
  }

  protected voltar(): void {
    this.passoAtual.set(1);
  }

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const pessoais = this.formulario.controls.dadosPessoais.getRawValue();
    const contato = this.formulario.controls.contatoRenda.getRawValue();
    this.enviando.set(true);
    this.autenticacao
      .cadastrar({
        nome: pessoais.nome,
        dataNascimento: pessoais.dataNascimento,
        email: pessoais.email,
        senha: pessoais.senha,
        telefone: contato.telefone,
        cpf: contato.cpf,
        salarioEmCentavos: reaisParaCentavos(Number(contato.salario)),
      })
      .subscribe({
        next: (resposta) => {
          const primeiroNome = resposta.usuario.nome.split(' ')[0];
          this.notificacao.sucesso(formatarMensagem(MENSAGENS.sucesso.cadastro, { primeiroNome }));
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
      nome: this.formulario.controls.dadosPessoais.controls.nome,
      dataNascimento: this.formulario.controls.dadosPessoais.controls.dataNascimento,
      email: this.formulario.controls.dadosPessoais.controls.email,
      senha: this.formulario.controls.dadosPessoais.controls.senha,
      telefone: this.formulario.controls.contatoRenda.controls.telefone,
      cpf: this.formulario.controls.contatoRenda.controls.cpf,
      salarioEmCentavos: this.formulario.controls.contatoRenda.controls.salario,
    };
    let voltarParaPasso1 = false;
    for (const itemErro of corpo.erros) {
      const controle = mapaCampos[itemErro.campo];
      if (!controle) {
        continue;
      }
      controle.setErrors({ ...controle.errors, api: itemErro.mensagem });
      controle.markAsTouched();
      if (this.formulario.controls.dadosPessoais.contains(itemErro.campo)) {
        voltarParaPasso1 = true;
      }
    }
    // Se o erro veio de um campo do passo 1, volta para lá para o usuário ver a mensagem.
    if (voltarParaPasso1) {
      this.passoAtual.set(1);
    }
  }

  // O validador cruzado mora no grupo "dadosPessoais", mas o usuário olha para o campo de
  // confirmação. Esta função copia o erro para lá, para o <app-campo-erro> de sempre funcionar.
  private sincronizarErroSenhasDiferentes(): void {
    const grupoPessoais = this.formulario.controls.dadosPessoais;
    const confirmacaoControle = grupoPessoais.controls.confirmacaoSenha;
    grupoPessoais.statusChanges.subscribe(() => {
      const grupoTemErro = grupoPessoais.hasError('senhasDiferentes');
      const controleTemErro = confirmacaoControle.hasError('senhasDiferentes');
      if (grupoTemErro && !controleTemErro) {
        confirmacaoControle.setErrors({ ...confirmacaoControle.errors, senhasDiferentes: true });
      } else if (!grupoTemErro && controleTemErro) {
        const errosRestantes = { ...confirmacaoControle.errors };
        delete errosRestantes['senhasDiferentes'];
        if (Object.keys(errosRestantes).length === 0) {
          confirmacaoControle.setErrors(null);
        } else {
          confirmacaoControle.setErrors(errosRestantes);
        }
      }
    });
  }

  // Limpa o erro vindo da API assim que o usuário mexe de novo no campo.
  private observarLimpezaDeErroApi(controle: AbstractControl): void {
    controle.valueChanges.subscribe(() => {
      if (!controle.hasError('api')) {
        return;
      }
      const errosRestantes = { ...controle.errors };
      delete errosRestantes['api'];
      if (Object.keys(errosRestantes).length === 0) {
        controle.setErrors(null);
      } else {
        controle.setErrors(errosRestantes);
      }
    });
  }
}

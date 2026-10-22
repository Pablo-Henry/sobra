import { Component, effect, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxMaskDirective } from 'ngx-mask';
import { LucideAngularModule, X } from 'lucide-angular';
import { MetasService } from '../../../nucleo/servicos/metas.service';
import { ConfirmacaoService, OpcoesConfirmacao } from '../../../nucleo/servicos/confirmacao.service';
import { Meta } from '../../../nucleo/modelos';
import { MENSAGENS } from '../../../nucleo/mensagens';
import { formatarBrl, reaisParaCentavos } from '../../../compartilhado/utilitarios/dinheiro';
import { textoLivreValidador } from '../../../compartilhado/validadores/texto-livre.validador';
import { prazoMetaValidador } from '../../../compartilhado/validadores/prazo-meta.validador';
import { CampoErro } from '../../../compartilhado/componentes/campo-erro/campo-erro';

// Modal (dialog nativo) de criar/editar/substituir a meta mensal.
@Component({
  selector: 'app-formulario-meta',
  imports: [ReactiveFormsModule, NgxMaskDirective, LucideAngularModule, CampoErro],
  templateUrl: './formulario-meta.html',
  styleUrl: './formulario-meta.css',
})
export class FormularioMeta {
  private readonly metasService = inject(MetasService);
  private readonly confirmacao = inject(ConfirmacaoService);

  private readonly elementoDialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly iconeFechar = X;
  protected readonly aberto = signal(false);
  protected readonly enviando = signal(false);
  private metaAoAbrir: Meta | null = null;

  readonly salvo = output<Meta>();

  protected readonly mensagensNome = {
    required: MENSAGENS.campos.obrigatorio,
    textoLivre: MENSAGENS.campos.nomeMeta,
  };
  protected readonly mensagensValorAlvo = {
    required: MENSAGENS.campos.obrigatorio,
    min: MENSAGENS.campos.valor,
  };
  protected readonly mensagensPrazo = {
    prazoMeta: MENSAGENS.campos.prazoMeta,
  };

  protected readonly formulario = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, textoLivreValidador(2, 60)] }),
    valorAlvo: new FormControl<number | null>(null, { validators: [Validators.required, Validators.min(0.01)] }),
    prazo: new FormControl<string | null>(null, { validators: [prazoMetaValidador] }),
  });

  constructor() {
    effect(() => {
      const dialogo = this.elementoDialogo().nativeElement;
      if (this.aberto()) {
        if (!dialogo.open) {
          dialogo.showModal();
        }
      } else if (dialogo.open) {
        dialogo.close();
      }
    });
  }

  abrir(metaAtual: Meta | null): void {
    this.metaAoAbrir = metaAtual;
    if (metaAtual) {
      this.formulario.reset({
        nome: metaAtual.nome,
        valorAlvo: metaAtual.valorAlvoEmCentavos / 100,
        prazo: metaAtual.prazo,
      });
    } else {
      this.formulario.reset({ nome: '', valorAlvo: null, prazo: null });
    }
    this.aberto.set(true);
  }

  protected aoCancelarNativo(evento: Event): void {
    evento.preventDefault();
    this.pedirFechamento();
  }

  protected async pedirFechamento(): Promise<void> {
    if (!this.formulario.dirty) {
      this.aberto.set(false);
      return;
    }
    const confirmado = await this.confirmarComDialogoFechado({
      titulo: 'Descartar alterações?',
      mensagem: 'As informações que você preencheu serão perdidas.',
      textoBotao: 'Descartar',
      destrutiva: true,
    });
    if (confirmado) {
      this.aberto.set(false);
    }
  }

  // O <dialog> nativo vive na "top layer" do navegador, por cima de qualquer outro elemento.
  // Por isso fechamos o modal antes de abrir a confirmação do SweetAlert2, senão ela ficaria escondida atrás dele.
  private async confirmarComDialogoFechado(opcoes: OpcoesConfirmacao): Promise<boolean> {
    const dialogo = this.elementoDialogo().nativeElement;
    dialogo.close();
    const confirmado = await this.confirmacao.confirmar(opcoes);
    if (!confirmado) {
      dialogo.showModal();
    }
    return confirmado;
  }

  protected async salvar(): Promise<void> {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valores = this.formulario.getRawValue();
    const nome = valores.nome.trim();
    const valorAlvoEmCentavos = reaisParaCentavos(Number(valores.valorAlvo));
    let confirmado = false;
    if (this.metaAoAbrir) {
      confirmado = await this.confirmarComDialogoFechado({
        titulo: 'Substituir meta atual?',
        mensagem: `A meta "${this.metaAoAbrir.nome}" será trocada e o progresso recomeça.`,
        textoBotao: 'Substituir',
      });
    } else {
      let mensagem = `${nome}: ${formatarBrl(valorAlvoEmCentavos)}`;
      if (valores.prazo) {
        mensagem = `${mensagem} até ${this.formatarData(valores.prazo)}`;
      }
      mensagem = `${mensagem}.`;
      confirmado = await this.confirmarComDialogoFechado({
        titulo: 'Salvar meta?',
        mensagem,
        textoBotao: 'Salvar meta',
      });
    }
    if (!confirmado) {
      return;
    }
    this.enviando.set(true);
    this.metasService.salvar({ nome, valorAlvoEmCentavos, prazo: valores.prazo }).subscribe({
      next: (meta) => {
        this.enviando.set(false);
        this.aberto.set(false);
        this.salvo.emit(meta);
      },
      error: () => {
        this.enviando.set(false);
        this.elementoDialogo().nativeElement.showModal();
      },
    });
  }

  private formatarData(data: string): string {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }
}

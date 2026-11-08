import { Component, effect, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { NgxMaskDirective } from 'ngx-mask';
import { LucideAngularModule, X } from 'lucide-angular';
import { MetasService } from '../../../nucleo/servicos/metas.service';
import { ConfirmacaoService } from '../../../nucleo/servicos/confirmacao.service';
import { AporteMetaResposta, ErroApi, Meta } from '../../../nucleo/modelos';
import { MENSAGENS, formatarMensagem } from '../../../nucleo/mensagens';
import { formatarBrl, reaisParaCentavos } from '../../../compartilhado/utilitarios/dinheiro';
import { CampoErro } from '../../../compartilhado/componentes/campo-erro/campo-erro';

// Modal (dialog nativo) para retirar um valor já acumulado na meta (POST /metas/retirada).
@Component({
  selector: 'app-formulario-retirada-meta',
  imports: [ReactiveFormsModule, NgxMaskDirective, LucideAngularModule, CampoErro],
  templateUrl: './formulario-retirada-meta.html',
  styleUrl: './formulario-retirada-meta.css',
})
export class FormularioRetiradaMeta {
  private readonly metasService = inject(MetasService);
  private readonly confirmacao = inject(ConfirmacaoService);

  private readonly elementoDialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly iconeFechar = X;
  protected readonly aberto = signal(false);
  protected readonly enviando = signal(false);
  private metaAoAbrir: Meta | null = null;

  readonly retirado = output<AporteMetaResposta>();

  protected readonly mensagensValor = {
    required: MENSAGENS.campos.obrigatorio,
    min: MENSAGENS.campos.valor,
    max: MENSAGENS.campos.valor,
  };

  protected readonly formulario = new FormGroup({
    valor: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01), Validators.max(10000000)],
    }),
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

  // O máximo que dá para retirar é o que já está guardado na meta agora.
  abrir(metaAtual: Meta): void {
    this.metaAoAbrir = metaAtual;
    this.formulario.controls.valor.setValidators([
      Validators.required,
      Validators.min(0.01),
      Validators.max(metaAtual.valorAcumuladoEmCentavos / 100),
    ]);
    this.formulario.reset({ valor: null });
    this.aberto.set(true);
  }

  protected aoCancelarNativo(evento: Event): void {
    evento.preventDefault();
    this.pedirFechamento();
  }

  protected pedirFechamento(): void {
    this.aberto.set(false);
  }

  protected async retirar(): Promise<void> {
    if (this.formulario.invalid || !this.metaAoAbrir) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valores = this.formulario.getRawValue();
    const valorEmCentavos = reaisParaCentavos(Number(valores.valor));
    const dialogo = this.elementoDialogo().nativeElement;
    dialogo.close();
    const confirmado = await this.confirmacao.confirmar({
      titulo: MENSAGENS.confirmacoes.tituloRetirarValorMeta,
      mensagem: formatarMensagem(MENSAGENS.confirmacoes.mensagemRetirarValorMeta, {
        valor: formatarBrl(valorEmCentavos),
        nomeMeta: this.metaAoAbrir.nome,
      }),
      textoBotao: 'Retirar',
    });
    if (!confirmado) {
      dialogo.showModal();
      return;
    }
    this.enviando.set(true);
    this.metasService.retirar(valorEmCentavos).subscribe({
      next: (resposta) => {
        this.enviando.set(false);
        this.aberto.set(false);
        this.retirado.emit(resposta);
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);
        dialogo.showModal();
        this.aplicarErroDaApi(erro);
      },
    });
  }

  // Se a API recusou por ultrapassar o valor guardado na meta, mostra a mensagem dela no campo.
  private aplicarErroDaApi(erro: HttpErrorResponse): void {
    const corpo = erro.error as ErroApi | undefined;
    const primeiroErro = corpo?.erros?.[0];
    if (!primeiroErro) {
      return;
    }
    this.formulario.controls.valor.setErrors({ api: primeiroErro.mensagem });
    this.formulario.controls.valor.markAsTouched();
  }
}

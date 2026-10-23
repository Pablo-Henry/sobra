import { Component, effect, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxMaskDirective } from 'ngx-mask';
import { LucideAngularModule, X } from 'lucide-angular';
import { MetasService } from '../../../nucleo/servicos/metas.service';
import { ConfirmacaoService } from '../../../nucleo/servicos/confirmacao.service';
import { AporteMetaResposta, Meta } from '../../../nucleo/modelos';
import { MENSAGENS, formatarMensagem } from '../../../nucleo/mensagens';
import { formatarBrl, reaisParaCentavos } from '../../../compartilhado/utilitarios/dinheiro';
import { CampoErro } from '../../../compartilhado/componentes/campo-erro/campo-erro';

// Modal (dialog nativo) para guardar um valor manual na meta (POST /metas/aporte).
@Component({
  selector: 'app-formulario-aporte-meta',
  imports: [ReactiveFormsModule, NgxMaskDirective, LucideAngularModule, CampoErro],
  templateUrl: './formulario-aporte-meta.html',
  styleUrl: './formulario-aporte-meta.css',
})
export class FormularioAporteMeta {
  private readonly metasService = inject(MetasService);
  private readonly confirmacao = inject(ConfirmacaoService);

  private readonly elementoDialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly iconeFechar = X;
  protected readonly aberto = signal(false);
  protected readonly enviando = signal(false);
  private metaAoAbrir: Meta | null = null;

  readonly aportado = output<AporteMetaResposta>();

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

  abrir(metaAtual: Meta): void {
    this.metaAoAbrir = metaAtual;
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

  protected async guardar(): Promise<void> {
    if (this.formulario.invalid || !this.metaAoAbrir) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valores = this.formulario.getRawValue();
    const valorEmCentavos = reaisParaCentavos(Number(valores.valor));
    const dialogo = this.elementoDialogo().nativeElement;
    dialogo.close();
    const confirmado = await this.confirmacao.confirmar({
      titulo: MENSAGENS.confirmacoes.tituloGuardarValorMeta,
      mensagem: formatarMensagem(MENSAGENS.confirmacoes.mensagemGuardarValorMeta, {
        valor: formatarBrl(valorEmCentavos),
        nomeMeta: this.metaAoAbrir.nome,
      }),
      textoBotao: 'Guardar',
    });
    if (!confirmado) {
      dialogo.showModal();
      return;
    }
    this.enviando.set(true);
    this.metasService.aportar(valorEmCentavos).subscribe({
      next: (resposta) => {
        this.enviando.set(false);
        this.aberto.set(false);
        this.aportado.emit(resposta);
      },
      error: () => {
        this.enviando.set(false);
        dialogo.showModal();
      },
    });
  }
}

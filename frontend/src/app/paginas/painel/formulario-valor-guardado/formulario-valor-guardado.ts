import { Component, computed, effect, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { NgxMaskDirective } from 'ngx-mask';
import { LucideAngularModule, X } from 'lucide-angular';
import { ResumosService } from '../../../nucleo/servicos/resumos.service';
import { ConfirmacaoService } from '../../../nucleo/servicos/confirmacao.service';
import { ErroApi, ResumoMensal } from '../../../nucleo/modelos';
import { MENSAGENS, formatarMensagem } from '../../../nucleo/mensagens';
import { formatarBrl, reaisParaCentavos } from '../../../compartilhado/utilitarios/dinheiro';
import { CampoErro } from '../../../compartilhado/componentes/campo-erro/campo-erro';

// Modal (dialog nativo) para registrar/editar o valor guardado do mês (PUT /resumos/mensal/guardado).
// Diferente do aporte da meta: aqui o valor é único por mês e SEMPRE substitui o anterior.
@Component({
  selector: 'app-formulario-valor-guardado',
  imports: [ReactiveFormsModule, NgxMaskDirective, LucideAngularModule, CampoErro],
  templateUrl: './formulario-valor-guardado.html',
  styleUrl: './formulario-valor-guardado.css',
})
export class FormularioValorGuardado {
  private readonly resumosService = inject(ResumosService);
  private readonly confirmacao = inject(ConfirmacaoService);

  private readonly elementoDialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly iconeFechar = X;
  protected readonly aberto = signal(false);
  protected readonly enviando = signal(false);
  private readonly resumoAoAbrir = signal<ResumoMensal | null>(null);

  // Título muda conforme já existir ou não um valor registrado neste mês.
  protected readonly titulo = computed(() => {
    const resumo = this.resumoAoAbrir();
    if (resumo && resumo.valorGuardadoEmCentavos > 0) {
      return 'Editar valor guardado';
    }
    return 'Registrar valor guardado';
  });

  readonly atualizado = output<ResumoMensal>();

  protected readonly mensagensValor = {
    required: MENSAGENS.campos.obrigatorio,
    min: MENSAGENS.campos.valor,
    max: MENSAGENS.campos.valor,
  };

  protected readonly formulario = new FormGroup({
    valor: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0), Validators.max(10000000)],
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

  // Pré-preenche com o valor já registrado no mês, para deixar claro que é uma edição/correção.
  abrir(resumoAtual: ResumoMensal): void {
    this.resumoAoAbrir.set(resumoAtual);
    if (resumoAtual.valorGuardadoEmCentavos > 0) {
      this.formulario.reset({ valor: resumoAtual.valorGuardadoEmCentavos / 100 });
    } else {
      this.formulario.reset({ valor: null });
    }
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
    const resumoAtual = this.resumoAoAbrir();
    if (this.formulario.invalid || !resumoAtual) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valores = this.formulario.getRawValue();
    const valorEmCentavos = reaisParaCentavos(Number(valores.valor));
    const dialogo = this.elementoDialogo().nativeElement;
    dialogo.close();
    const confirmado = await this.confirmacao.confirmar({
      titulo: MENSAGENS.confirmacoes.tituloAtualizarValorGuardado,
      mensagem: formatarMensagem(MENSAGENS.confirmacoes.mensagemAtualizarValorGuardado, {
        valor: formatarBrl(valorEmCentavos),
      }),
      textoBotao: 'Atualizar',
    });
    if (!confirmado) {
      dialogo.showModal();
      return;
    }
    this.enviando.set(true);
    this.resumosService.registrarValorGuardado(resumoAtual.mes, resumoAtual.ano, valorEmCentavos).subscribe({
      next: (resumoAtualizado) => {
        this.enviando.set(false);
        this.aberto.set(false);
        this.atualizado.emit(resumoAtualizado);
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);
        dialogo.showModal();
        this.aplicarErroDaApi(erro);
      },
    });
  }

  // Se a API recusou por ultrapassar a sobra do mês, mostra a mensagem dela no campo.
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

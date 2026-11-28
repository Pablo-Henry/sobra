import { Component, input, output } from '@angular/core';
import { CircleAlert, Inbox, LucideAngularModule, Pencil, Plus, Trash2 } from 'lucide-angular';
import { Lancamento, TipoLancamento } from '../../../nucleo/modelos';
import { MoedaBrlPipe } from '../../../compartilhado/pipes/moeda-brl.pipe';
import { EstadoVazio } from '../../../compartilhado/componentes/estado-vazio/estado-vazio';
import { obterIconeCategoria } from '../../../compartilhado/utilitarios/icone-categoria';

export type EstadoLista = 'carregando' | 'pronto' | 'vazio' | 'erro';

// Tabela (>= md) e cards (mobile) dos lançamentos do mês, com paginação "Carregar mais".
@Component({
  selector: 'app-lista-lancamentos',
  imports: [LucideAngularModule, MoedaBrlPipe, EstadoVazio],
  templateUrl: './lista-lancamentos.html',
  styleUrl: './lista-lancamentos.css',
})
export class ListaLancamentos {
  readonly itens = input.required<Lancamento[]>();
  readonly estado = input.required<EstadoLista>();
  readonly tipo = input.required<TipoLancamento>();
  readonly rotuloMes = input.required<string>();
  readonly podeCarregarMais = input(false);
  readonly carregandoMais = input(false);

  readonly editar = output<Lancamento>();
  readonly excluir = output<Lancamento>();
  readonly carregarMais = output<void>();
  readonly tentarNovamente = output<void>();
  readonly registrarPrimeiro = output<void>();

  protected readonly iconePencil = Pencil;
  protected readonly iconeTrash = Trash2;
  protected readonly iconeVazio = Inbox;
  protected readonly iconeErro = CircleAlert;
  protected readonly iconeNovo = Plus;

  protected obterIcone = obterIconeCategoria;

  // Texto do estado vazio muda conforme o tipo que está sendo olhado.
  protected tituloVazio(): string {
    if (this.tipo() === 'ENTRADA') {
      return 'Nenhuma entrada ainda';
    }
    return 'Nenhuma saída ainda';
  }

  protected textoVazio(): string {
    let nomeTipo = 'saída';
    if (this.tipo() === 'ENTRADA') {
      nomeTipo = 'entrada';
    }
    return `Nenhuma ${nomeTipo} em ${this.rotuloMes()}. Que tal registrar a primeira?`;
  }

  // Lançamento pode não ter data da compra preenchida (ela agora é opcional).
  protected formatarData(data: string | null): string {
    if (!data) {
      return '—';
    }
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }
}

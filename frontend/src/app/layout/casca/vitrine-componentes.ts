import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, PiggyBank, Target, TrendingDown, TrendingUp } from 'lucide-angular';
import { CartaoResumo } from '../../compartilhado/componentes/cartao-resumo/cartao-resumo';
import { AnelProgresso } from '../../compartilhado/componentes/anel-progresso/anel-progresso';
import { SeletorMes } from '../../compartilhado/componentes/seletor-mes/seletor-mes';
import { EstadoVazio } from '../../compartilhado/componentes/estado-vazio/estado-vazio';
import { CampoErro } from '../../compartilhado/componentes/campo-erro/campo-erro';
import { RequisitosSenha } from '../../compartilhado/componentes/requisitos-senha/requisitos-senha';
import { ToggleSegmentado } from '../../compartilhado/componentes/toggle-segmentado/toggle-segmentado';

// Vitrine TEMPORÁRIA só para validar visualmente os componentes compartilhados da Tarefa 14.
// Será substituída pelo Painel de verdade na Tarefa 16.
@Component({
  selector: 'app-vitrine-componentes',
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    CartaoResumo,
    AnelProgresso,
    SeletorMes,
    EstadoVazio,
    CampoErro,
    RequisitosSenha,
    ToggleSegmentado,
  ],
  templateUrl: './vitrine-componentes.html',
  styleUrl: './vitrine-componentes.css',
})
export class VitrineComponentes {
  protected readonly iconeEntrada = TrendingUp;
  protected readonly iconeSaida = TrendingDown;
  protected readonly iconeSobra = PiggyBank;
  protected readonly iconeMeta = Target;

  protected readonly mes = signal(10);
  protected readonly ano = signal(2026);

  protected readonly opcoesToggle = [
    { valor: 'entradas', rotulo: 'Entradas' },
    { valor: 'saidas', rotulo: 'Saídas' },
  ];
  protected readonly toggleAtivo = signal('entradas');

  protected readonly controleSenha = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  protected readonly senhaDigitada = signal('');

  // Simula o usuário navegando entre os meses do seletor.
  mudarMes(valor: { mes: number; ano: number }): void {
    this.mes.set(valor.mes);
    this.ano.set(valor.ano);
  }

  // Acompanha o texto da senha para alimentar a lista de requisitos em tempo real.
  acompanharSenha(): void {
    this.senhaDigitada.set(this.controleSenha.value);
  }
}

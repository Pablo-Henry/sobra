import { Component } from '@angular/core';
import { AlternadorTema } from '../../compartilhado/componentes/alternador-tema/alternador-tema';

// Cabeçalho fixo do topo, visível só no mobile (a barra lateral assume no desktop).
@Component({
  selector: 'app-cabecalho',
  imports: [AlternadorTema],
  templateUrl: './cabecalho.html',
  styleUrl: './cabecalho.css',
})
export class Cabecalho {}

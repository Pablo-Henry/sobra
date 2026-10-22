import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Cabecalho } from '../cabecalho/cabecalho';
import { BarraLateral } from '../barra-lateral/barra-lateral';
import { NavegacaoInferior } from '../navegacao-inferior/navegacao-inferior';

// Casca da área autenticada: cabeçalho e navegação inferior no mobile, barra lateral no desktop.
@Component({
  selector: 'app-casca',
  imports: [RouterOutlet, Cabecalho, BarraLateral, NavegacaoInferior],
  templateUrl: './casca.html',
  styleUrl: './casca.css',
})
export class Casca {}

import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ITENS_NAVEGACAO } from '../casca/itens-navegacao';

// Navegação fixa no rodapé do mobile, some a partir de lg (a barra lateral assume).
@Component({
  selector: 'app-navegacao-inferior',
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './navegacao-inferior.html',
  styleUrl: './navegacao-inferior.css',
})
export class NavegacaoInferior {
  protected readonly itens = ITENS_NAVEGACAO;
}

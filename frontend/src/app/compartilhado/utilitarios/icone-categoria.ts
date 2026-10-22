import {
  Briefcase,
  Bus,
  Circle,
  CircleEllipsis,
  CirclePlus,
  GraduationCap,
  HeartPulse,
  House,
  LucideIconData,
  PartyPopper,
  Receipt,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-angular';

// Liga o nome do ícone que vem da API (seed de categorias) ao ícone do Lucide.
const MAPA_ICONES: Record<string, LucideIconData> = {
  wallet: Wallet,
  briefcase: Briefcase,
  'trending-up': TrendingUp,
  'plus-circle': CirclePlus,
  house: House,
  utensils: Utensils,
  bus: Bus,
  'heart-pulse': HeartPulse,
  'party-popper': PartyPopper,
  'graduation-cap': GraduationCap,
  receipt: Receipt,
  'circle-ellipsis': CircleEllipsis,
};

// Se o nome não estiver mapeado (ex: categoria futura), mostra um círculo simples.
export function obterIconeCategoria(nome: string): LucideIconData {
  return MAPA_ICONES[nome] ?? Circle;
}

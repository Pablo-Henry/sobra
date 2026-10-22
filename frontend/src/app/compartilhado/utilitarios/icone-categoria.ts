import {
  Baby,
  Briefcase,
  Bus,
  Car,
  Circle,
  CircleEllipsis,
  CirclePlus,
  Coffee,
  Dumbbell,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  LucideIconData,
  PartyPopper,
  PawPrint,
  PiggyBank,
  Plane,
  Receipt,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-angular';

// Liga o nome do ícone que vem da API (seed ou categoria própria) ao ícone do Lucide.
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
  'paw-print': PawPrint,
  'shopping-bag': ShoppingBag,
  gift: Gift,
  plane: Plane,
  dumbbell: Dumbbell,
  baby: Baby,
  car: Car,
  smartphone: Smartphone,
  coffee: Coffee,
  'piggy-bank': PiggyBank,
};

// Se o nome não estiver mapeado (ex: categoria futura), mostra um círculo simples.
export function obterIconeCategoria(nome: string): LucideIconData {
  return MAPA_ICONES[nome] ?? Circle;
}

// Opções fixas de ícone ao criar uma categoria própria (§13.5).
export const ICONES_CATEGORIA_PROPRIA: { valor: string; rotulo: string }[] = [
  { valor: 'paw-print', rotulo: 'Pet' },
  { valor: 'shopping-bag', rotulo: 'Compras' },
  { valor: 'gift', rotulo: 'Presente' },
  { valor: 'plane', rotulo: 'Viagem' },
  { valor: 'dumbbell', rotulo: 'Academia' },
  { valor: 'baby', rotulo: 'Bebê' },
  { valor: 'car', rotulo: 'Carro' },
  { valor: 'smartphone', rotulo: 'Eletrônicos' },
  { valor: 'coffee', rotulo: 'Café' },
  { valor: 'piggy-bank', rotulo: 'Economia' },
];

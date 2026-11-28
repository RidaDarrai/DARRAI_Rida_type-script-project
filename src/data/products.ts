import type { Product } from '../types';

/**
 * `as const satisfies` keeps literal values (so categories stay narrow) while
 * still checking that every object matches the Product interface.
 */
export const products = [
  {
    id: 'lampe-nomade',
    name: 'Lampe nomade',
    description: 'Une lumière douce et sans fil, de la lecture au dîner.',
    price: 49,
    category: 'maison',
    emoji: '💡',
    tint: '#f6e4c4',
  },
  {
    id: 'carnet-ligne',
    name: 'Carnet ligné',
    description: 'Papier épais, couverture rigide et dos plat pour écrire à plat.',
    price: 12.5,
    category: 'bureau',
    emoji: '📓',
    tint: '#dfe8e2',
  },
  {
    id: 'tasse-gres',
    name: 'Tasse en grès',
    description: 'Une céramique mate et chaleureuse pour le café du matin.',
    price: 18,
    category: 'maison',
    emoji: '☕',
    tint: '#e8ddd2',
  },
  {
    id: 'sac-toile',
    name: 'Sac en toile',
    description: 'Toile durable, bandoulière réglable et poche intérieure.',
    price: 39.9,
    category: 'accessoires',
    emoji: '👜',
    tint: '#e6e0d3',
  },
  {
    id: 'clavier-mecanique',
    name: 'Clavier mécanique',
    description: 'Frappe nette et silencieuse pour les longues sessions de travail.',
    price: 89,
    category: 'bureau',
    emoji: '⌨️',
    tint: '#dce5ef',
  },
  {
    id: 'plaid-laine',
    name: 'Plaid de laine',
    description: 'Tissage souple et chaud, parfait pour le canapé ou le balcon.',
    price: 65,
    category: 'maison',
    emoji: '🧣',
    tint: '#efdcd8',
  },
] as const satisfies readonly Product[];

export const categoryLabels: Record<Product['category'], string> = {
  maison: 'Maison',
  bureau: 'Bureau',
  accessoires: 'Accessoires',
};

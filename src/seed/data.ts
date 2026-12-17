import type { Shape } from './images'

/** Neutral sample content. Nothing here is a real brand, product, customer or claim. */

export const categories = [
  { title: 'Soin du visage', wall: '#e8efcb' },
  { title: 'Maquillage', wall: '#f0dfd8' },
  { title: 'Cheveux', wall: '#e3e0ea' },
  { title: 'Parfums', wall: '#efe6d3' },
  { title: 'Corps', wall: '#dce7e2' },
]

export const brands = ['Marque A', 'Marque B', 'Marque C', 'Marque D']
export const concerns = ['Sécheresse', 'Éclat', 'Imperfections', 'Sensibilité']
export const skinTypes = ['Normale', 'Sèche', 'Mixte', 'Grasse', 'Sensible']
export const badges = ['Nouveau', 'Meilleure vente', 'Offre limitée']
export const trustIcons = [
  { icon: 'truck', title: 'Paiement à la livraison' },
  { icon: 'drop', title: 'Texture légère' },
  { icon: 'heart', title: 'Usage quotidien' },
  { icon: 'check', title: 'Format pratique' },
] as const

type Offer = { compareAt?: number; price: number; stock: number }

export type SeedProduct = {
  badge?: string
  body: string
  brand: string
  cap: string
  category: string
  concerns: string[]
  featured?: boolean
  gift?: boolean
  /** Ratings of the sample reviews. */
  ratings: number[]
  shape: Shape
  skinTypes: string[]
  title: string
} & ({ offer: Offer } | { sizes: Record<string, Offer> })

/** Prices in dirhams. */
export const products: SeedProduct[] = [
  {
    title: 'Gel nettoyant doux',
    badge: 'Meilleure vente',
    body: '#cfdcc0',
    brand: 'Marque A',
    cap: '#41324d',
    category: 'Soin du visage',
    concerns: ['Imperfections', 'Sensibilité'],
    featured: true,
    ratings: [5, 5, 4, 5],
    shape: 'pump',
    sizes: {
      '100 ml': { price: 95, stock: 24 },
      '200 ml': { compareAt: 170, price: 149, stock: 18 },
    },
    skinTypes: ['Mixte', 'Grasse', 'Normale'],
  },
  {
    title: 'Sérum hydratant',
    badge: 'Nouveau',
    body: '#6d5a52',
    brand: 'Marque B',
    cap: '#2d2730',
    category: 'Soin du visage',
    concerns: ['Sécheresse', 'Éclat'],
    featured: true,
    ratings: [5, 4],
    shape: 'dropper',
    sizes: { '30 ml': { price: 189, stock: 15 }, '50 ml': { price: 259, stock: 9 } },
    skinTypes: ['Sèche', 'Normale', 'Sensible'],
  },
  {
    title: 'Crème de jour légère',
    body: '#f1e3d3',
    brand: 'Marque A',
    cap: '#c9ad8d',
    category: 'Soin du visage',
    concerns: ['Sécheresse'],
    featured: true,
    offer: { compareAt: 220, price: 176, stock: 30 },
    ratings: [4, 4, 5],
    shape: 'jar',
    skinTypes: ['Normale', 'Mixte'],
  },
  {
    title: 'Lotion tonique à l’eau florale',
    body: '#b9cfdd',
    brand: 'Marque C',
    cap: '#f2f2ef',
    category: 'Soin du visage',
    concerns: ['Éclat', 'Sensibilité'],
    offer: { price: 110, stock: 0 },
    ratings: [3, 4],
    shape: 'bottle',
    skinTypes: ['Sensible', 'Sèche'],
  },
  {
    title: 'Fond de teint fluide',
    badge: 'Offre limitée',
    body: '#d8b08c',
    brand: 'Marque D',
    cap: '#2d2730',
    category: 'Maquillage',
    concerns: ['Éclat'],
    featured: true,
    offer: { compareAt: 250, price: 199, stock: 12 },
    ratings: [5, 4, 4],
    shape: 'dropper',
    skinTypes: ['Normale', 'Mixte', 'Grasse'],
  },
  {
    title: 'Baume à lèvres teinté',
    body: '#c9868a',
    brand: 'Marque D',
    cap: '#8f5b60',
    category: 'Maquillage',
    concerns: ['Sécheresse'],
    gift: true,
    offer: { price: 65, stock: 60 },
    ratings: [5],
    shape: 'tube',
    skinTypes: [],
  },
  {
    title: 'Shampooing quotidien',
    body: '#d9d2e4',
    brand: 'Marque B',
    cap: '#41324d',
    category: 'Cheveux',
    concerns: [],
    ratings: [4, 5, 4],
    shape: 'pump',
    sizes: { '250 ml': { price: 89, stock: 40 }, '500 ml': { price: 145, stock: 22 } },
    skinTypes: [],
  },
  {
    title: 'Huile pour les pointes',
    badge: 'Meilleure vente',
    body: '#c58f43',
    brand: 'Marque C',
    cap: '#2d2730',
    category: 'Cheveux',
    concerns: ['Sécheresse'],
    featured: true,
    gift: true,
    offer: { price: 135, stock: 17 },
    ratings: [5, 5, 5, 4, 5],
    shape: 'dropper',
    skinTypes: [],
  },
  {
    title: 'Eau de toilette fleurie',
    badge: 'Nouveau',
    body: '#efd5d9',
    brand: 'Marque D',
    cap: '#d8c08c',
    category: 'Parfums',
    concerns: [],
    gift: true,
    ratings: [],
    shape: 'spray',
    sizes: { '50 ml': { price: 290, stock: 8 }, '100 ml': { price: 450, stock: 5 } },
    skinTypes: [],
  },
  {
    title: 'Brume parfumée',
    body: '#d5e3c6',
    brand: 'Marque A',
    cap: '#f2f2ef',
    category: 'Parfums',
    concerns: [],
    gift: true,
    offer: { price: 120, stock: 26 },
    ratings: [4],
    shape: 'spray',
    skinTypes: [],
  },
  {
    title: 'Lait pour le corps',
    body: '#f4efe6',
    brand: 'Marque B',
    cap: '#b5a58f',
    category: 'Corps',
    concerns: ['Sécheresse'],
    ratings: [5, 4, 5],
    shape: 'bottle',
    sizes: {
      '200 ml': { compareAt: 130, price: 98, stock: 33 },
      '400 ml': { compareAt: 210, price: 165, stock: 0 },
    },
    skinTypes: ['Sèche', 'Normale'],
  },
  {
    title: 'Crème pour les mains',
    body: '#e98f86',
    brand: 'Marque C',
    cap: '#f2f2ef',
    category: 'Corps',
    concerns: ['Sécheresse', 'Sensibilité'],
    gift: true,
    offer: { price: 59, stock: 75 },
    ratings: [4, 3],
    shape: 'tube',
    skinTypes: ['Sèche', 'Sensible'],
  },
]

export const faqs = [
  ['Comment payer ma commande ?', 'Vous payez en espèces à la réception de votre commande.'],
  ['Quels sont les délais de livraison ?', 'Texte à compléter avec vos délais et vos villes.'],
  ['Puis-je retourner un produit ?', 'Texte à compléter avec votre politique de retour.'],
  ['Comment choisir le bon produit pour ma peau ?', 'Texte à compléter avec vos conseils.'],
  ['Comment suivre ma commande ?', 'Texte à compléter avec votre méthode de suivi.'],
]

export const posts = [
  {
    title: 'Une routine simple en trois étapes',
    content: 'Article d’exemple. Remplacez ce texte par vos propres conseils.',
    excerpt: 'Article d’exemple : nettoyer, hydrater, protéger.',
  },
  {
    title: 'Comment lire une liste d’ingrédients',
    content: 'Article d’exemple. Remplacez ce texte par votre propre contenu.',
    excerpt: 'Article d’exemple : les bases pour s’y retrouver.',
  },
]

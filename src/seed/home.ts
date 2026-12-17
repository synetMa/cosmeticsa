import type { Home } from '@/payload-types'

type Images = { gift: number; offers: number; welcome: number }

/** Sample home page. It only states what the store really does: cash on delivery, no account needed. */
export const sampleHome = (images: Images): Omit<Home, 'createdAt' | 'id' | 'updatedAt'> => ({
  sections: [
    {
      blockType: 'homeBenefits',
      items: [
        {
          icon: 'cash',
          text: 'Vous payez en espèces à la réception.',
          title: 'Paiement à la livraison',
        },
        { icon: 'truck', text: 'À l’adresse de votre choix.', title: 'Livraison partout au Maroc' },
        {
          icon: 'phone',
          text: 'Nous vous appelons avant l’envoi.',
          title: 'Confirmation par téléphone',
        },
        {
          icon: 'check',
          text: 'Nom, téléphone et adresse suffisent.',
          title: 'Commande sans compte',
        },
      ],
    },
    {
      blockType: 'homeCategories',
      text: 'Du soin du visage au parfum, trouvez votre rayon.',
      title: 'Nos catégories',
    },
    {
      blockType: 'homeProducts',
      layout: 'grid',
      source: 'featured',
      text: 'Texte d’exemple. Présentez ici votre sélection en une phrase.',
      title: 'Meilleures ventes',
    },
    {
      blockType: 'homeConcerns',
      text: 'Choisissez un besoin pour voir les produits qui lui correspondent.',
      title: 'De quoi votre peau a-t-elle besoin ?',
    },
    {
      blockType: 'homeProducts',
      layout: 'row',
      source: 'sale',
      title: 'Offres du moment',
    },
    {
      blockType: 'homeBanner',
      buttonLabel: 'Voir les idées cadeaux',
      buttonUrl: '/shop?offre=cadeau',
      image: images.gift,
      text: 'Une sélection de produits à offrir, pour tous les budgets.',
      title: 'Faites plaisir à un proche',
    },
    {
      blockType: 'homeProducts',
      layout: 'row',
      source: 'newest',
      title: 'Nouveautés',
    },
    { blockType: 'homeReviews', title: 'L’avis de nos clients' },
    { blockType: 'homeBrands', title: 'Nos marques' },
    { blockType: 'homeFaq', title: 'Questions fréquentes' },
  ],
  slides: [
    {
      buttonLabel: 'Voir la boutique',
      buttonUrl: '/shop',
      eyebrow: 'Notre boutique',
      image: images.welcome,
      text: 'Commandez en ligne, payez en espèces à la livraison.',
      title: 'Découvrez nos collections',
    },
    {
      buttonLabel: 'Voir les offres',
      buttonUrl: '/offers',
      image: images.offers,
      text: 'Retrouvez tous les produits à prix réduit, tant qu’il y en a en stock.',
      title: 'Les offres du moment',
    },
  ],
  slideSeconds: 6,
})

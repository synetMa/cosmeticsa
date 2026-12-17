/**
 * Fills an empty store with sample content: `pnpm seed`.
 * It never deletes or overwrites anything, and refuses to run on a store that has products.
 */
import type { RequiredDataFromCollectionSlug } from 'payload'

import { getPayload } from 'payload'

import { slugify } from '@/lib/slugify'
import config from '@/payload.config'

import * as data from './data'
import { bannerImage, productImage, sceneImage } from './images'

const context = { disableRevalidate: true }

type RichText = NonNullable<RequiredDataFromCollectionSlug<'faqs'>['answer']>

const richText = (...paragraphs: string[]): RichText => ({
  root: {
    type: 'root',
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      children: [
        { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text, version: 1 },
      ],
      direction: 'ltr',
      format: '',
      indent: 0,
      textFormat: 0,
      version: 1,
    })),
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  },
})

const run = async () => {
  if (process.env.NODE_ENV === 'production') throw new Error('Sample data is for development only.')

  const payload = await getPayload({ config })
  const existing = await payload.count({ collection: 'products', trash: true })
  if (existing.totalDocs) {
    throw new Error(`The store already has ${existing.totalDocs} products. Nothing was changed.`)
  }

  const image = async (name: string, alt: string, file: Buffer) =>
    (
      await payload.create({
        collection: 'media',
        data: { alt },
        file: { name: `${name}.webp`, data: file, mimetype: 'image/webp', size: file.length },
      })
    ).id

  /** Creates documents from names and returns their IDs by name. */
  const named = async (
    collection: 'badges' | 'brands' | 'concerns' | 'skin-types',
    titles: string[],
  ) => {
    const ids: Record<string, number> = {}
    for (const title of titles) {
      ids[title] = (await payload.create({ collection, data: { title } as never })).id
    }
    return ids
  }

  payload.logger.info('Categories, brands and filters')
  const brands = await named('brands', data.brands)
  const concerns = await named('concerns', data.concerns)
  const skinTypes = await named('skin-types', data.skinTypes)
  const badges = await named('badges', data.badges)

  const trustIcons: number[] = []
  for (const icon of data.trustIcons) {
    trustIcons.push((await payload.create({ collection: 'trust-icons', data: icon })).id)
  }

  const categories: Record<string, number> = {}
  const scenes: number[] = []
  for (const { title, wall } of data.categories) {
    const sample = data.products.find((product) => product.category === title)!
    const scene = await image(
      `categorie-${slugify(title)}`,
      title,
      await sceneImage(sample.shape, sample.body, sample.cap, wall),
    )
    scenes.push(scene)
    categories[title] = (
      await payload.create({
        collection: 'categories',
        data: {
          description: 'Description d’exemple, à remplacer.',
          image: scene,
          title,
        } as never,
      })
    ).id
  }

  payload.logger.info('Products')
  const sizeType = await payload.create({
    collection: 'variantTypes',
    data: { name: 'contenance', label: 'Contenance' },
  })
  const sizeOptions: Record<string, number> = {}
  const sizeNames = data.products.flatMap((item) =>
    'sizes' in item ? Object.keys(item.sizes) : [],
  )
  for (const size of [...new Set(sizeNames)].sort((a, b) => parseInt(a) - parseInt(b))) {
    sizeOptions[size] = (
      await payload.create({
        collection: 'variantOptions',
        data: { label: size, value: slugify(size), variantType: sizeType.id },
      })
    ).id
  }

  const money = ({
    compareAt,
    price,
    stock,
  }: {
    compareAt?: number
    price: number
    stock: number
  }) => ({
    compareAtPriceInMAD: compareAt ? compareAt * 100 : null,
    inventory: stock,
    priceInMAD: price * 100,
  })

  const productIDs: number[] = []
  for (const [index, item] of data.products.entries()) {
    const slug = slugify(item.title)
    const wall = data.categories.find(({ title }) => title === item.category)!.wall
    const sku = `EX-${String(index + 1).padStart(3, '0')}`
    const hasSizes = 'sizes' in item

    const product = await payload.create({
      collection: 'products',
      data: {
        _status: 'published',
        badge: item.badge ? badges[item.badge] : null,
        benefits: richText('Texte d’exemple : décrivez ici les bienfaits du produit.'),
        brand: brands[item.brand],
        categories: [categories[item.category]],
        concerns: item.concerns.map((name) => concerns[name]),
        description: richText(
          'Produit d’exemple. Remplacez ce texte par la description complète du produit.',
        ),
        enableVariants: hasSizes,
        featured: item.featured ?? false,
        gallery: [
          {
            image: await image(
              slug,
              item.title,
              await productImage(item.shape, item.body, item.cap),
            ),
          },
          {
            image: await image(
              `${slug}-ambiance`,
              `${item.title}, présenté sur un fond coloré`,
              await sceneImage(item.shape, item.body, item.cap, wall),
            ),
          },
        ],
        giftIdea: item.gift ?? false,
        howToUse: richText('Texte d’exemple : expliquez ici comment utiliser le produit.'),
        ingredients: richText('Liste d’ingrédients à compléter.'),
        shortDescription:
          'Description d’exemple. Présentez ici le produit en deux ou trois phrases simples.',
        skinTypes: item.skinTypes.map((name) => skinTypes[name]),
        title: item.title,
        trustIcons,
        variantTypes: hasSizes ? [sizeType.id] : [],
        ...(hasSizes ? {} : { ...money(item.offer), sku }),
      } as never,
    })
    productIDs.push(product.id)

    if (hasSizes) {
      for (const [size, offer] of Object.entries(item.sizes)) {
        await payload.create({
          collection: 'variants',
          data: {
            _status: 'published',
            options: [sizeOptions[size]],
            product: product.id,
            sku: `${sku}-${parseInt(size)}`,
            ...money(offer),
          } as never,
        })
      }
    }

    for (const [number, rating] of item.ratings.entries()) {
      await payload.create({
        collection: 'reviews',
        data: {
          authorName: `Exemple ${String.fromCharCode(65 + number)}.`,
          product: product.id,
          rating,
          status: 'approved',
          text: 'Avis d’exemple, à supprimer avant l’ouverture de la boutique.',
        },
      })
    }
  }

  for (const [index, id] of productIDs.entries()) {
    const sameCategory = data.products.flatMap((other, position) =>
      position !== index && other.category === data.products[index].category
        ? [productIDs[position]]
        : [],
    )
    const others = productIDs.filter((other) => other !== id && !sameCategory.includes(other))
    await payload.update({
      id,
      collection: 'products',
      data: { relatedProducts: [...sameCategory, ...others].slice(0, 4) },
    })
  }

  payload.logger.info('FAQ, blog and settings')
  for (const [question, answer] of data.faqs) {
    await payload.create({
      collection: 'faqs',
      data: { answer: richText(answer), question, showOnAllProducts: true },
    })
  }
  for (const [index, { content, excerpt, title }] of data.posts.entries()) {
    await payload.create({
      collection: 'posts',
      data: {
        _status: 'published',
        content: richText(content),
        coverImage: scenes[index],
        excerpt,
        title,
      } as never,
    })
  }

  const url = (label: string, path: string) => ({ type: 'custom' as const, label, url: path })
  const to = (relationTo: 'categories', label: string) => ({
    type: 'reference' as const,
    label,
    reference: { relationTo, value: categories[label] },
  })

  await payload.updateGlobal({
    slug: 'store',
    context,
    data: { deliveryNote: 'Texte d’exemple : indiquez ici vos délais de livraison.' },
  })
  await payload.updateGlobal({
    slug: 'delivery',
    context,
    // Sample prices, to change in the admin.
    data: { fee: 3500, freeFrom: 40000 },
  })
  await payload.updateGlobal({
    slug: 'announcement',
    context,
    data: { enabled: true, text: 'Paiement à la livraison' },
  })
  await payload.updateGlobal({
    slug: 'header',
    context,
    data: {
      navItems: [
        { link: url('Boutique', '/shop'), submenu: 'categories' },
        { link: url('Marques', '/shop'), submenu: 'brands' },
        { link: url('Offres', '/offers'), submenu: 'none' },
        { link: url('Blog', '/blog'), submenu: 'none' },
        { link: url('À propos', '/about'), submenu: 'none' },
      ],
    },
  })
  await payload.updateGlobal({
    slug: 'footer',
    context,
    data: {
      columns: [
        {
          links: [
            { link: url('Tous les produits', '/shop') },
            { link: url('Offres', '/offers') },
            { link: url('Blog', '/blog') },
          ],
          title: 'Boutique',
        },
        {
          links: data.categories.map(({ title }) => ({ link: to('categories', title) })),
          title: 'Catégories',
        },
      ],
      legalText: 'Tous droits réservés.',
    },
  })
  await payload.updateGlobal({
    slug: 'newsletter',
    context,
    data: {
      buttonLabel: 'S’inscrire',
      enabled: true,
      eyebrow: 'Newsletter',
      image: scenes[0],
      placeholder: 'Votre e-mail',
      text: 'Texte d’exemple. Recevez nos nouveautés et nos conseils par e-mail.',
      title: 'Restez au courant',
    },
  })
  await payload.updateGlobal({
    slug: 'home',
    context,
    data: {
      bestSellers: {
        text: 'Texte d’exemple. Présentez ici votre sélection en une phrase.',
        title: 'Meilleures ventes',
      },
      hero: {
        eyebrow: 'Notre boutique',
        image: await image('banniere-accueil', 'Flacons sur fond sombre', await bannerImage()),
        text: 'Texte d’exemple. Présentez ici votre boutique en une ou deux phrases.',
        title: 'Découvrez nos collections',
      },
    },
  })
  await payload.updateGlobal({
    slug: 'listings',
    context,
    data: {
      offers: { text: 'Les produits dont le prix est réduit en ce moment.', title: 'Offres' },
      shop: { text: 'Tous les produits de la boutique.', title: 'Tous les produits' },
    },
  })
  await payload.updateGlobal({
    slug: 'social',
    context,
    data: { gallery: scenes.map((scene) => ({ image: scene })), handle: '@nom_de_la_boutique' },
  })

  payload.logger.info(`Done: ${productIDs.length} products created.`)
}

try {
  await run()
  process.exit(0)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  if (error && typeof error === 'object' && 'data' in error) {
    console.error(JSON.stringify(error.data, null, 2))
  }
  process.exit(1)
}

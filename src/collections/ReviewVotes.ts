import type {
  Access,
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  PayloadRequest,
} from 'payload'

import { APIError } from 'payload'

import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { checkRole } from '@/access/utilities'
import { label } from '@/lib/label'
import { relationId } from '@/lib/relationId'

const ownVotes: Access = ({ req: { user } }) => {
  if (!user) return false
  return checkRole(['admin'], user) ? true : { customer: { equals: user.id } }
}

const updateCounts = async (review: unknown, req: PayloadRequest) => {
  const id = relationId(review)
  if (!id) return

  const count = (value: 'down' | 'up') =>
    req.payload.count({
      collection: 'review-votes',
      req,
      where: { and: [{ review: { equals: id } }, { value: { equals: value } }] },
    })
  const helpful = await count('up')
  const notHelpful = await count('down')

  await req.payload.db.updateOne({
    id,
    collection: 'reviews',
    data: { helpfulCount: helpful.totalDocs, notHelpfulCount: notHelpful.totalDocs },
    req,
    returning: false,
  })
}

const afterChange: CollectionAfterChangeHook = async ({ doc, req }) => {
  await updateCounts(doc.review, req)
  return doc
}

const afterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await updateCounts(doc.review, req)
  return doc
}

/** "Was this review helpful?" votes: one per customer and review. */
export const ReviewVotes: CollectionConfig = {
  slug: 'review-votes',
  access: {
    create: ({ req }) => Boolean(req.user),
    delete: ownVotes,
    read: ownVotes,
    update: ownVotes,
  },
  admin: { hidden: true },
  fields: [
    {
      name: 'review',
      type: 'relationship',
      access: { update: () => false },
      index: true,
      relationTo: 'reviews',
      required: true,
    },
    {
      name: 'customer',
      type: 'relationship',
      access: { update: adminOnlyFieldAccess },
      index: true,
      relationTo: 'users',
      required: true,
    },
    {
      name: 'value',
      type: 'select',
      options: [
        { label: label('Utile', 'Helpful'), value: 'up' },
        { label: label('Pas utile', 'Not helpful'), value: 'down' },
      ],
      required: true,
    },
  ],
  hooks: {
    afterChange: [afterChange],
    afterDelete: [afterDelete],
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (!data || operation !== 'create' || !req.user) return data
        if (!checkRole(['admin'], req.user)) data.customer = req.user.id

        const { totalDocs } = await req.payload.count({
          collection: 'reviews',
          req,
          where: {
            and: [
              { id: { equals: relationId(data.review) ?? 0 } },
              { status: { equals: 'approved' } },
            ],
          },
        })
        if (!totalDocs) throw new APIError('Avis introuvable.', 400, undefined, true)

        return data
      },
    ],
  },
  indexes: [{ fields: ['customer', 'review'], unique: true }],
}

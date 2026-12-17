'use client'

import { X } from 'lucide-react'
import Image from 'next/image'
import React, { useRef } from 'react'

import { t } from '@/i18n'

type Props = {
  alt: string
  /** The small photo that opens the large one. */
  children: React.ReactNode
  label: string
  photo: { height: number; url: string; width: number }
}

export const PhotoDialog: React.FC<Props> = ({ alt, children, label, photo }) => {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        aria-label={label}
        className="block cursor-zoom-in"
        onClick={() => dialog.current?.showModal()}
        type="button"
      >
        {children}
      </button>
      <dialog
        aria-label={alt}
        className="m-auto max-h-[90dvh] max-w-[90vw] bg-transparent backdrop:bg-primary/70"
        // A click outside the photo lands on the dialog itself.
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        ref={dialog}
      >
        <Image
          alt={alt}
          className="max-h-[90dvh] w-auto object-contain"
          height={photo.height}
          loading="lazy"
          quality={90}
          src={photo.url}
          width={photo.width}
        />
        <button
          aria-label={t.common.close}
          className="absolute end-2 top-2 flex size-11 cursor-pointer items-center justify-center rounded-full bg-background text-primary"
          onClick={() => dialog.current?.close()}
          type="button"
        >
          <X className="size-5" strokeWidth={1.5} />
        </button>
      </dialog>
    </>
  )
}

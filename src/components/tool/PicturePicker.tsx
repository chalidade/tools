import { useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { IconButton } from '@/components/tool/IconButton'
import { decodeImage, type DecodedImage } from '@/lib/image'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** A small "Add picture" button for a background or cover; shows the picked file with a remove button. */
export function PicturePicker({ onPick, onError }: { onPick: (img: DecodedImage | null) => void; onError: (message: string) => void }) {
  const t = useT()
  const [name, setName] = useState('')
  if (name)
    return (
      <div className="flex items-center gap-2 rounded-xl border bg-background py-1 pr-1 pl-3">
        <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
        <IconButton
          label={t('Lepas gambar', 'Remove picture')}
          onClick={() => {
            setName('')
            onPick(null)
          }}
        >
          <X />
        </IconButton>
      </div>
    )
  return (
    <label className={cn(buttonVariants({ variant: 'outline' }), 'w-full cursor-pointer')}>
      <ImagePlus />
      {t('Tambah gambar latar', 'Add a background picture')}
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          decodeImage(file)
            .then((img) => {
              setName(file.name)
              onPick(img)
            })
            .catch(() => onError(t('Gambar ini tidak bisa dibuka. Coba JPG, PNG atau WebP.', "This picture can't be opened. Try JPG, PNG or WebP.")))
        }}
      />
    </label>
  )
}

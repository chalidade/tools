import { Warn } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'

/** The standing note under clinical calculators: a decision aid, with the formula's source. */
export function MedDisclaimer({ source }: { source: string }) {
  const t = useT()
  return (
    <Warn>
      {t(
        'Alat bantu hitung untuk tenaga kesehatan, bukan pengganti penilaian klinis, protokol fasilitas, atau dokter yang merawat. Periksa ulang angka sebelum dipakai.',
        'A calculation aid for health professionals, not a substitute for clinical judgement, local protocols or the treating doctor. Double-check before use.',
      )}{' '}
      <span className="block pt-1 text-xs opacity-80">
        {t('Sumber', 'Source')}: {source}
      </span>
    </Warn>
  )
}

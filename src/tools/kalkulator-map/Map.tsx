import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { useT } from '@/lib/i18n'

// Mean arterial pressure from a cuff reading, with pulse pressure, shock
// index (HR ÷ SBP) when a heart rate is given, and cerebral perfusion
// pressure (MAP − ICP) when an intracranial pressure is given.

export default function MapCalc() {
  const t = useT()
  const [sbp, setSbp] = useState('90')
  const [dbp, setDbp] = useState('55')
  const [hr, setHr] = useState('110')
  const [icp, setIcp] = useState('')
  const [goal, setGoal] = useState('65')
  const S = dec(sbp), D = dec(dbp), HR = dec(hr), ICP = dec(icp)
  const ok = S > 0 && D > 0 && S > D
  const map = ok ? (S + 2 * D) / 3 : NaN
  const pp = ok ? S - D : NaN
  const si = HR > 0 && S > 0 ? HR / S : NaN
  const cpp = icp.trim() && ok ? map - ICP : NaN
  const low = map < (dec(goal) || 65)
  const text = t(
    `TD ${fmt(S, 0)}/${fmt(D, 0)} mmHg → MAP ${fmt(map, 0)} mmHg (target ≥ ${goal}), tekanan nadi ${fmt(pp, 0)}${Number.isFinite(si) ? `, indeks syok ${fmt(si, 2)} (HR ${fmt(HR, 0)})` : ''}${Number.isFinite(cpp) ? `, CPP ${fmt(cpp, 0)} mmHg` : ''}.`,
    `BP ${fmt(S, 0)}/${fmt(D, 0)} mmHg → MAP ${fmt(map, 0)} mmHg (goal ≥ ${goal}), pulse pressure ${fmt(pp, 0)}${Number.isFinite(si) ? `, shock index ${fmt(si, 2)} (HR ${fmt(HR, 0)})` : ''}${Number.isFinite(cpp) ? `, CPP ${fmt(cpp, 0)} mmHg` : ''}.`,
  )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Sistolik (mmHg)', 'Systolic (mmHg)')} value={sbp} onChange={setSbp} />
        <Field label={t('Diastolik (mmHg)', 'Diastolic (mmHg)')} value={dbp} onChange={setDbp} />
        <Field label={t('Nadi (x/menit, opsional)', 'Heart rate (optional)')} value={hr} onChange={setHr} />
        <Field label={t('TIK / ICP (opsional)', 'ICP (optional)')} value={icp} onChange={setIcp} />
        <Field label={t('Target MAP', 'MAP goal')} value={goal} onChange={setGoal} />
      </div>
      <Stats cols={4}>
        <Stat label="MAP" value={Number.isFinite(map) ? fmt(map, 0) : '–'} sub={Number.isFinite(map) ? (low ? t(`di bawah target ${goal}`, `below the ${goal} goal`) : t('memenuhi target', 'meets the goal')) : 'mmHg'} tone={Number.isFinite(map) ? (low ? 'bad' : 'good') : undefined} />
        <Stat label={t('Tekanan nadi', 'Pulse pressure')} value={Number.isFinite(pp) ? fmt(pp, 0) : '–'} sub={Number.isFinite(pp) ? (pp < 25 ? t('sempit', 'narrow') : pp > 60 ? t('lebar', 'wide') : 'mmHg') : ''} />
        <Stat label={t('Indeks syok', 'Shock index')} value={Number.isFinite(si) ? fmt(si, 2) : '–'} sub={Number.isFinite(si) ? (si >= 1 ? t('≥ 1: waspada syok', '≥ 1: think shock') : si > 0.7 ? t('meningkat', 'raised') : t('normal 0,5–0,7', 'normal 0.5–0.7')) : t('isi nadi', 'enter HR')} tone={si >= 1 ? 'bad' : undefined} />
        <Stat label="CPP" value={Number.isFinite(cpp) ? fmt(cpp, 0) : '–'} sub={Number.isFinite(cpp) ? (cpp < 60 ? t('< 60: rendah', '< 60: low') : 'mmHg') : t('isi TIK', 'enter ICP')} tone={cpp < 60 ? 'bad' : undefined} />
      </Stats>
      {!ok && (S > 0 || D > 0) && <p className="text-sm text-red-500">{t('Sistolik harus lebih besar dari diastolik.', 'Systolic must be higher than diastolic.')}</p>}
      <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{text}</p><CopyButton text={text} /></div>
      <Note>{t('MAP = (sistolik + 2 × diastolik) ÷ 3, perkiraan untuk denyut jantung normal; monitor arteri memberi MAP terukur yang lebih tepat. Target MAP ≥ 65 mmHg lazim pada syok sepsis dewasa. Indeks syok = nadi ÷ sistolik. CPP = MAP − TIK.', 'MAP = (systolic + 2 × diastolic) ÷ 3, an estimate at normal heart rates; an arterial line gives a truer measured MAP. A MAP goal ≥ 65 mmHg is usual in adult septic shock. Shock index = HR ÷ systolic. CPP = MAP − ICP.')}</Note>
      <MedDisclaimer source="Surviving Sepsis Campaign 2021 (MAP 65 mmHg); Allgöwer M, Burri C. 1967 (shock index); Brain Trauma Foundation 2016 (CPP 60–70 mmHg)." />
    </div>
  )
}

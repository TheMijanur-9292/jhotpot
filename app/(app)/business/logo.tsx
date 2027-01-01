'use client'
import { useState, useTransition } from 'react'
import type { State } from '../../../lib/state.ts'
import { Message } from '../../ui/forms.tsx'
import { useI18n } from '../../ui/language.tsx'

const SIZE = 240

async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file), side = Math.min(image.width, image.height), canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  canvas.getContext('2d')!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  return canvas.toDataURL('image/png')
}

export function LogoPicker({ logo, save }: { logo: string; save: (logo: string) => Promise<State> }) {
  const { t } = useI18n(), [state, setState] = useState<State>({}), [busy, start] = useTransition()
  const send = (make: () => Promise<string>) => start(async () => {
    try { setState(await save(await make())) } catch { setState({ error: t('ছবিটা খোলা গেল না।', 'Could not open the image.', 'तस्वीर नहीं खुल सकी।') }) }
  })
  return <div className="form">{logo && <img src={logo} alt={t('এখনকার লোগো', 'Current logo', 'मौजूदा लोगो')} width="96" height="96" />}
    <input type="file" accept="image/*" disabled={busy} aria-label={t('লোগোর ছবি', 'Logo image', 'लोगो की तस्वीर')} onChange={e => { const file = e.target.files?.[0]; if (file) send(() => shrink(file)) }} />
    {logo && <p><button className="button" disabled={busy} onClick={() => send(async () => '')}>{t('লোগো সরাও', 'Remove logo', 'लोगो हटाएँ')}</button></p>}<Message state={state} /></div>
}

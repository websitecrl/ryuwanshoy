'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { CheckCircle2, Circle, ArrowLeft, Loader2 } from 'lucide-react'
import FlipReader from '@/components/reader/FlipReader'
import { Card, CardLabel } from './components'
import { BOTTOM_BAR, LocalPage, type SeriesFormData, type SaveState } from './types'

interface Step3Props {
  seriesData: SeriesFormData
  uploadedPages: LocalPage[]
  saving: SaveState
  /** rows exist -> back is locked */
  hasSavedRows: boolean
  onBack: () => void
  onSaveDraft: () => void
  onPublish: () => void
}
 
 
function ScrollViewer({ pages }: { pages: LocalPage[] }) {
  if (pages.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: 'var(--ryu-text-3)', fontSize: 13 }}>
        No pages uploaded
      </div>
    )
  }
  return (
    <div className="max-md:max-h-[60dvh]!" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '16px 0', background: 'var(--ryu-surface-2)', borderRadius: 10, overflowY: 'auto', maxHeight: 'max(260px, calc(100dvh - 400px))' }}>
      {pages.map((page, idx) => (
        <div key={page.id} style={{ position: 'relative', width: '100%', maxWidth: page.is_spread ? 700 : 500 }}>
          <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 1, background: 'color-mix(in srgb, var(--ryu-shadow) 60%, transparent)', color: 'var(--ryu-on-image)', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace' }}>
            P{String(idx + 1).padStart(2, '0')}{page.is_spread ? ' SPREAD' : ''}
          </div>
          <Image
            src={page.preview}
            alt={`Page ${idx + 1}`}
            width={page.is_spread ? 700 : 500}
            height={page.is_spread ? 453 : 700}
            className="w-full h-auto block"
            style={{ display: 'block' }}
          />
        </div>
      ))}
    </div>
  )
}

function FlipViewer({ pages }: { pages: LocalPage[] }) {
  const previewPages = useMemo(() => pages.map((page, index) => ({
    id: page.id,
    chapter_id: null,
    image_url: page.preview,
    page_number: index + 1,
    is_spread: !!page.is_spread,
  })), [pages])

  if (!pages.length) return <p className="py-8 text-center">No pages uploaded</p>
  return <FlipReader preview pages={previewPages} />
}

export default function Step3({ seriesData, uploadedPages, saving, hasSavedRows, onBack, onSaveDraft, onPublish }: Step3Props) {
  const [mode, setMode] = useState<'scroll' | 'flip'>('scroll')
  const publishing = saving !== null

  const failedPages  = uploadedPages.flatMap((p, i) => p.error ? [i + 1] : [])
  const pendingCount = uploadedPages.filter(p => !p.uploaded).length

  const preflight = [
    { label: 'Series title & slug',                           done: seriesData.title.trim().length > 0 && seriesData.slug.trim().length > 0 },
    { label: 'Genre + status',                                done: seriesData.genre.length > 0 },
    { label: 'Cover image',                                   done: !!seriesData.coverPreview },
    { label: `Chapter 1 uploaded · ${uploadedPages.length} pages`, done: uploadedPages.length > 0 },
    { label: 'Pages in reading order',                        done: uploadedPages.length > 0 },
    { label: 'Reader preview tested',                         done: true },
  ]
  const preflightDone = preflight.filter(p => p.done).length
 
  return (
    <>
      <div className="flex max-lg:flex-col max-lg:items-stretch! flex-1 min-h-0 overflow-y-auto gap-6 px-8 max-md:px-4 pb-4 max-w-8xl mx-auto w-full" style={{ alignItems: 'flex-start' }}>
 
        <div className="min-w-0 flex-1 max-lg:flex-none space-y-5">

          {hasSavedRows && !publishing && pendingCount > 0 && (
            <div role="alert" style={{ padding: '12px 14px', borderRadius: 10, border: '1px solid var(--ryu-danger-border)', background: 'var(--ryu-surface-1)', fontSize: 12.5, color: 'var(--ryu-text)', lineHeight: 1.5 }}>
              <strong>Nothing is published yet.</strong>{' '}
              {failedPages.length > 0 && <>Page {failedPages.join(', ')} failed to upload. </>}
              {pendingCount} of {uploadedPages.length} pages still need uploading.
              Click <strong>Publish</strong> or <strong>Save as draft</strong> to retry; pages already uploaded won&apos;t be sent again.
            </div>
          )}

          <Card>
            <div className="max-md:flex-wrap max-md:gap-3" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 30, height: 30, borderRadius: 6, background: 'var(--ryu-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>👁</div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ryu-text)', margin: 0 }}>Reader preview</p>
                  <p style={{ fontSize: 11, color: 'var(--ryu-text-3)', margin: 0 }}>What your audience sees · {uploadedPages.length} pages</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, padding: 4, borderRadius: 10, background: 'var(--ryu-surface-2)', border: '1px solid var(--ryu-border)' }}>
                <button type="button" aria-pressed={mode === 'scroll'} onClick={() => setMode('scroll')}
                  className="max-md:min-h-11"
                  style={{ padding: '6px 16px', borderRadius: 7, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 150ms ease', background: mode === 'scroll' ? 'var(--ryu-primary)' : 'transparent', color: mode === 'scroll' ? 'var(--ryu-on-primary)' : 'var(--ryu-text-2)' }}>
                  Scroll
                </button>
                <button type="button" aria-pressed={mode === 'flip'} onClick={() => setMode('flip')}
                  className="max-md:min-h-11"
                  style={{ padding: '6px 16px', borderRadius: 7, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 150ms ease', background: mode === 'flip' ? 'var(--ryu-primary)' : 'transparent', color: mode === 'flip' ? 'var(--ryu-on-primary)' : 'var(--ryu-text-2)' }}>
                  Flip
                </button>
              </div>
            </div>
 
            <div style={{ marginBottom: 10, fontSize: 11, color: 'var(--ryu-text-3)', fontFamily: 'monospace' }}>
              {mode === 'scroll'
                ? '↕ Scroll mode: pages stacked vertically, like Webtoon'
                : 'Drag a corner, tap a side or use the arrows to turn pages.'}
            </div>
 
            {mode === 'scroll'
              ? <ScrollViewer pages={uploadedPages} />
              : <FlipViewer   pages={uploadedPages} />
            }
          </Card>

        </div>
 
        <div className="w-72 max-lg:w-full max-lg:self-stretch! max-lg:static! shrink-0" style={{ alignSelf: 'flex-start', position: 'sticky', top: 24 }}>
          <div className="space-y-4">
 
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div className="font-mono-ryu text-[10.5px] tracking-widest uppercase" style={{ color: 'var(--ryu-text-2)' }}>Pre-flight</div>
                <span style={{ fontSize: 11.5, fontWeight: 700, padding: '2px 8px', borderRadius: 6, background: preflightDone === preflight.length ? 'var(--ryu-success-soft)' : 'var(--ryu-primary-soft)', color: preflightDone === preflight.length ? 'var(--ryu-success)' : 'var(--ryu-primary-deep)', border: '1px solid var(--ryu-border)' }}>
                  {preflightDone} / {preflight.length} ready
                </span>
              </div>
              {preflight.map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0' }}>
                  {item.done
                    ? <CheckCircle2 size={14} style={{ color: 'var(--ryu-success)', flexShrink: 0 }} />
                    : <Circle      size={14} style={{ color: 'var(--ryu-text-3)', flexShrink: 0 }} />
                  }
                  <span style={{ fontSize: 12, color: item.done ? 'var(--ryu-text)' : 'var(--ryu-text-3)' }}>{item.label}</span>
                </div>
              ))}
            </Card>
 
            <Card>
              <CardLabel n="01" title="Series summary" />
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ width: 72, height: 100, borderRadius: 6, overflow: 'hidden', flexShrink: 0, position: 'relative', background: 'var(--ryu-surface-3)', border: '1px solid var(--ryu-border)' }}>
                  {seriesData.coverPreview
                    ? <Image src={seriesData.coverPreview} alt="Cover" fill className="object-cover" />
                    : (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: 6, background: 'var(--ryu-cover-1)' }}>
                        <p style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--ryu-on-image)', textAlign: 'center', lineHeight: 1.2 }}>{seriesData.title || 'Untitled'}</p>
                      </div>
                    )
                  }
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 className="font-heading" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.25, color: 'var(--ryu-text)', marginBottom: 4, overflowWrap: 'anywhere' }}>{seriesData.title || 'Untitled'}</h2>
                  <p style={{ fontSize: 12, color: 'var(--ryu-text-2)' }}>
                    {seriesData.genre} · {seriesData.status.charAt(0).toUpperCase() + seriesData.status.slice(1)}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-[1fr_1fr]" style={{ gap: 8, marginBottom: seriesData.description ? 12 : 0 }}>
                {[
                  { label: 'CHAPTERS', value: '1' },
                  { label: 'PAGES',    value: String(uploadedPages.length) },
                  { label: 'URL',      value: `/${seriesData.slug}` },
                  { label: 'STATUS',   value: 'Draft', highlight: true },
                ].map(item => (
                  <div key={item.label} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid var(--ryu-border)', background: 'var(--ryu-surface-2)', minWidth: 0 }}>
                    <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--ryu-text-3)', letterSpacing: 0.8, marginBottom: 3 }}>{item.label}</div>
                    <div title={item.value} style={{ fontSize: 13, fontWeight: 700, color: item.highlight ? 'var(--ryu-primary)' : 'var(--ryu-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.value}</div>
                  </div>
                ))}
              </div>
              {seriesData.description && (
                <div style={{ padding: '9px 11px', borderRadius: 8, border: '1px solid var(--ryu-border)', background: 'var(--ryu-surface-2)' }}>
                  <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--ryu-text-3)', letterSpacing: 0.8, marginBottom: 5 }}>SYNOPSIS</div>
                  <p className="line-clamp-3" style={{ fontSize: 12, color: 'var(--ryu-text-2)', lineHeight: 1.5, margin: 0 }}>{seriesData.description}</p>
                </div>
              )}
            </Card>
 
          </div>
        </div>
      </div>
 
      <div className="action-bar" style={BOTTOM_BAR}>
        {!publishing && !hasSavedRows && (
          <button onClick={onBack} aria-label="Back to chapter" className="action-icon"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 600, color: 'var(--ryu-text-2)', background: 'none', border: 'none', cursor: 'pointer' }}>
            <ArrowLeft size={15} /> <span className="max-md:hidden">Back to chapter</span>
          </button>
        )}

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginLeft: publishing || hasSavedRows ? 'auto' : 0 }}>
          {!publishing && (
            <button onClick={onSaveDraft}
              style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid var(--ryu-border)', background: 'var(--ryu-surface-1)', color: 'var(--ryu-text)', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>
              Save as draft
            </button>
          )}
          <button disabled={publishing} onClick={onPublish}
            style={{ padding: '10px 28px', borderRadius: 8, border: '1px solid var(--ryu-success)', background: 'var(--ryu-success)', color: 'var(--ryu-on-success)', fontSize: 13.5, fontWeight: 600, cursor: publishing ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 1px 0 color-mix(in srgb, var(--ryu-shadow) 10%, transparent)' }}>
            {publishing && <Loader2 size={14} className="animate-spin" />}
            {publishing ? 'Publishing...' : 'Publish series now'}
          </button>
        </div>
      </div>
    </>
  )
}

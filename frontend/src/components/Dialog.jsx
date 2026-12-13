import { useEffect, useRef } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'

const tones = {
  info: { Icon: Info, icon: 'bg-teal-50 text-teal-700', button: 'bg-teal-600 hover:bg-teal-700' },
  success: { Icon: CircleCheck, icon: 'bg-green-100 text-green-700', button: 'bg-teal-600 hover:bg-teal-700' },
  warning: { Icon: CircleAlert, icon: 'bg-amber-50 text-amber-700', button: 'bg-teal-600 hover:bg-teal-700' },
  danger: { Icon: TriangleAlert, icon: 'bg-red-50 text-red-600', button: 'bg-red-600 hover:bg-red-700' },
}

// One dialog for the whole app. Without onConfirm it is a simple message.
export default function Dialog({
  tone = 'info', title, children, confirmLabel = 'OK', cancelLabel = 'Cancel',
  busy = false, onConfirm, onClose,
}) {
  const ref = useRef(null)
  const { Icon, icon, button } = tones[tone]

  // showModal keeps keyboard focus inside and dims the page
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => { e.preventDefault(); if (!busy) onClose() }}
      onClose={() => { if (!ref.current?.open) onClose() }}
      className="rise m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-slate-800 shadow-2xl backdrop:bg-slate-900/50"
    >
      <div className="flex flex-col items-center text-center">
        <span className={`rounded-full p-3 ${icon}`}><Icon className="size-6" /></span>
        <h2 id="dialog-title" className="mt-3 text-lg font-bold text-slate-900">{title}</h2>
        <div className="mt-2 text-sm text-slate-600">{children}</div>
      </div>
      <div className="mt-5 flex gap-2">
        {onConfirm && (
          <button autoFocus={tone === 'danger'} disabled={busy} onClick={onClose} className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-60">
            {cancelLabel}
          </button>
        )}
        <button disabled={busy} onClick={onConfirm || onClose} className={`flex-1 rounded-xl px-4 py-2 text-sm font-medium text-white disabled:opacity-60 ${button}`}>
          {busy ? 'Please wait...' : confirmLabel}
        </button>
      </div>
    </dialog>
  )
}

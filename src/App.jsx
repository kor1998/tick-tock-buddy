import { useEffect, useState } from 'react'
import { load, save, progress } from './routines'

const LABEL = { morning: 'Morning', bedtime: 'Bedtime' }

// Cheers are pre-recorded ElevenLabs clips (made by scripts/make-voice.mjs), so no API key ships with the site.
// If a clip is missing or cannot play, fall back to the browser voice.
const CLIPS = import.meta.glob('./voice/*.mp3', { eager: true, query: '?url', import: 'default' })
const clipUrl = (name) => CLIPS[`./voice/${name}.mp3`]
const NICE = ['nice-work-1', 'nice-work-2', 'nice-work-3'].filter(clipUrl)
const SPOKEN = { nice: 'Nice work!', done: 'All done. Great job!' }

let player = null
let lastNice = -1

function speakFallback(text) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  speechSynthesis.speak(new SpeechSynthesisUtterance(text))
}

function cheer(finished) {
  const text = finished ? SPOKEN.done : SPOKEN.nice
  let name = 'all-done'
  if (!finished && NICE.length) {
    // Vary the cheer, never repeating the same one twice in a row.
    let i = Math.floor(Math.random() * NICE.length)
    if (NICE.length > 1 && i === lastNice) i = (i + 1) % NICE.length
    lastNice = i
    name = NICE[i]
  }
  const url = clipUrl(name)
  if (!url || typeof Audio === 'undefined') return speakFallback(text)
  player?.pause()
  if ('speechSynthesis' in window) speechSynthesis.cancel()
  player = new Audio(url)
  player.play().catch(() => speakFallback(text))
}

export default function App() {
  const [state, setState] = useState(() => load(localStorage))
  const [draft, setDraft] = useState('')
  const [undo, setUndo] = useState(null)
  useEffect(() => save(localStorage, state), [state])
  useEffect(() => {
    if (!undo) return
    const timer = setTimeout(() => setUndo(null), 8000)
    return () => clearTimeout(timer)
  }, [undo])

  // Re-check the date when the tab becomes visible again, so a checklist left open overnight resets.
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && setState(load(localStorage))
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  const steps = state.routines[state.active]
  const { done, total } = progress(steps)
  const all = total > 0 && done === total

  const setSteps = (next) => setState({ ...state, routines: { ...state.routines, [state.active]: next } })

  // Destructive changes are reversible for a few seconds instead of asking for confirmation.
  function change(next, message) {
    setUndo({ message, routine: state.active, steps })
    setSteps(next)
  }

  function restore() {
    setState({ ...state, routines: { ...state.routines, [undo.routine]: undo.steps } })
    setUndo(null)
  }

  function toggle(i) {
    const next = steps.map((s, j) => (j === i ? { ...s, done: !s.done } : s))
    setSteps(next)
    if (state.sound && !steps[i].done) cheer(next.every((s) => s.done))
  }

  function add(e) {
    e.preventDefault()
    const t = draft.trim()
    if (!t) return
    setSteps([...steps, { t, done: false }])
    setDraft('')
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <span className="brand"><span className="brand__dot" aria-hidden="true" />Routine Buddy</span>
        <label className="sound">
          <input type="checkbox" name="sound" checked={state.sound} onChange={(e) => setState({ ...state, sound: e.target.checked })} />
          Cheer out loud
        </label>
      </header>

      <main id="main" className="shell">
        <h1>{state.active === 'morning' ? 'This morning' : 'Tonight'}</h1>
        <p className="lede">Do the steps together. Tap one when it is done. Everything starts fresh each day.</p>

        <div className="seg" role="radiogroup" aria-label="Routine">
          {Object.keys(LABEL).map((k) => (
            <button key={k} role="radio" aria-checked={state.active === k} className={state.active === k ? 'on' : ''} onClick={() => setState({ ...state, active: k })}>
              {LABEL[k]}
            </button>
          ))}
        </div>

        <div className="progress" role="progressbar" aria-label="Routine progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
          <span style={{ width: total ? `${(done / total) * 100}%` : 0 }} />
        </div>
        <p className="progress__text" aria-live="polite">{all ? 'All done. Great job!' : `${done} of ${total} done`}</p>

        {total === 0 && <p className="muted">No steps yet. Add the first one below.</p>}
        <ul className="steps">
          {steps.map((s, i) => (
            <li key={`${s.t}-${i}`}>
              <button role="checkbox" aria-checked={s.done} className={s.done ? 'step is-done' : 'step'} onClick={() => toggle(i)}>
                <span className="step__box" aria-hidden="true">{s.done ? '✓' : ''}</span>
                {s.t}
              </button>
              <button className="icon-btn" aria-label={`Remove ${s.t}`} onClick={() => change(steps.filter((_, j) => j !== i), `Removed “${s.t}”.`)}>×</button>
            </li>
          ))}
        </ul>

        <form className="composer" onSubmit={add}>
          <label className="sr" htmlFor="draft">New step</label>
          <input id="draft" name="step" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a step…" autoComplete="off" maxLength={60} enterKeyHint="done" />
          <button className="btn" disabled={!draft.trim()}>Add step</button>
          <button type="button" className="btn btn--ghost" disabled={done === 0} onClick={() => change(steps.map((s) => ({ ...s, done: false })), 'Cleared all ticks.')}>Start over</button>
        </form>

        <div className="undo" role="status" aria-live="polite">
          {undo && (
            <>
              <span>{undo.message}</span>
              <button type="button" className="undo__btn" onClick={restore}>Undo</button>
            </>
          )}
        </div>

        <details className="about">
          <summary>About this build</summary>
          <h2>What is in v1</h2>
          <ul>
            <li>Morning and bedtime checklists you can edit.</li>
            <li>Saved on this device, and ticks reset automatically each new day.</li>
            <li>Spoken cheers in an ElevenLabs voice, with an off switch.</li>
            <li>Keyboard and screen reader support, and a layout that works on a phone.</li>
          </ul>
          <h2>What I left out to ship</h2>
          <ul>
            <li>Accounts and sync across devices. Data stays in this browser.</li>
            <li>More than one child, or a different routine for each weekday.</li>
            <li>Reminders and notifications.</li>
            <li>Rewards, streaks and photos.</li>
            <li>Usage analytics.</li>
          </ul>
          <p className="muted">Built with Claude Code (AI-assisted). Not an official TinyPal product.</p>
        </details>
      </main>
    </>
  )
}

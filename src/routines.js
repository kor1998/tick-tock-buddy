// Pure state helpers for Routine Buddy. No React here, so they are easy to test.

export const STORAGE_KEY = 'routine-buddy.v1'

export const DEFAULT_STEPS = {
  morning: ['Wake up and stretch', 'Get dressed', 'Eat breakfast', 'Brush teeth', 'Pack your bag'],
  bedtime: ['Brush teeth', 'Put on pajamas', 'Pick one story', 'Lights out'],
}

const make = (labels) => labels.map((t) => ({ t, done: false }))

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function initialState(today = todayKey()) {
  return {
    date: today,
    active: 'morning',
    sound: true,
    routines: { morning: make(DEFAULT_STEPS.morning), bedtime: make(DEFAULT_STEPS.bedtime) },
  }
}

// A new calendar day starts every checklist from scratch; the steps themselves are kept.
export function rollOver(state, today = todayKey()) {
  if (state.date === today) return state
  const routines = Object.fromEntries(
    Object.entries(state.routines).map(([k, steps]) => [k, steps.map((s) => ({ ...s, done: false }))]),
  )
  return { ...state, date: today, routines }
}

const validSteps = (v) => Array.isArray(v) && v.every((s) => s && typeof s.t === 'string' && typeof s.done === 'boolean')

// Stored data may be missing, corrupt or from an older shape: fall back to defaults rather than crash.
export function load(storage, today = todayKey()) {
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY))
    const ok =
      raw && typeof raw.date === 'string' && ['morning', 'bedtime'].includes(raw.active) &&
      validSteps(raw.routines?.morning) && validSteps(raw.routines?.bedtime)
    return ok ? rollOver({ sound: true, ...raw }, today) : initialState(today)
  } catch {
    return initialState(today)
  }
}

export function save(storage, state) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* private mode or full: keep working in memory */ }
}

export const progress = (steps) => ({ done: steps.filter((s) => s.done).length, total: steps.length })

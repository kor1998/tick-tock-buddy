import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { DEFAULT_STEPS, STORAGE_KEY, initialState, load, progress, rollOver, save, todayKey } from './routines.js'

const memory = (initial) => {
  const m = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]])
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
}

describe('todayKey', () => {
  it('formats local dates as YYYY-MM-DD with zero padding', () => {
    assert.equal(todayKey(new Date(2026, 0, 5)), '2026-01-05')
    assert.equal(todayKey(new Date(2026, 11, 24)), '2026-12-24')
  })
})

describe('rollOver', () => {
  const withTicks = () => {
    const s = initialState('2026-12-24')
    s.routines.morning[0].done = true
    s.routines.morning.push({ t: 'Custom', done: true })
    return s
  }

  it('keeps ticks on the same day', () => {
    assert.equal(rollOver(withTicks(), '2026-12-24').routines.morning[0].done, true)
  })

  it('clears every tick on a new day but keeps custom steps', () => {
    const next = rollOver(withTicks(), '2026-12-25')
    assert.equal(next.date, '2026-12-25')
    assert.ok(next.routines.morning.every((s) => !s.done))
    assert.ok(next.routines.morning.some((s) => s.t === 'Custom'))
  })

  it('does not mutate its input', () => {
    const s = withTicks()
    rollOver(s, '2026-12-25')
    assert.equal(s.routines.morning[0].done, true)
  })
})

describe('load and save', () => {
  it('returns defaults when nothing is stored', () => {
    const s = load(memory(), '2026-12-24')
    assert.equal(s.routines.morning.length, DEFAULT_STEPS.morning.length)
    assert.equal(s.routines.bedtime.length, DEFAULT_STEPS.bedtime.length)
    assert.equal(s.sound, true)
  })

  it('recovers from corrupt JSON, wrong shapes and bad steps', () => {
    for (const bad of ['{not json', JSON.stringify({ date: 1, routines: {} }), JSON.stringify({ ...initialState('2026-12-24'), routines: { morning: [{ t: 5 }], bedtime: [] } })]) {
      assert.equal(load(memory(bad), '2026-12-24').routines.morning.length, DEFAULT_STEPS.morning.length)
    }
  })

  it('round trips and rolls over a stale date', () => {
    const store = memory()
    const s = initialState('2026-12-24')
    s.routines.morning[0].done = true
    s.routines.morning.push({ t: 'Feed the cat', done: false })
    save(store, s)
    assert.equal(load(store, '2026-12-24').routines.morning.at(-1).t, 'Feed the cat')
    assert.equal(load(store, '2026-12-24').routines.morning[0].done, true)
    assert.equal(load(store, '2026-12-30').routines.morning[0].done, false)
  })

  it('fills in fields missing from older saved data', () => {
    const { sound: _sound, ...old } = initialState('2026-12-24')
    assert.equal(load(memory(JSON.stringify(old)), '2026-12-24').sound, true)
  })

  it('does not throw when storage is unavailable', () => {
    assert.doesNotThrow(() => save({ setItem() { throw new Error('quota') } }, initialState()))
  })
})

describe('progress', () => {
  it('counts done and total steps', () => {
    assert.deepEqual(progress([{ t: 'a', done: true }, { t: 'b', done: false }]), { done: 1, total: 2 })
    assert.deepEqual(progress([]), { done: 0, total: 0 })
  })
})

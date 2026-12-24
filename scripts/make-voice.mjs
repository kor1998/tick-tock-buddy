// Generates the spoken cheers with ElevenLabs and writes them to src/voice/.
// Run by hand when you want to change the voice or the wording. It is not part of the build,
// and the app never calls ElevenLabs at runtime, so no API key ships with the site.
//
//   ELEVENLABS_API_KEY=...  node scripts/make-voice.mjs            # lists voices to choose from
//   ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=...  node scripts/make-voice.mjs
//
// Put the variables in a local .env file and use: node --env-file=.env scripts/make-voice.mjs
// (.env is gitignored). Optional: ELEVENLABS_MODEL_ID (default eleven_multilingual_v2).
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// File name -> what is spoken. Keep in step with CHEERS in src/App.jsx.
const CLIPS = {
  'nice-work-1': 'Nice work!',
  'nice-work-2': 'You did it!',
  'nice-work-3': 'Awesome, keep going!',
  'all-done': 'All done. Great job!',
}

const API = 'https://api.elevenlabs.io'
const key = process.env.ELEVENLABS_API_KEY
const voice = process.env.ELEVENLABS_VOICE_ID
const model = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2'

if (!key) {
  console.error('Set ELEVENLABS_API_KEY (for example in a local .env file) and run again.')
  process.exit(1)
}

async function fail(res, what) {
  const body = (await res.text()).slice(0, 300)
  console.error(`${what} failed: HTTP ${res.status} ${body}`)
  process.exit(1)
}

if (!voice) {
  const res = await fetch(`${API}/v2/voices?page_size=100`, { headers: { 'xi-api-key': key } })
  if (!res.ok) await fail(res, 'Listing voices')
  const { voices } = await res.json()
  console.log('Pick a voice, then run again with ELEVENLABS_VOICE_ID set to its id:\n')
  for (const v of voices) console.log(`${v.voice_id}  ${v.name ?? ''}  ${v.category ?? ''}`)
  process.exit(0)
}

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'voice')
await mkdir(out, { recursive: true })

for (const [name, text] of Object.entries(CLIPS)) {
  const res = await fetch(`${API}/v1/text-to-speech/${encodeURIComponent(voice)}`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: model }),
  })
  if (!res.ok) await fail(res, `Generating "${text}"`)
  await writeFile(join(out, `${name}.mp3`), Buffer.from(await res.arrayBuffer()))
  console.log(`wrote src/voice/${name}.mp3  "${text}"`)
}

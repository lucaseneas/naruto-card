import foley from './foley.mp3'

// Start and duration in seconds in the same recording, with 80 ms between clips.
const clips = {
  tap: [0, .18], back: [.26, .2],
  slide0: [.54, .2], slide1: [.82, .2], slide2: [1.1, .2],
  pick: [1.38, .24], place: [1.7, .25], fan: [2.03, .46], turn: [2.57, .36],
  engage: [3.01, .68],
  taijutsu: [3.77, .82], ninjutsu: [4.67, 1.04], genjutsu: [5.79, 1.3],
  win: [7.17, 1.87], loss: [9.12, 1.6], draw: [10.8, 1.38],
} as const
type Clip = keyof typeof clips

export function read(key: string) {
  try { return localStorage.getItem('nc.' + key) } catch { return null }
}

export function save(key: string, value: string) {
  try { localStorage.setItem('nc.' + key, value) } catch { /* Private browsing */ }
}

export let muted = read('muted') === 'true'
let context: AudioContext | undefined
let recording = muted ? undefined : load()
let output: GainNode | undefined
let generation = 0

function fadeOut() {
  generation++
  if (!output) return
  const bus = output
  const now = bus.context.currentTime
  bus.gain.setValueAtTime(bus.gain.value, now)
  bus.gain.linearRampToValueAtTime(0, now + .02)
  setTimeout(() => bus.disconnect(), 50)
  output = undefined
}

export function toggleMute() {
  muted = !muted
  save('muted', String(muted))
  if (muted) fadeOut()
  else play('tap')
  return muted
}

// Prepare the small sound bank without opening an audio output device.
async function load() {
  try {
    const response = await fetch(foley)
    if (!response.ok) return
    const decoder = new OfflineAudioContext(2, 1, 44100)
    return await decoder.decodeAudioData(await response.arrayBuffer())
  } catch { /* Retry on the next gesture if audio is unavailable. */ }
}

// Unlock Web Audio only on interaction. Ignore stale cues on a slow connection.
export async function play(cue: Clip | 'deal', count = 3) {
  if (muted || !window.AudioContext || document.hidden) return
  if (cue === 'deal' || cue === 'win' || cue === 'loss' || cue === 'draw') fadeOut()
  const started = performance.now()
  const token = generation
  try {
    const ctx = context ??= new AudioContext({ latencyHint: 'interactive' })
    if (ctx.state === 'suspended') await ctx.resume()
    const buffer = await (recording ??= load())
    if (!buffer) {
      recording = undefined
      return
    }
    if (token !== generation || document.hidden || performance.now() - started > 200) return
    const now = ctx.currentTime
    if (!output) {
      output = ctx.createGain()
      output.gain.value = .8
      output.connect(ctx.destination)
    }
    const bus = output

    const start = (clip: Clip, delay = 0) => {
      const [offset, duration] = clips[clip]
      const source = ctx.createBufferSource()
      source.buffer = buffer
      if (duration < .5) source.playbackRate.value = .96 + Math.random() * .08
      source.connect(bus)
      source.start(now + delay, offset, duration)
    }

    if (cue === 'deal') {
      const slides = ['slide0', 'slide1', 'slide2'] as const
      slides.slice(0, count).forEach((clip, i) => start(clip, i * .065))
    } else start(cue)
  } catch {
    recording = undefined
  }
}

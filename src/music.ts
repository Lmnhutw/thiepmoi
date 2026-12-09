const button = document.querySelector<HTMLButtonElement>('[data-music]')
const status = document.querySelector<HTMLElement>('[data-music-status]')
const sampleRate = 22050
const beat = 0.58
const phrases = [
  [48, 55, 60, 64, 67, 72],
  [45, 52, 57, 69, 67, 64],
  [41, 48, 57, 65, 64, 60],
  [43, 50, 59, 62, 67, 71],
  [48, 55, 60, 72, 76, 79],
  [45, 52, 60, 76, 72, 69],
  [41, 48, 57, 65, 69, 65],
  [43, 50, 59, 67, 62, 60],
]

async function renderMusic(): Promise<AudioBuffer> {
  const duration = beat * 3 * phrases.length
  const score = new OfflineAudioContext(1, Math.ceil(duration * sampleRate), sampleRate)

  for (const [bar, notes] of phrases.entries()) {
    for (const [index, note] of notes.entries()) {
      const accompaniment = index < 3
      const start = beat * (bar * 3 + (index % 3)) + (accompaniment ? 0 : 0.03)
      const sound = score.createOscillator()
      const volume = score.createGain()
      sound.type = accompaniment ? 'sine' : 'triangle'
      sound.frequency.value = 440 * 2 ** ((note - 69) / 12)
      volume.gain.setValueAtTime(0.0001, start)
      volume.gain.exponentialRampToValueAtTime(accompaniment ? 0.085 : 0.055, start + 0.035)
      volume.gain.exponentialRampToValueAtTime(0.0001, start + beat * 0.94)
      sound.connect(volume).connect(score.destination)
      sound.start(start)
      sound.stop(start + beat * 0.95)
    }
  }
  return score.startRendering()
}

if (button && status) {
  let player: AudioContext | undefined
  let trackStarted = false
  let playing = false

  button.addEventListener('click', async () => {
    button.disabled = true
    status.hidden = true
    try {
      player ??= new AudioContext()
      if (playing) {
        await player.suspend()
      } else {
        await player.resume()
        if (!trackStarted) {
          const song = player.createBufferSource()
          song.buffer = await renderMusic()
          song.loop = true
          song.connect(player.destination)
          song.start()
          trackStarted = true
        }
      }
      playing = !playing
      button.setAttribute('aria-pressed', String(playing))
      button.title = playing ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'
    } catch {
      status.textContent = 'Không phát được nhạc nền. Vui lòng thử lại.'
      status.hidden = false
    } finally {
      button.disabled = false
    }
  })
}

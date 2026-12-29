export function startPixelSweep(canvas, image) {
  const columns = 48
  const rows = 48
  const pixelsPerPulse = 3
  const halfBeat = 500
  const context = canvas.getContext('2d')
  const source = document.createElement('canvas')
  source.width = columns
  source.height = rows
  source.getContext('2d', { willReadFrequently: true }).drawImage(image, 0, 0, columns, rows)
  const imageData = source.getContext('2d').getImageData(0, 0, columns, rows).data
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  const candidates = Array.from({ length: columns * rows }, (_, index) => index)
    .filter(index => {
      const offset = index * 4
      return imageData[offset] + imageData[offset + 1] + imageData[offset + 2] > 150
    })
  let seed = 137
  for (let index = candidates.length - 1; index > 0; index -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const swapWith = seed % (index + 1)
    ;[candidates[index], candidates[swapWith]] = [candidates[swapWith], candidates[index]]
  }
  const positions = candidates.slice(0, 84)

  canvas.width = columns
  canvas.height = rows
  let cursor = 0
  let previous = []
  let timer = 0
  let lit = false
  let visible = true

  function clearPixels() {
    for (const index of previous) context.clearRect(index % columns, Math.floor(index / columns), 1, 1)
    previous = []
  }

  function drawPixels() {
    for (let count = 0; count < pixelsPerPulse; count += 1) {
      const index = positions[cursor]
      context.fillStyle = 'rgba(115, 224, 237, 0.72)'
      context.fillRect(index % columns, Math.floor(index / columns), 1, 1)
      previous.push(index)
      cursor = (cursor + 1) % positions.length
    }
  }

  function beat() {
    if (lit) clearPixels()
    else drawPixels()
    lit = !lit
    timer = window.setTimeout(beat, halfBeat)
  }

  function syncMotion() {
    window.clearTimeout(timer)
    clearPixels()
    lit = false
    if (!motionPreference.matches && visible && !document.hidden) beat()
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncMotion()
  }, { threshold: 0.01 })
  observer.observe(canvas)
  motionPreference.addEventListener('change', syncMotion)
  document.addEventListener('visibilitychange', syncMotion)
  syncMotion()
  return () => {
    window.clearTimeout(timer)
    observer.disconnect()
    motionPreference.removeEventListener('change', syncMotion)
    document.removeEventListener('visibilitychange', syncMotion)
  }
}

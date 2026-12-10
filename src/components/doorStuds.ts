interface Stud {
  x: number
  y: number
}

/**
 * The studs of the door: 17 along the arch, then a column down each side.
 * Measured from the prototype: margin 24, spacing 30 (22 and 28 on the phone).
 */
export function doorStuds(width: number, height: number, compact = false): Stud[] {
  const margin = compact ? 22 : 24
  const top = compact ? 32 : 34
  const spacing = compact ? 28 : 30
  const radius = width / 2 - margin
  const centreX = width / 2
  const centreY = top + radius
  const studs: Stud[] = []
  for (let i = 0; i <= 16; i++) {
    const angle = (i * Math.PI) / 16
    studs.push({ x: centreX - radius * Math.cos(angle), y: centreY - radius * Math.sin(angle) })
  }
  for (let y = centreY + spacing; y <= height - 20; y += spacing) {
    studs.push({ x: margin, y }, { x: width - margin, y })
  }
  return studs
}

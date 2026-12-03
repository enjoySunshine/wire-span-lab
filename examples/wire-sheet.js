import { feature } from '../src/index.js'
import * as topo from '../src/index.js'

function sheet(topology, name, room) {
  const known = feature(topology, name).geometry.type
  if (typeof topo.planarLength !== 'function') return known + ' run missing'
  return known + ' ' + topo.planarLength(topology, name, room)
}

const hall = {
  type: 'Topology',
  objects: { hall: { type: 'LineString', arcs: [0] } },
  arcs: [[[0, 0], [4, 0], [4, 3], [1, 3], [1, 6], [6, 6]]],
}
const loop = {
  type: 'Topology',
  objects: { loop: { type: 'LineString', arcs: [0] } },
  arcs: [[[2, 2], [12, 2], [12, 8], [4, 8]]],
}
const lamp = {
  type: 'Topology',
  transform: { scale: [0.5, 0.5], translate: [0, 0] },
  objects: { lamp: { type: 'LineString', arcs: [0] } },
  arcs: [[[16, 4], [12, 0], [0, 8], [-12, 0]]],
}
const slant = {
  type: 'Topology',
  objects: { slant: { type: 'LineString', arcs: [0] } },
  arcs: [[[-2, -2], [4, 6]]],
}
const room = [0, 0, 10, 10]
const lines = [
  ['hall', sheet(hall, 'hall', [0, 0, 6, 6])],
  ['loop', sheet(loop, 'loop', room)],
  ['lamp', sheet(lamp, 'lamp', room)],
  ['slant', sheet(slant, 'slant', room)],
]
for (const [name, line] of lines) console.log(name, line)
if (lines.some(([, line]) => line.includes('run missing'))) console.log('run missing')

import feature from "./feature.js";

// Measure the length of a topology object's line geometry that falls inside
// the room rectangle. The room is given as [minX, minY, maxX, maxY]; the
// rectangle is closed, so wire that runs exactly along a room edge (and the
// points where it crosses an edge) is counted as inside.
//
// Each segment is split wherever it crosses one of the four room edges; the
// resulting pieces are classified by their midpoint and the pieces inside the
// room are measured with Euclidean distance and added together.
export function planarLength(topology, name, room) {
  var geometry = feature(topology, name).geometry;
  var lines = [];
  if (geometry.type === "LineString") lines.push(geometry.coordinates);
  else if (geometry.type === "MultiLineString") lines.push.apply(lines, geometry.coordinates);
  else if (geometry.type === "GeometryCollection") {
    geometry.geometries.forEach(function(g) {
      if (g.type === "LineString") lines.push(g.coordinates);
      else if (g.type === "MultiLineString") lines.push.apply(lines, g.coordinates);
    });
  }

  var total = 0;
  lines.forEach(function(line) {
    for (var i = 1; i < line.length; ++i) {
      total += segmentInsideLength(line[i - 1], line[i], room);
    }
  });
  return total;
}

function segmentInsideLength(a, b, room) {
  var x0 = room[0], y0 = room[1], x1 = room[2], y1 = room[3];

  // The four sides of the room, each oriented along the increasing coordinate
  // direction so the intersection arithmetic is consistent.
  var edges = [
    [[x0, y0], [x1, y0]], // bottom
    [[x0, y1], [x1, y1]], // top
    [[x0, y0], [x0, y1]], // left
    [[x1, y0], [x1, y1]], // right
  ];

  // Split records along the segment: the two endpoints plus every boundary
  // crossing. Each record carries its parameter t and its point.
  var splits = [
    { t: 0, p: a },
    { t: 1, p: b },
  ];

  edges.forEach(function(edge) {
    var hit = segmentEdgeIntersection(a, b, edge[0], edge[1]);
    if (hit) splits.push(hit);
  });

  splits.sort(function(s, q) { return s.t - q.t; });

  var unique = [];
  splits.forEach(function(s) {
    var last = unique[unique.length - 1];
    if (last && Math.abs(s.t - last.t) <= 1e-12) return;
    unique.push(s);
  });

  function inside(p) {
    return p[0] >= x0 - 1e-9 && p[0] <= x1 + 1e-9 &&
           p[1] >= y0 - 1e-9 && p[1] <= y1 + 1e-9;
  }

  var length = 0;
  for (var i = 1; i < unique.length; ++i) {
    var s = unique[i - 1], q = unique[i];
    var tm = (s.t + q.t) / 2;
    var midpoint = [
      a[0] + (b[0] - a[0]) * tm,
      a[1] + (b[1] - a[1]) * tm,
    ];
    if (inside(midpoint)) {
      length += Math.hypot(q.p[0] - s.p[0], q.p[1] - s.p[1]);
    }
  }
  return length;
}

// Intersection of segment AB with room edge E1E2. Returns {t, p} where t is
// the position along AB in [0, 1] and p is the intersection point taken on
// the edge; returns null when the segments are parallel or do not meet.
function segmentEdgeIntersection(a, b, e1, e2) {
  var rx = b[0] - a[0], ry = b[1] - a[1];
  var sx = e2[0] - e1[0], sy = e2[1] - e1[1];
  var den = rx * sy - ry * sx;
  if (den === 0) return null;

  var qx = e1[0] - a[0], qy = e1[1] - a[1];
  var t = (qx * sy - qy * sx) / den;
  var u = (qx * ry - qy * rx) / den;
  var EPS = 1e-12;
  if (t < -EPS || t > 1 + EPS || u < -EPS || u > 1 + EPS) return null;

  t = Math.min(1, Math.max(0, t));
  u = Math.min(1, Math.max(0, u));
  var p = [e1[0] + sx * u, e1[1] + sy * u];
  return { t: t, p: p };
}

export default planarLength;

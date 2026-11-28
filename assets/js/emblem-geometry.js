/*
 * ZynAIde emblem geometry — single source of truth.
 * Traced from the official emblem. Units: emblem radius ≈ 1, origin at the
 * central node, y pointing up. Used by the WebGL sculpture, the SVG assets,
 * the agent network and the ecosystem illustrations.
 */
(function (root) {
  var W = 0.84; // half-width of the hexagon (original proportions, slightly narrower than a regular hexagon)

  var nodes = {
    C:  [0, 0],
    T:  [0, 1.0],
    UL: [-W, 0.5],
    UR: [W, 0.5],
    LL: [-W, -0.5],
    LR: [W, -0.5],
    B:  [0, -1.0],
    // Points on the central Z (not drawn as spheres)
    J1: [0.31, 0.49],   // top bar meets diagonal
    J2: [-0.31, -0.49], // bottom bar meets diagonal
    E1: [-0.16, 0.49],  // free end of top bar
    E2: [0.16, -0.49]   // free end of bottom bar
  };

  var sphereNodes = ['C', 'T', 'UL', 'UR', 'LL', 'LR', 'B'];

  // Network beams (cylinders). layer: z offset group.
  var beams = [
    // outer hexagon
    ['T', 'UL', 'hex'], ['T', 'UR', 'hex'], ['UL', 'LL', 'hex'],
    ['UR', 'LR', 'hex'], ['LL', 'B', 'hex'], ['LR', 'B', 'hex'],
    // interlaced triangles
    ['T', 'LL', 'star'], ['T', 'LR', 'star'], ['UL', 'B', 'star'], ['UR', 'B', 'star'],
    // through-diagonal
    ['UL', 'C', 'diag'], ['C', 'LR', 'diag']
  ];

  // Graph used for the energy propagation (includes the Z path).
  var graphEdges = beams.map(function (b) { return [b[0], b[1]]; }).concat([
    ['E1', 'J1'], ['J1', 'UR'], ['J1', 'C'], ['C', 'J2'], ['LL', 'J2'], ['J2', 'E2']
  ]);

  var dims = {
    beamRadius: 0.043,
    nodeRadius: 0.125,
    centerRadius: 0.13,
    zHalf: 0.047,     // half thickness of the Z strokes (in plane)
    zDepth: 0.06,     // half depth of the Z (towards viewer)
    layerZ: { hex: 0.0, star: -0.06, diag: 0.0, Z: 0.075 }
  };

  // Z as three convex quads (counter-clockwise), ends cut parallel to the diagonal.
  function zQuads() {
    var h = dims.zHalf;
    var d = [0.31 * 2, 0.49 * 2];
    var len = Math.hypot(d[0], d[1]);
    var dx = d[0] / len, dy = d[1] / len;
    var k = h / dy; // step along the diagonal that moves y by h
    var hw = h / Math.sin(Math.atan2(dy, dx)); // exact horizontal half width of the diagonal band
    var J1 = nodes.J1, J2 = nodes.J2, E1 = nodes.E1, E2 = nodes.E2;
    var top = [
      [E1[0] - dx * k, J1[1] - h], [W, J1[1] - h], [W, J1[1] + h], [E1[0] + dx * k, J1[1] + h]
    ];
    var diag = [
      [J2[0] - hw, J2[1]], [J2[0] + hw, J2[1]], [J1[0] + hw, J1[1]], [J1[0] - hw, J1[1]]
    ];
    var bottom = [
      [-W, J2[1] - h], [E2[0] - dx * k, J2[1] - h], [E2[0] + dx * k, J2[1] + h], [-W, J2[1] + h]
    ];
    return [
      { quad: top, a: 'E1', b: 'UR' },
      { quad: diag, a: 'J2', b: 'J1' },
      { quad: bottom, a: 'LL', b: 'E2' }
    ];
  }

  // Dijkstra arrival distances from the central node.
  function arrivals() {
    var dist = {}, done = {};
    Object.keys(nodes).forEach(function (k) { dist[k] = Infinity; });
    dist.C = 0;
    for (;;) {
      var u = null;
      Object.keys(dist).forEach(function (k) { if (!done[k] && (u === null || dist[k] < dist[u])) u = k; });
      if (u === null || dist[u] === Infinity) break;
      done[u] = true;
      graphEdges.forEach(function (e) {
        var v = e[0] === u ? e[1] : (e[1] === u ? e[0] : null);
        if (!v) return;
        var a = nodes[u], b = nodes[v];
        var nd = dist[u] + Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (nd < dist[v]) dist[v] = nd;
      });
    }
    var max = 0;
    Object.keys(dist).forEach(function (k) { if (dist[k] > max) max = dist[k]; });
    return { dist: dist, max: max };
  }

  // Signature gradient (cyan → electric blue → violet), measured on the original.
  var gradientStops = [
    [0.00, '#14F1F6'],
    [0.38, '#22B7EC'],
    [0.62, '#3D7FE4'],
    [0.82, '#5A4FE0'],
    [1.00, '#7B2BD9']
  ];
  // Direction of the gradient: top-left (cyan) to bottom-right (violet).
  var gradientDir = [-0.35, 0.94];

  root.ZynEmblem = {
    nodes: nodes,
    sphereNodes: sphereNodes,
    beams: beams,
    graphEdges: graphEdges,
    dims: dims,
    zQuads: zQuads,
    arrivals: arrivals,
    gradientStops: gradientStops,
    gradientDir: gradientDir
  };
  if (typeof module !== 'undefined') module.exports = root.ZynEmblem;
})(typeof window !== 'undefined' ? window : globalThis);

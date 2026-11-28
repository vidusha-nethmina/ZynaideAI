/*
 * ZynAIde — "Intelligence Awakens"
 * A dependency-free WebGL renderer that reconstructs the official emblem as a
 * metallic sculpture and choreographs its awakening:
 *   I   Dormant Intelligence  — brushed titanium, moonlight reflections
 *   II  The First Signal      — ice-cyan light ignites the central node and travels the Z
 *   III Collective Intelligence — energy propagates; blue, then violet emerge
 *   IV  Fully Awakened        — the original cyan → blue → violet identity, held
 * Modes: 'awaken' (hero) and 'converge' (closing: parts drift together, already awake).
 */
(function () {
  'use strict';
  var G = window.ZynEmblem;

  // ---------- tiny mat4 helpers ----------
  function persp(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
  }
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
      var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
      o[i * 4 + j] = s;
    }
    return o;
  }
  function rotY(t) { var c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  function rotX(t) { var c = Math.cos(t), s = Math.sin(t); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  function rotZ(t) { var c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function trans(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }

  // ---------- geometry ----------
  function buildGeometry() {
    var A = G.arrivals();
    var N = G.nodes, D = G.dims;
    var V = []; // pos3 nor3 arr kind off3  => 11 floats
    var I = [];
    var maxArr = 0;
    var partSeed = 0;

    function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    function partOffset(cx, cy) {
      partSeed++;
      var len = Math.hypot(cx, cy) || 1;
      var r = 0.7 + rnd(partSeed) * 0.9;
      var ox = (cx / len) * r, oy = (cy / len) * r;
      if (cx === 0 && cy === 0) { ox = 0; oy = 0; }
      return [ox, oy, (rnd(partSeed + 9) - 0.35) * 2.4];
    }
    function arrOnSeg(px, py, a, b) {
      var P = N[a], Q = N[b];
      var dx = Q[0] - P[0], dy = Q[1] - P[1];
      var L2 = dx * dx + dy * dy;
      var t = Math.max(0, Math.min(1, ((px - P[0]) * dx + (py - P[1]) * dy) / L2));
      var L = Math.sqrt(L2);
      return Math.min(A.dist[a] + t * L, A.dist[b] + (1 - t) * L);
    }
    function segDist(px, py, a, b) {
      var P = N[a], Q = N[b];
      var dx = Q[0] - P[0], dy = Q[1] - P[1];
      var t = Math.max(0, Math.min(1, ((px - P[0]) * dx + (py - P[1]) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(px - (P[0] + t * dx), py - (P[1] + t * dy));
    }
    function push(p, n, arr, kind, off) {
      if (arr > maxArr) maxArr = arr;
      V.push(p[0], p[1], p[2], n[0], n[1], n[2], arr, kind, off[0], off[1], off[2]);
      return V.length / 11 - 1;
    }

    // Beams (cylinders, several rings so energy fronts travel smoothly)
    var SEG = 16, RINGS = 12;
    G.beams.forEach(function (bm) {
      var a = bm[0], b = bm[1], z = D.layerZ[bm[2]];
      var P = [N[a][0], N[a][1], z], Q = [N[b][0], N[b][1], z];
      var ax = [Q[0] - P[0], Q[1] - P[1], 0];
      var L = Math.hypot(ax[0], ax[1]);
      ax = [ax[0] / L, ax[1] / L, 0];
      var u = [-ax[1], ax[0], 0], v = [0, 0, 1];
      var off = partOffset((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2);
      var base = V.length / 11;
      for (var r = 0; r <= RINGS; r++) {
        var t = r / RINGS;
        var cx = P[0] + (Q[0] - P[0]) * t, cy = P[1] + (Q[1] - P[1]) * t;
        var arr = arrOnSeg(cx, cy, a, b);
        for (var s = 0; s <= SEG; s++) {
          var th = (s / SEG) * Math.PI * 2;
          var n = [u[0] * Math.cos(th) + v[0] * Math.sin(th), u[1] * Math.cos(th) + v[1] * Math.sin(th), Math.sin(th)];
          push([cx + n[0] * D.beamRadius, cy + n[1] * D.beamRadius, z + n[2] * D.beamRadius], n, arr, 0, off);
        }
      }
      for (r = 0; r < RINGS; r++) for (var s2 = 0; s2 < SEG; s2++) {
        var i0 = base + r * (SEG + 1) + s2, i1 = i0 + 1, i2 = i0 + SEG + 1, i3 = i2 + 1;
        I.push(i0, i2, i1, i1, i2, i3);
      }
    });

    // The sculptural Z (extruded, ends cut parallel to the diagonal)
    var zEdges = [[['E1', 'J1'], ['J1', 'UR']], [['J2', 'C'], ['C', 'J1']], [['LL', 'J2'], ['J2', 'E2']]];
    G.zQuads().forEach(function (piece, qi) {
      var q = piece.quad, zc = D.layerZ.Z, dz = D.zDepth, NU = 14, NV = 4;
      var cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
      var off = partOffset(cx * 1.2 + 0.001, cy * 1.2);
      function arrAt(x, y) {
        var best = Infinity, bd = Infinity;
        zEdges[qi].forEach(function (e) {
          var d = segDist(x, y, e[0], e[1]);
          if (d < bd) { bd = d; best = arrOnSeg(x, y, e[0], e[1]); }
        });
        return best;
      }
      function bil(uu, vv) {
        var x0 = q[0][0] + (q[1][0] - q[0][0]) * uu, y0 = q[0][1] + (q[1][1] - q[0][1]) * uu;
        var x1 = q[3][0] + (q[2][0] - q[3][0]) * uu, y1 = q[3][1] + (q[2][1] - q[3][1]) * uu;
        return [x0 + (x1 - x0) * vv, y0 + (y1 - y0) * vv];
      }
      // diag quad runs bottom→top along its 0→3 edge; others along 0→1
      var along01 = qi !== 1;
      [1, -1].forEach(function (side) {
        var base = V.length / 11;
        for (var i = 0; i <= NU; i++) for (var j = 0; j <= NV; j++) {
          var uu = along01 ? i / NU : j / NV, vv = along01 ? j / NV : i / NU;
          var p = bil(uu, vv);
          push([p[0], p[1], zc + side * dz], [0, 0, side], arrAt(p[0], p[1]), 2, off);
        }
        for (i = 0; i < NU; i++) for (j = 0; j < NV; j++) {
          var a0 = base + i * (NV + 1) + j, a1 = a0 + 1, a2 = a0 + NV + 1, a3 = a2 + 1;
          if (side > 0) I.push(a0, a2, a1, a1, a2, a3); else I.push(a0, a1, a2, a1, a3, a2);
        }
      });
      // sides
      for (var e = 0; e < 4; e++) {
        var p0 = q[e], p1 = q[(e + 1) % 4];
        var ex = p1[0] - p0[0], ey = p1[1] - p0[1], el = Math.hypot(ex, ey);
        var nrm = [ey / el, -ex / el, 0];
        var steps = el > 0.3 ? NU : 2;
        var b0 = V.length / 11;
        for (var k = 0; k <= steps; k++) {
          var x = p0[0] + ex * k / steps, y = p0[1] + ey * k / steps, ar = arrAt(x, y);
          push([x, y, zc + dz], nrm, ar, 2, off);
          push([x, y, zc - dz], nrm, ar, 2, off);
        }
        for (k = 0; k < steps; k++) {
          var c0 = b0 + k * 2;
          I.push(c0, c0 + 1, c0 + 2, c0 + 2, c0 + 1, c0 + 3);
        }
      }
    });

    // Nodes (spheres)
    var halos = [];
    G.sphereNodes.forEach(function (k) {
      var c = N[k], R = k === 'C' ? D.centerRadius : D.nodeRadius, z = k === 'C' ? 0.02 : 0;
      var off = partOffset(c[0] * 1.3, c[1] * 1.3);
      if (k === 'C') off = [0, 0, 1.6];
      var arr = A.dist[k];
      var LAT = 14, LON = 22, base = V.length / 11;
      for (var i = 0; i <= LAT; i++) {
        var th = (i / LAT) * Math.PI;
        for (var j = 0; j <= LON; j++) {
          var ph = (j / LON) * Math.PI * 2;
          var n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
          push([c[0] + n[0] * R, c[1] + n[1] * R, z + n[2] * R], n, arr, 1, off);
        }
      }
      for (i = 0; i < LAT; i++) for (j = 0; j < LON; j++) {
        var a0 = base + i * (LON + 1) + j, a1 = a0 + 1, a2 = a0 + LON + 1, a3 = a2 + 1;
        I.push(a0, a1, a2, a1, a3, a2);
      }
      halos.push(c[0], c[1], z + 0.05, arr, k === 'C' ? 1 : 0, off[0], off[1], off[2]);
    });

    // normalise arrivals to 0..1
    for (var vi = 6; vi < V.length; vi += 11) V[vi] /= maxArr;
    for (var hi = 3; hi < halos.length; hi += 8) halos[hi] /= maxArr;
    return { verts: new Float32Array(V), idx: new Uint16Array(I), halos: new Float32Array(halos) };
  }

  // ---------- shaders ----------
  var COMMON = [
    'vec3 toLin(vec3 c){return pow(c,vec3(2.2));}',
    'vec3 grad(float s){',
    ' vec3 c0=vec3(0.078,0.945,0.965),c1=vec3(0.133,0.718,0.925),c2=vec3(0.239,0.498,0.894),c3=vec3(0.353,0.31,0.878),c4=vec3(0.482,0.169,0.851);',
    ' vec3 c; if(s<0.38)c=mix(c0,c1,s/0.38); else if(s<0.62)c=mix(c1,c2,(s-0.38)/0.24); else if(s<0.82)c=mix(c2,c3,(s-0.62)/0.2); else c=mix(c3,c4,(s-0.82)/0.18);',
    ' return toLin(c);}',
    'float gradS(vec2 p){return clamp(0.46-dot(p,vec2(-0.35,0.94))/1.9,0.0,1.0);}',
    'float wake(float arr,float p){float tr=0.05+arr*0.6;return smoothstep(tr,tr+0.17,p);}',
    'float front(float arr,float p){float tr=0.05+arr*0.6;float x=(p-tr-0.03)/0.045;return exp(-x*x)*step(0.0001,p)*(1.0-smoothstep(0.7,0.95,p));}'
  ].join('\n');

  var VS = [
    'attribute vec3 aPos;attribute vec3 aNor;attribute float aArr;attribute float aKind;attribute vec3 aOff;',
    'uniform mat4 uVP;uniform mat4 uModel;uniform float uConv;',
    'varying vec3 vN;varying vec3 vW;varying vec3 vP;varying float vArr;varying float vKind;',
    'void main(){',
    ' float c=1.0-uConv; c=c*c*(3.0-2.0*c);',
    ' vec3 p=aPos+aOff*c;',
    ' vec4 w=uModel*vec4(p,1.0);',
    ' vW=w.xyz; vN=mat3(uModel)*aNor; vP=aPos; vArr=aArr; vKind=aKind;',
    ' gl_Position=uVP*w;}'
  ].join('\n');

  var FS = [
    'precision highp float;',
    'uniform vec3 uCam;uniform float uP;uniform float uTime;uniform float uConv;',
    'varying vec3 vN;varying vec3 vW;varying vec3 vP;varying float vArr;varying float vKind;',
    COMMON,
    'vec3 env(vec3 r){',
    ' vec3 base=mix(vec3(0.035,0.03,0.045),vec3(0.16,0.15,0.19),smoothstep(-0.7,0.9,r.y));\n vec3 L3=normalize(vec3(-0.1,0.25,1.0)); float d3=max(dot(r,L3),0.0);\n base+=vec3(0.55,0.56,0.62)*(pow(d3,5.0)*0.55+pow(d3,60.0)*0.6);',
    ' vec3 L1=normalize(vec3(-0.55,0.75,0.55)); float d1=max(dot(r,L1),0.0);',
    ' vec3 L2=normalize(vec3(0.85,0.15,0.45)); float d2=max(dot(r,L2),0.0);',
    ' float band=exp(-pow((r.y+0.08)*5.5,2.0));',
    ' return base+vec3(0.92,0.93,1.0)*(pow(d1,22.0)*2.4+pow(d1,4.0)*0.32)+vec3(0.62,0.66,0.78)*pow(d2,36.0)*1.1+vec3(0.42,0.42,0.5)*band*0.45;}',
    'void main(){',
    ' vec3 N=normalize(vN); vec3 V=normalize(uCam-vW); if(dot(N,V)<0.0)N=-N;',
    ' vec3 R=reflect(-V,N);',
    ' float fres=pow(1.0-max(dot(N,V),0.0),3.0);',
    // brushed titanium: subtle streaks along the emblem
    ' float brush=0.92+0.08*sin(vP.x*90.0+vP.y*35.0);',
    ' vec3 silver=toLin(vec3(0.79,0.79,0.82));',
    ' vec3 metal=env(R)*mix(silver,vec3(1.0),fres)*brush;',
    ' metal+=silver*max(dot(N,normalize(vec3(-0.4,0.6,0.7))),0.0)*0.06;',
    ' float w=wake(vArr,uP); float fr=front(vArr,uP);',
    ' float hueMix=smoothstep(0.45,0.97,uP);',
    ' vec3 cyan=toLin(vec3(0.384,0.875,0.91));',
    ' vec3 tgt=mix(cyan,grad(gradS(vP.xy)),hueMix);',
    ' float breathe=1.0+0.06*sin(uTime*0.7-vArr*5.0)*hueMix;',
    ' float kindBoost=vKind>1.5?1.12:(vKind>0.5?1.05:1.0);',
    ' vec3 emis=tgt*(0.72+0.5*(1.0-hueMix))*breathe*kindBoost;',
    ' vec3 col=metal*1.35*(1.0-0.82*w)+metal*tgt*0.45*w+emis*w*0.85;',
    ' col+=tgt*fres*w*0.55;',
    ' col+=cyan*fr*2.2;',
    ' col=(col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);',
    ' gl_FragColor=vec4(pow(clamp(col,0.0,1.0),vec3(1.0/2.2)),1.0);}'
  ].join('\n');

  var HVS = [
    'precision highp float;',
    'attribute vec3 aPos;attribute float aArr;attribute float aCenter;attribute vec3 aOff;',
    'uniform mat4 uVP;uniform mat4 uModel;uniform float uConv;uniform float uSize;uniform float uP;',
    'varying float vArr;varying float vCenter;varying vec2 vXY;',
    'void main(){float c=1.0-uConv;c=c*c*(3.0-2.0*c);vec4 w=uModel*vec4(aPos+aOff*c,1.0);',
    ' gl_Position=uVP*w; vArr=aArr; vCenter=aCenter; vXY=aPos.xy;',
    ' float spark=aCenter*(1.0+2.2*smoothstep(0.0,0.04,uP)*(1.0-smoothstep(0.12,0.3,uP)));',
    ' gl_PointSize=uSize*(1.0+spark*0.6)/gl_Position.w;}'
  ].join('\n');

  var HFS = [
    'precision highp float;',
    'uniform float uP;uniform float uTime;uniform float uIntensity;',
    'varying float vArr;varying float vCenter;varying vec2 vXY;',
    COMMON,
    'void main(){',
    ' float d=length(gl_PointCoord-0.5)*2.0; if(d>1.0)discard;',
    ' float a=exp(-d*d*5.0)*(1.0-d);',
    ' float w=wake(vArr,uP); float fr=front(vArr,uP);',
    ' float hueMix=smoothstep(0.45,0.97,uP);',
    ' vec3 cyan=vec3(0.384,0.875,0.91);',
    ' vec3 tgt=mix(cyan,pow(grad(gradS(vXY)),vec3(1.0/2.2)),hueMix);',
    ' float spark=vCenter*smoothstep(0.0,0.03,uP)*(1.0-smoothstep(0.15,0.4,uP))*1.4;',
    ' float moon=0.05*(1.0-w);',
    ' float k=(w*0.42+fr*0.9+spark)*uIntensity;',
    ' vec3 c=tgt*k+vec3(0.8,0.82,0.9)*moon;',
    ' float al=a*(k+moon);',
    ' gl_FragColor=vec4(c*a,al*0.55);}'
  ].join('\n');

  function compile(gl, vs, fs) {
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  var GEOM = null;

  // ---------- renderer ----------
  function EmblemGL(canvas, opts) {
    opts = opts || {};
    this.canvas = canvas;
    this.mode = opts.mode || 'awaken';
    this.reduced = !!opts.reducedMotion;
    this.onStage = opts.onStage || function () {};
    this.onProgress = opts.onProgress || function () {};
    this.pointerTarget = opts.pointerTarget || null;
    this.dprCap = opts.dprCap || (Math.min(window.innerWidth, window.innerHeight) < 700 ? 1.5 : 1.75);
    this.timeline = opts.timeline || { dormant: 1.8, duration: 7.4 };

    var gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }) ||
             canvas.getContext('experimental-webgl', { antialias: true, alpha: true });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;

    if (!GEOM) GEOM = buildGeometry();
    this.prog = compile(gl, VS, FS);
    this.hprog = compile(gl, HVS, HFS);

    this.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, GEOM.verts, gl.STATIC_DRAW);
    this.ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, GEOM.idx, gl.STATIC_DRAW);
    this.hbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.hbo); gl.bufferData(gl.ARRAY_BUFFER, GEOM.halos, gl.STATIC_DRAW);
    this.count = GEOM.idx.length;
    this.hcount = GEOM.halos.length / 8;

    var self = this;
    function locs(p, names) { var o = {}; names.forEach(function (n) { o[n] = n.charAt(0) === 'a' ? gl.getAttribLocation(p, n) : gl.getUniformLocation(p, n); }); return o; }
    this.L = locs(this.prog, ['aPos', 'aNor', 'aArr', 'aKind', 'aOff', 'uVP', 'uModel', 'uConv', 'uCam', 'uP', 'uTime']);
    this.H = locs(this.hprog, ['aPos', 'aArr', 'aCenter', 'aOff', 'uVP', 'uModel', 'uConv', 'uSize', 'uP', 'uTime', 'uIntensity']);

    this.yaw = 0; this.pitch = 0; this.tyaw = 0; this.tpitch = 0;
    this.p = this.reduced || this.mode === 'converge' ? 1.2 : 0;
    this.conv = this.mode === 'converge' && !this.reduced ? 0 : 1;
    this.stage = -1;
    this.scrollDriven = !!opts.scrollDriven;
    this.scrollP = 0;
    this.running = false;
    this.visible = true;
    this.start = performance.now();
    this.convStart = null;
    this.frameTimes = [];
    this.dpr = Math.min(window.devicePixelRatio || 1, this.dprCap);

    this._onMove = function (e) {
      var r = (self.pointerTarget || canvas).getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      var y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      self.tyaw = Math.max(-1, Math.min(1, x)) * 0.42;
      self.tpitch = Math.max(-1, Math.min(1, y)) * 0.22;
    };
    this._onLeave = function () { self.tyaw = 0; self.tpitch = 0; };
    if (!this.reduced && window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', this._onMove, { passive: true });
      document.addEventListener('pointerleave', this._onLeave);
    }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.stop(); if (opts.onLost) opts.onLost(); });

    this._resize = function () { self.resize(); if (!self.running) self.draw(performance.now()); };
    window.addEventListener('resize', this._resize);
    if ('ResizeObserver' in window) { this.ro = new ResizeObserver(this._resize); this.ro.observe(canvas); }
    this.resize();

    if ('IntersectionObserver' in window) {
      this.io = new IntersectionObserver(function (en) {
        self.visible = en[0].isIntersecting;
        if (self.visible) {
          if (self.mode === 'converge' && self.convStart === null && !self.reduced) self.convStart = performance.now();
          self.play();
        } else self.stop();
      }, { threshold: 0.05 });
      this.io.observe(canvas);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) self.stop(); else if (self.visible) self.play(); });

    if (this.reduced) { this.reportStage(3); this.draw(performance.now()); }
    else this.play();
  }

  EmblemGL.prototype.resize = function () {
    var c = this.canvas, w = c.clientWidth, h = c.clientHeight;
    var W = Math.max(1, Math.round(w * this.dpr)), H = Math.max(1, Math.round(h * this.dpr));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  };

  EmblemGL.prototype.setScrollDriven = function (on) { this.scrollDriven = !!on; };
  EmblemGL.prototype.setScrollProgress = function (v) { this.scrollP = Math.max(0, Math.min(1, v)); };

  EmblemGL.prototype.replay = function () {
    if (this.reduced) return;
    this.start = performance.now();
    this.p = 0; this.stage = -1;
    this.play();
  };

  EmblemGL.prototype.play = function () {
    if (this.running || this.reduced) return;
    this.running = true;
    var self = this;
    function loop(t) {
      if (!self.running) return;
      self.tick(t);
      self.draw(t);
      self.raf = requestAnimationFrame(loop);
    }
    this.raf = requestAnimationFrame(loop);
  };
  EmblemGL.prototype.stop = function () { this.running = false; if (this.raf) cancelAnimationFrame(this.raf); };

  EmblemGL.prototype.reportStage = function (s) {
    if (s !== this.stage) { this.stage = s; this.onStage(s); }
  };

  EmblemGL.prototype.tick = function (t) {
    // adaptive resolution
    if (this.last) {
      this.frameTimes.push(t - this.last);
      if (this.frameTimes.length > 90) {
        var avg = this.frameTimes.reduce(function (a, b) { return a + b; }, 0) / this.frameTimes.length;
        this.frameTimes.length = 0;
        if (avg > 30 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.35); this.resize(); }
      }
    }
    this.last = t;

    if (this.mode === 'awaken') {
      var el = (t - this.start) / 1000, tl = this.timeline;
      var u = Math.max(0, Math.min(1, (el - tl.dormant) / tl.duration));
      var eased = u * u * (3 - 2 * u);
      var pTime = Math.min(1.2, (0.55 * u + 0.45 * eased) * 1.02 + Math.max(0, el - tl.dormant - tl.duration) * 0.02);
      if (this.scrollDriven) {
        // the first signal plays by itself; scrolling carries it the rest of the way (and back)
        var goal = Math.max(Math.min(pTime, 0.22), Math.min(1.2, this.scrollP * 1.25));
        this.p += (goal - this.p) * 0.09;
        if (Math.abs(goal - this.p) < 0.0005) this.p = goal;
      } else this.p = Math.max(this.p, pTime);
      var s = (el < tl.dormant && this.p < 0.02) ? 0 : this.p < 0.3 ? 1 : this.p < 0.85 ? 2 : 3;
      this.reportStage(s);
      this.onProgress(Math.min(1, this.p));
    } else if (this.convStart !== null) {
      var k = Math.min(1, (t - this.convStart) / 3600);
      this.conv = 1 - Math.pow(1 - k, 3);
    }
    var idle = Math.sin(t / 1000 * 0.32) * 0.16;
    this.yaw += (this.tyaw + idle - this.yaw) * 0.045;
    this.pitch += (this.tpitch + Math.sin(t / 1000 * 0.21) * 0.05 - this.pitch) * 0.045;
  };

  EmblemGL.prototype.draw = function (t) {
    var gl = this.gl, c = this.canvas;
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, c.width, c.height);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var aspect = c.width / c.height;
    var fov = 0.48;
    // keep the emblem framed on tall (mobile) canvases
    var dist = (this.mode === 'converge' ? 5.6 : 5.0) * Math.max(1, 0.9 / aspect);
    var proj = persp(fov, aspect, 0.1, 50);
    var view = trans(0, 0, -dist);
    var vp = mul(proj, view);
    var spin = this.mode === 'converge' ? (1 - this.conv) * 1.4 : 0;
    var model = mul(rotY(this.yaw + spin), mul(rotX(this.pitch), rotZ(this.mode === 'converge' ? (1 - this.conv) * -0.25 : 0)));
    var time = t / 1000;

    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.useProgram(this.prog);
    var L = this.L;
    gl.uniformMatrix4fv(L.uVP, false, vp);
    gl.uniformMatrix4fv(L.uModel, false, model);
    gl.uniform1f(L.uConv, this.conv);
    gl.uniform3f(L.uCam, 0, 0, dist);
    gl.uniform1f(L.uP, this.p);
    gl.uniform1f(L.uTime, time);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    var st = 44;
    function attr(loc, n, off) { if (loc < 0) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, st, off * 4); }
    attr(L.aPos, 3, 0); attr(L.aNor, 3, 3); attr(L.aArr, 1, 6); attr(L.aKind, 1, 7); attr(L.aOff, 3, 8);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    [L.aPos, L.aNor, L.aArr, L.aKind, L.aOff].forEach(function (l) { if (l >= 0) gl.disableVertexAttribArray(l); });

    // restrained bloom: soft halos around nodes
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.hprog);
    var H = this.H;
    gl.uniformMatrix4fv(H.uVP, false, vp);
    gl.uniformMatrix4fv(H.uModel, false, model);
    gl.uniform1f(H.uConv, this.conv);
    gl.uniform1f(H.uP, this.p);
    gl.uniform1f(H.uTime, time);
    gl.uniform1f(H.uIntensity, this.mode === 'converge' ? 0.75 * this.conv : 1.0);
    gl.uniform1f(H.uSize, c.height * 0.62);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.hbo);
    var hs = 32;
    function hattr(loc, n, off) { if (loc < 0) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, hs, off * 4); }
    hattr(H.aPos, 3, 0); hattr(H.aArr, 1, 3); hattr(H.aCenter, 1, 4); hattr(H.aOff, 3, 5);
    gl.drawArrays(gl.POINTS, 0, this.hcount);
    [H.aPos, H.aArr, H.aCenter, H.aOff].forEach(function (l) { if (l >= 0) gl.disableVertexAttribArray(l); });
  };

  EmblemGL.supported = function () {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  };

  window.ZynEmblemGL = EmblemGL;
})();

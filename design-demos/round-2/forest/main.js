(function () {
  var canvas = document.getElementById('scene'), one = document.body.classList.contains('one');
  var gl = G.init(canvas), R = D.rng(11), GAP = 17;
  if (gl) scene();
  rings();

  function scene() {
    var hx = G.hex, stops = [].slice.call(document.querySelectorAll('[data-stop]')), N = one ? 2 : stops.length;
    var LEN = N * GAP + 70;
    function pathX(z) { return Math.sin(z * .045) * 3.2; }
    function height(x, z) {
      var d = Math.abs(x - pathX(z)), e = D.clamp((d - 3) / 16, 0, 1);
      return e * e * 5.5 * (.6 + .4 * Math.sin(x * .11 + z * .05)) + Math.sin(x * .31) * Math.cos(z * .27) * .22 * e;
    }
    // Lists of instances. Branch: from, to, r0, r1, colour. Leaf: pos, size, colour, phase.
    var br = { a: [], b: [], r: [], c: [] }, lf = { p: [], c: [] }, sh = [];
    function branch(a, b, r0, r1, c) { br.a.push(a[0], a[1], a[2]); br.b.push(b[0], b[1], b[2]); br.r.push(r0, r1); br.c.push(c[0], c[1], c[2]); }
    function leaf(p, s, c) { var k = .9 + R() * .2; lf.p.push(p[0], p[1], p[2], s); lf.c.push(c[0] * k, c[1] * k, c[2] * k, R() * 6.28); }
    var bark = hx('#5b3a34'), bark2 = hx('#7a5548'), birch = hx('#e9e2da');
    var pinks = ['#f7a1c0', '#ee6f9f', '#ffd0df'].map(hx), golds = ['#ff8a2a', '#ffb52e', '#e8502b'].map(hx), greens = ['#1f7a5c', '#2f9a6a', '#176353'].map(hx), far = ['#3f8f5b', '#6cae54', '#2d7a59', '#9cc25b'].map(hx);
    function pick(a) { return a[R() * a.length | 0]; }
    function grow(p, dir, len, r, depth, max, spread, leaves, wood, plane) {
      var q = G.add(p, dir, len); branch(p, q, r, r * .72, wood);
      if (depth === max) { leaf(q, .55 + R() * .5, pick(leaves)); return; }
      if (depth > max - 2) leaf(G.add(q, [R() - .5, R() * .4, R() - .5], .9), .5 + R() * .45, pick(leaves));
      // Two children at every split: a decision tree, drawn literally.
      for (var i = 0; i < 2; i++) {
        var ang = plane + depth * 1.35 + R() * .5, s = i ? 1 : -1, w = spread * (.8 + R() * .5);
        grow(q, G.norm([dir[0] + Math.cos(ang) * s * w, dir[1] + .28, dir[2] + Math.sin(ang) * s * w]), len * (.74 + R() * .12), r * .68, depth + 1, max, spread, leaves, wood, plane);
      }
    }
    function conifer(x, z, h, cols) {
      var y = height(x, z); branch([x, y, z], [x, y + h * .3, z], h * .035, h * .03, bark);
      for (var i = 0; i < 5; i++) { var k = i / 5; branch([x, y + h * (.18 + k * .62), z], [x, y + h * (.5 + k * .55), z], h * (.27 - k * .2), 0, cols[i % cols.length]); }
      sh.push(x, y + .06, z, h * .34);
    }
    function hero(x, z, kind) {
      var y = height(x, z);
      if (kind === 0) grow([x, y - .2, z], [0, 1, 0], 1.75, .3, 0, 6, .62, pinks, bark, R() * 6);
      else grow([x, y - .2, z], [0, 1, 0], 1.95, .27, 0, 6, .52, golds, birch, R() * 6);
      sh.push(x, y + .06, z, 4.2);
    }
    function treeX(i) { return (i % 2 ? -1 : 1) * 4.6; }
    if (one) hero(3.4, -GAP, 0);
    else for (var i = 1; i < N - 1; i++) {
      var z = -i * GAP, side = stops[i].classList.contains('r') ? -1 : 1;
      if (stops[i].id === 'dash') for (var k = 0; k < 6; k++) conifer(pathX(z) + (k < 3 ? -1 : 1) * (6.5 + k % 3 * 2.7), z - k % 3 * 2.5, 7 + R() * 3, greens);
      else hero(pathX(z) + side * 4.6, z, i <= 5 ? 0 : 1);
    }
    for (i = 0; i < (one ? 170 : 620); i++) {
      z = 14 - R() * (LEN + 20); var off = 11 + R() * R() * 60, x = pathX(z) + (R() < .5 ? -off : off);
      if (!one && x < 2 && z > -46) continue; // keep the sky behind the headline clear
      if (R() < .45) conifer(x, z, 5 + R() * 7, [pick(greens), pick(far)]);
      else { var y = height(x, z), h = 2 + R() * 3, col = pick(far); branch([x, y - .2, z], [x + R() - .5, y + h, z], .2, .12, bark2); for (k = 0; k < 4; k++) leaf([x + (R() - .5) * 2.6, y + h + R() * 1.8, z + (R() - .5) * 2.6], 1.1 + R() * 1.1, col); sh.push(x, y + .06, z, 2.6); }
    }
    // Meshes
    var cyl = [], S = 7; for (i = 0; i < S; i++) { var a0 = i / S * 6.2832, a1 = (i + 1) / S * 6.2832; [[a0, 0], [a1, 0], [a1, 1], [a0, 0], [a1, 1], [a0, 1]].forEach(function (v) { cyl.push(Math.cos(v[0]), v[1], Math.sin(v[0])); }); }
    var ico = (function () {
      var t = 1.618, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(G.norm);
      var f = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1], p = [], n = [];
      function tri(a, b, c) { var m = G.norm(G.add(G.add(a, b), c)); [a, b, c].forEach(function (q) { p.push(q[0], q[1], q[2]); n.push(m[0], m[1], m[2]); }); }
      for (var i = 0; i < 60; i += 3) { var a = v[f[i]], b = v[f[i + 1]], c = v[f[i + 2]], ab = G.norm(G.add(a, b)), bc = G.norm(G.add(b, c)), ca = G.norm(G.add(c, a)); tri(a, ab, ca); tri(ab, b, bc); tri(ca, bc, c); tri(ab, bc, ca); }
      return { p: p, n: n };
    })();
    var gp = [], W = 74, nz = Math.ceil((LEN + 60) / 2.4), nx = 46;
    function gv(i, j) { var u = i / nx * 2 - 1, x = Math.sign(u) * u * u * W, z = 30 - j * 2.4; x += pathX(z); return [x, height(x, z), z]; }
    for (var j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var A = gv(i, j), B = gv(i + 1, j), C = gv(i + 1, j + 1), E = gv(i, j + 1); [A, C, B, A, E, C].forEach(function (q) { gp.push(q[0], q[1], q[2]); }); }
    var gr = [], grc = []; for (i = 0; i < (one ? 3500 : 12000); i++) { z = 12 - R() * LEN; off = 2 + R() * R() * 17; x = pathX(z) + (R() < .5 ? -off : off); gr.push(x, height(x, z), z, .25 + R() * .5); var fl = R(), gc = fl < .06 ? hx('#fff4c7') : fl < .1 ? hx('#ff8fb3') : fl < .55 ? hx('#5fa34f') : hx('#86bd55'); grc.push(gc[0], gc[1], gc[2], R() * 6.28); }

    var light = 'uniform vec3 uSun,uSunC,uAmb,uFog,uTop,uEye;uniform float uNight;' +
      'vec3 lit(vec3 c,vec3 n,vec3 p){float d=max(0.,dot(n,uSun))*.85+.15*max(0.,dot(n,vec3(-uSun.x,.3,-uSun.z)));vec3 l=uAmb*(.86+.3*n.y)+uSunC*d*1.12;return c*l;}' +
      'vec3 fog(vec3 c,vec3 p){float d=length(p-uEye);float f=1.-exp(-pow(max(0.,d-9.)/52.,1.35));vec3 v=normalize(p-uEye);float s=pow(max(0.,dot(v,uSun)),6.);return mix(c,uFog+uSunC*s*.18,f);}';
    var out = 'out vec4 o;';
    var pB = G.prog(gl, 'layout(location=0)in vec3 v;layout(location=1)in vec3 a;layout(location=2)in vec3 b;layout(location=3)in vec2 r;layout(location=4)in vec3 c;uniform mat4 uVP;uniform float uT;out vec3 P,N,C;void main(){vec3 d=b-a;vec3 y=normalize(d);vec3 x=normalize(abs(y.y)>.99?vec3(1,0,0):cross(y,vec3(0,1,0)));vec3 z=cross(x,y);vec3 n=x*v.x+z*v.z;P=mix(a,b,v.y)+n*mix(r.x,r.y,v.y);float h=max(0.,P.y);P.x+=sin(uT*.9+P.z*.25)*h*h*.0022;N=normalize(n+y*(r.x-r.y)/max(.2,length(d)));C=c;gl_Position=uVP*vec4(P,1);}',
      'in vec3 P,N,C;' + out + light + 'void main(){o=vec4(fog(lit(C,normalize(N),P),P),1);}');
    var pL = G.prog(gl, 'layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 p;layout(location=3)in vec4 c;uniform mat4 uVP;uniform float uT;out vec3 P,N,C;void main(){P=p.xyz+v*p.w*vec3(1.,.86,1.);float h=max(0.,P.y);P.x+=sin(uT*.9+P.z*.25)*h*h*.0022+sin(uT*2.1+c.w)*.035;P.y+=sin(uT*1.7+c.w)*.025;N=n;C=c.rgb;gl_Position=uVP*vec4(P,1);}',
      'in vec3 P,N,C;' + out + light + 'void main(){vec3 n=normalize(N);float t=pow(max(0.,dot(normalize(P-uEye),uSun)),3.)*.35;o=vec4(fog(lit(C,n,P)+C*uSunC*t,P),1);}');
    var pG = G.prog(gl, 'layout(location=0)in vec3 v;uniform mat4 uVP;out vec3 P;void main(){P=v;gl_Position=uVP*vec4(v,1);}',
      'in vec3 P;' + out + light + 'void main(){vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.y<0.)n=-n;float d=abs(P.x-sin(P.z*.045)*3.2+sin(P.z*.6)*.1);vec3 g=mix(vec3(.44,.66,.33),vec3(.30,.55,.30),smoothstep(3.,18.,d));vec3 c=mix(vec3(.90,.76,.58),g,smoothstep(1.1,1.35,d));o=vec4(fog(lit(c,n,P),P),1);}');
    var pW = G.prog(gl, 'layout(location=0)in vec3 v;layout(location=1)in vec4 p;layout(location=2)in vec4 c;uniform mat4 uVP;uniform float uT;out vec3 P,C;out float H;void main(){float s=sin(c.w),k=cos(c.w);vec3 q=vec3(v.x*k,v.y,v.x*s)*p.w;q.x+=v.y*v.y*(sin(uT*1.6+p.x*.4+p.z*.3)*.16+.08);P=p.xyz+q;C=c.rgb;H=v.y;gl_Position=uVP*vec4(P,1);}',
      'in vec3 P,C;in float H;' + out + light + 'void main(){o=vec4(fog(lit(C*(.62+.45*H),vec3(0,1,0),P),P),1);}');
    var pS = G.prog(gl, 'layout(location=0)in vec2 v;layout(location=1)in vec4 p;uniform mat4 uVP;out vec2 U;out vec3 P;void main(){U=v;P=p.xyz+vec3(v.x*p.w,0.,v.y*p.w*.8);gl_Position=uVP*vec4(P,1);gl_Position.z-=.004*gl_Position.w;}',
      'in vec2 U;in vec3 P;' + out + light + 'void main(){float a=smoothstep(1.,.1,length(U))*.42*exp(-length(P-uEye)/40.);o=vec4(vec3(.04,.12,.14),a);}');
    var pK = G.prog(gl, 'out vec2 U;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);U=p*2.-1.;gl_Position=vec4(U,.9999,1);}',
      'in vec2 U;' + out + light + 'uniform vec3 uX,uY,uZ;uniform vec2 uF;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){vec3 d=normalize(uZ+uX*U.x*uF.x+uY*U.y*uF.y);vec3 c=mix(uFog,uTop,pow(clamp(d.y*1.7,0.,1.),.62));float s=dot(d,uSun);c+=uSunC*(smoothstep(.9989,.9992,s)*.8+pow(max(0.,s),24.)*.22);vec2 g=vec2(atan(d.x,-d.z),d.y)*90.;vec2 i=floor(g);float r=h(i);c+=step(.985,r)*smoothstep(.35,.0,length(fract(g)-.5))*uNight*smoothstep(.02,.2,d.y);o=vec4(c,1);}');
    var pF = G.prog(gl, 'layout(location=0)in vec4 p;uniform mat4 uVP;uniform float uT,uPx;out float A;void main(){vec3 q=p.xyz+vec3(sin(uT*.5+p.w),sin(uT*.7+p.w*2.)*.5,cos(uT*.4+p.w*1.7))*.9;gl_Position=uVP*vec4(q,1);A=pow(max(0.,sin(uT*1.1+p.w*5.)),2.);gl_PointSize=uPx/gl_Position.w;}',
      'in float A;' + out + 'uniform float uNight;void main(){float d=length(gl_PointCoord-.5);o=vec4(1.,.88,.45,smoothstep(.5,.0,d)*A*uNight);}');

    var mB = G.mesh(gl, [[0, 3, cyl], [1, 3, br.a, 1], [2, 3, br.b, 1], [3, 2, br.r, 1], [4, 3, br.c, 1]], cyl.length / 3, br.r.length / 2);
    var mL = G.mesh(gl, [[0, 3, ico.p], [1, 3, ico.n], [2, 4, lf.p, 1], [3, 4, lf.c, 1]], ico.p.length / 3, lf.p.length / 4);
    var mG = G.mesh(gl, [[0, 3, gp]], gp.length / 3);
    var mW = G.mesh(gl, [[0, 3, [-.13, 0, 0, .13, 0, 0, .02, 1, 0, .02, 0, 0, .22, 0, 0, .28, .72, 0, -.24, 0, 0, -.06, 0, 0, -.27, .6, 0]], [1, 4, gr, 1], [2, 4, grc, 1]], 9, gr.length / 4);
    var mS = G.mesh(gl, [[0, 2, [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]], [1, 4, sh, 1]], 6, sh.length / 4);
    var ff = []; for (i = 0; i < 260; i++) { z = -(N - 6 + R() * 6.4) * GAP; ff.push(pathX(z) + (R() - .5) * 22, .6 + R() * 4, z, R() * 6.28); }
    var mF = G.mesh(gl, [[0, 4, ff]], ff.length / 4), vaoless = gl.createVertexArray();

    // Time of day: position, sky top, horizon, sunlight, ambient, sun height
    var K = [[0, '#6fa3e0', '#ffc9b4', '#ffb48a', '#8f93b8', .22], [.28, '#2f8fe6', '#cdeef5', '#fff2cf', '#8fa6b8', .85], [.6, '#5a8be0', '#ffd08a', '#ffbf69', '#9a8fa3', .42], [.8, '#3a2a78', '#f4776f', '#ff7a5c', '#6d5c90', .1], [1, '#070d2b', '#22386b', '#5a7bd0', '#36467c', .5]].map(function (k) { return [k[0], hx(k[1]), hx(k[2]), hx(k[3]), hx(k[4]), k[5]]; });
    function sky(t) { var i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; var a = K[i], b = K[i + 1], f = D.clamp((t - a[0]) / (b[0] - a[0]), 0, 1), r = []; for (var j = 1; j < 5; j++) r.push(a[j].map(function (v, n) { return v + (b[j][n] - v) * f; })); r.push(a[5] + (b[5] - a[5]) * f); return r; }
    var pos = 0, first = true, clock = document.querySelector('.clock'), px = 0, py = 0, mx = 0, my = 0, centres = [];
    function measure() { centres = stops.map(function (s) { var r = s.getBoundingClientRect(); return r.top + scrollY + r.height / 2; }); }
    if (!one) { measure(); addEventListener('resize', measure); document.fonts && document.fonts.ready.then(measure); }
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    function target() { var y = scrollY + innerHeight / 2; if (y <= centres[0]) return 0; for (var i = 0; i < N - 1; i++) if (y < centres[i + 1]) return i + (y - centres[i]) / (centres[i + 1] - centres[i]); return N - 1; }
    gl.enable(gl.DEPTH_TEST);
    function use(p, V) { gl.useProgram(p.p); var u = p.u; for (var k in V) if (u[k]) { var v = V[k]; typeof v === 'number' ? gl.uniform1f(u[k], v) : v.length === 16 ? gl.uniformMatrix4fv(u[k], false, v) : v.length === 3 ? gl.uniform3fv(u[k], v) : gl.uniform2fv(u[k], v); } }
    var wake = D.loop(canvas, function (t, dt) {
      var to = one ? 1 : target(); pos = first || D.still ? to : pos + (to - pos) * (1 - Math.exp(-dt / 190)); first = false;
      px += (mx - px) * .05; py += (my - py) * .05;
      var asp = G.fit(gl, canvas, 1.25), tall = asp < .8, T = one ? .1 + .03 : pos / (N - 1), s = sky(T), z = -pos * GAP + (tall ? 15 : 12.5), x = pathX(z) + px * 1.1;
      var tt = D.still ? 0 : t / 1000, bob = D.still ? 0 : Math.sin(pos * 9) * .05;
      var side = 0; if (!one && !tall) { var n = Math.round(pos), st = stops[n]; }
      var eye = [x, 2.1 + bob - py * .5, z], tgt = [pathX(z - 14) + px * 2.2, tall ? 2.2 : 3.5 - py * 1.2, z - 14];
      var az = -.55 + T * 1.1, up = s[4], sun = G.norm([Math.sin(az), up, -Math.cos(az)]);
      var fov = tall ? 1.15 : .92, P = G.m.persp(fov, asp, .2, 170), V = G.m.look(eye, tgt), VP = G.m.mul(P, V), f = Math.tan(fov / 2), night = D.clamp((T - .84) / .12, 0, 1);
      var U = { uVP: VP, uT: tt, uSun: sun, uSunC: s[2], uAmb: s[3], uFog: s[1], uTop: s[0], uEye: eye, uNight: night, uX: [V[0], V[4], V[8]], uY: [V[1], V[5], V[9]], uZ: [-V[2], -V[6], -V[10]], uF: [f * asp, f], uPx: canvas.height * .16 };
      gl.clear(gl.DEPTH_BUFFER_BIT);
      use(pG, U); mG.draw(); use(pB, U); mB.draw(); use(pL, U); mL.draw(); use(pW, U); mW.draw();
      gl.bindVertexArray(vaoless); use(pK, U); gl.depthFunc(gl.LEQUAL); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); use(pS, U); mS.draw();
      if (night > 0 && !one) { use(pF, U); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); mF.draw(); gl.bindVertexArray(null); }
      gl.depthMask(true); gl.disable(gl.BLEND);
      if (clock) { var mn = 360 + T * 930, h = Math.floor(mn / 60), m = Math.floor(mn % 60 / 5) * 5; clock.textContent = ((h + 11) % 12 + 1) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' am' : ' pm'); }
      if (D.still) return false;
    });
    // Fireflies are points, not triangles.
    mF.draw = function () { gl.bindVertexArray(fv); gl.drawArrays(gl.POINTS, 0, ff.length / 4); };
    var fv = gl.createVertexArray(); gl.bindVertexArray(fv); gl.bindBuffer(gl.ARRAY_BUFFER, mF.bufs[0]); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    if (D.still) { addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); }
  }

  function rings() {
    var c = document.getElementById('rings'); if (!c) return;
    var x = c.getContext('2d'), n = 3, shown = 3;
    function draw() {
      var s = c.width = c.height = Math.round(c.clientWidth * Math.min(2, devicePixelRatio)), m = s / 2, r0 = s * .47; x.translate(m, m);
      function ring(r, w, col, fill) { x.beginPath(); for (var a = 0; a <= 180; a++) { var t = a / 180 * 6.2832, k = r * (1 + .022 * Math.sin(t * 3 + 1) + .014 * Math.sin(t * 7 + r * .01)); x.lineTo(Math.cos(t) * k, Math.sin(t) * k); } x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (col) { x.strokeStyle = col; x.lineWidth = w; x.stroke(); } }
      ring(r0, 0, null, '#4b2f2a');
      for (var i = 8; i >= 1; i--) { var r = r0 * .95 * (i / 8), on = i <= shown + .001; ring(r, s * .006, on ? '#8a4b2c' : '#e582a4', on ? (i % 2 ? '#ffcf8a' : '#f7b566') : '#f8bdd0'); if (on) for (var j = 1; j < 5; j++) ring(r - r0 * .119 * j / 5, s * .0022, '#c97f45'); }
      if (shown % 1) { ring(r0 * .95 * shown / 8, s * .006, '#8a4b2c', '#ffcf8a'); for (i = Math.floor(shown); i >= 1; i--) ring(r0 * .95 * i / 8, s * .006, '#8a4b2c', i % 2 ? '#ffcf8a' : '#f7b566'); }
      x.beginPath(); x.moveTo(0, 0); x.lineTo(r0 * .5, -r0 * .82); x.lineTo(r0 * .56, -r0 * .76); x.fillStyle = '#4b2f2a'; x.fill();
    }
    var go = 0; function step() { shown += (n - shown) * .18; if (Math.abs(n - shown) < .01) shown = n; draw(); go = shown === n ? 0 : requestAnimationFrame(step); }
    document.addEventListener('episode', function (e) { n = e.detail; if (D.still) shown = n; if (!go) go = requestAnimationFrame(step); });
    addEventListener('resize', draw); draw();
  }
})();

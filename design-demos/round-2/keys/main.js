(function () {
  document.documentElement.classList.add('js');
  var COL = { cap: '#f4eefe', mod: '#8d6bc9', apps: '#ff7038', ml: '#c8ea4a', dash: '#ff9fd0' }, INK = '#2e0f33';
  var rows = [['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'prt', 'ins', 'del'],
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', ['back', 2], 'hm'], [['tab', 1.5], 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', ['\\', 1.5], 'pu'],
    [['caps', 1.75], 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", ['enter', 2.25], 'pd'], [['shift', 2.25], 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', ['shift', 1.75], 'up', 'end'],
    [['ctrl', 1.25], ['opt', 1.25], ['cmd', 1.25], [' ', 6.25], 'cmd', 'fn', 'ctl', 'lt', 'dn', 'rt']];
  var keys = [];
  rows.forEach(function (r, j) { var x = -8; r.forEach(function (k) { var n = k[1] && typeof k !== 'string' ? k[1] : 1, l = typeof k === 'string' ? k : k[0]; keys.push({ l: l, w: n, x: x + n / 2, z: (j - 2.5) * 1.02 + (j ? .12 : -.12), d: 0, v: 0, held: false }); x += n; }); });
  var K = window.KEYS || {}, stack = matchMedia('(max-width:820px),(max-aspect-ratio:5/4)');
  function find(l) { for (var i = 0; i < keys.length; i++) if (keys[i].l === l) return i; return -1; }

  // Loft: stack rounded rectangles into a closed solid. profile = [[inset, y], ...]
  function loft(hw, hd, rad, prof) {
    var P = [], Nn = [], q = 5, rs = prof.map(function (p) {
      var a = [], w = hw - p[0], d = hd - p[0], r = Math.max(.02, Math.min(rad, w, d));
      for (var c = 0; c < 4; c++) for (var i = 0; i <= q; i++) { var t = (c + i / q) * Math.PI / 2, sx = c === 0 || c === 3 ? 1 : -1, sz = c < 2 ? 1 : -1; a.push([sx * (w - r) + Math.cos(t) * r, p[1], sz * (d - r) + Math.sin(t) * r, Math.cos(t), Math.sin(t)]); }
      return a;
    }), n = rs[0].length;
    function slope(i) { var a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)]; return G.norm([b[1] - a[1], b[0] - a[0], 0]); }
    function put(v, i, flat) { P.push(v[0], v[1], v[2]); var s = slope(i); flat ? Nn.push(0, flat, 0) : Nn.push(v[3] * s[0], s[1], v[4] * s[0]); }
    for (var i = 0; i < rs.length - 1; i++) for (var k = 0; k < n; k++) { var A = rs[i][k], B = rs[i][(k + 1) % n], C = rs[i + 1][(k + 1) % n], E = rs[i + 1][k]; put(A, i); put(E, i + 1); put(C, i + 1); put(A, i); put(C, i + 1); put(B, i); }
    var top = rs[rs.length - 1], cy = [0, prof[prof.length - 1][1], 0, 0, 0]; for (k = 0; k < n; k++) { put(cy, 0, 1); put(top[(k + 1) % n], 0, 1); put(top[k], 0, 1); }
    return { p: P, n: Nn };
  }

  function board(canvas, mode) {
    var gl = G.init(canvas); if (!gl) return null;
    var focus = canvas.dataset.one, bg = G.hex(focus ? '#ff7038' : '#cdbcf6');
    var VS = 'layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 o;layout(location=3)in vec4 c;layout(location=4)in float dn;uniform mat4 uVP;uniform float uT,uLift;uniform vec4 uR[6];out vec3 P,N,C,L;out float I,W;void main(){vec3 q=v;q.x+=sign(v.x)*(o.w-1.)*.5;L=v;W=o.w;P=q+o.xyz;P.y+=uLift-dn;for(int i=0;i<6;i++){float d=length(o.xz-uR[i].xy),r=uR[i].z*11.;if(uR[i].z>=0.)P.y-=.13*exp(-pow((d-r)*.75,2.))*exp(-uR[i].z*1.5)*step(.5,c.w+1.);}N=n;C=c.rgb;I=c.w;gl_Position=uVP*vec4(P,1);}';
    var FS = 'in vec3 P,N,C,L;in float I,W;uniform vec3 uEye;uniform vec4 uR[6];uniform vec3 uRC[6];uniform sampler2D uA;uniform float uAO,uFade;uniform vec3 uBg;out vec4 o;void main(){vec3 n=normalize(N),v=normalize(uEye-P),l=normalize(vec3(-.45,.9,.42)),h=normalize(l+v);vec3 c=C;if(I>=0.&&n.y>.93){vec2 u=vec2(L.x+(W>1.2?(W-1.)*.0:0.),L.z);vec2 uv=(u/.76+.5);if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec2 cell=vec2(mod(I,12.),floor(I/12.));float a=texture(uA,(cell+uv)/vec2(12.,7.)).r;c=mix(c,' + 'vec3(.18,.06,.2)' + ',a);}}' +
      'float ao=mix(1.,smoothstep(-.12,.36,L.y)*.62+.38,uAO);float d=max(0.,dot(n,l));vec3 col=c*(vec3(.46,.42,.55)*(.7+.3*n.y)+vec3(.60,.57,.50)*d)*ao;col+=pow(max(0.,dot(n,h)),42.)*.16*ao;' +
      'for(int i=0;i<6;i++)if(uR[i].z>=0.){float q=length(P.xz-uR[i].xy),r=uR[i].z*11.;float w=exp(-pow((q-r)*.62,2.))*exp(-uR[i].z*1.25);col=mix(col,uRC[i]*(.75+.4*d),w*(I>=0.&&n.y>.6?.42:.85));}o=vec4(mix(col,uBg,uFade),1);}';
    var pr = G.prog(gl, VS, FS);
    var ps = G.prog(gl, 'uniform mat4 uVP;uniform float uY;out vec2 U;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;U=p*vec2(13.,8.);gl_Position=uVP*vec4(U.x,uY,U.y,1);}', 'in vec2 U;out vec4 o;uniform vec3 uC;uniform float uS;void main(){vec2 d=abs(U-vec2(.5,.6))-vec2(7.4,2.6);float s=length(max(d,0.))+min(max(d.x,d.y),0.);o=vec4(uC,smoothstep(3.6*uS,-1.6,s)*.5);}');
    // Legends go into one small texture.
    var at = document.createElement('canvas'), cs = 128; at.width = cs * 12; at.height = cs * 7; var tx = gl.createTexture();
    function legends() {
      var x = at.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, at.width, at.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round';
      keys.forEach(function (k, i) {
        var cx = (i % 12 + .5) * cs, cy = (Math.floor(i / 12) + .5) * cs, ar = { up: 0, rt: 1, dn: 2, lt: 3 }[k.l];
        if (ar !== undefined) { x.save(); x.translate(cx, cy); x.rotate(ar * Math.PI / 2); x.beginPath(); x.moveTo(-20, 8); x.lineTo(0, -14); x.lineTo(20, 8); x.stroke(); x.restore(); return; }
        x.font = '900 ' + (k.l.length > 1 ? 34 : K[k.l] || focus === k.l ? 84 : 62) + 'px "M PLUS Rounded 1c", sans-serif'; x.fillText(k.l, cx, cy + 4);
      });
      gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); var ex = gl.getExtension('EXT_texture_filter_anisotropic'); if (ex) gl.texParameterf(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    legends(); if (document.fonts) document.fonts.load('900 60px "M PLUS Rounded 1c"').then(function () { legends(); if (wake) wake(); });
    var cap = loft(.475, .475, .13, [[0, 0], [.012, .1], [.075, .4], [.095, .44], [.125, .458]]), sw = loft(.3, .3, .05, [[0, 0], [0, .2], [.05, .3], [.14, .32]]), st = loft(.1, .1, .02, [[0, .3], [0, .5]]);
    var cas = loft(8.55, 3.75, .55, [[.25, -.95], [.02, -.75], [0, .1], [.06, .2], [.16, .2]]), pl = loft(8.2, 3.35, .3, [[0, 0], [0, .1]]), pcb = loft(8.15, 3.3, .2, [[0, 0], [0, .08]]);
    var off = [], col = [], swc = [], stc = [];
    keys.forEach(function (k, i) { var p = K[k.l], g = p ? p.g : focus === k.l ? 'apps' : k.l.length > 1 && !/^F\d/.test(k.l) ? 'mod' : 'cap', c = G.hex(focus && g === 'apps' ? '#fff36b' : COL[g]); off.push(k.x, 0, k.z, k.w); col.push(c[0], c[1], c[2], i); swc.push(.96, .93, 1, -1); stc.push(1, .44, .22, -1); });
    var one = keys.map(function (k) { return [k.x, 0, k.z, 1]; }).flat(), zero = keys.map(function () { return 0; }), n = keys.length;
    function inst(m, o, c) { return G.mesh(gl, [[0, 3, m.p], [1, 3, m.n], [2, 4, o, 1], [3, 4, c, 1], [4, 1, zero, 1, true]], m.p.length / 3, n); }
    var mc = inst(cap, off, col), ms = inst(sw, one, swc), mt = inst(st, one, stc);
    function solo(m, c) { c = G.hex(c); return G.mesh(gl, [[0, 3, m.p], [1, 3, m.n], [2, 4, [0, 0, 0, 1], 1], [3, 4, [c[0], c[1], c[2], -1], 1], [4, 1, [0], 1]], m.p.length / 3, 1); }
    var mk = solo(cas, focus ? '#f4eefe' : '#4a1d52'), mp = solo(pl, '#c8ea4a'), mb = solo(pcb, '#ff9fd0');
    var tr = []; for (var i = 0; i < 6; i++) tr.push({ x: 0, z: 0, t: -1, c: [0, 0, 0] });
    var next = 0, down = new Float32Array(n), empty = gl.createVertexArray(), VP, eye, asp = 1, yaw = 0, pit = 0, tx0 = 0, ty0 = 0, ex = 0, exT = 0, UR = new Float32Array(24), UC = new Float32Array(18);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    if (focus) keys[find(focus)].held = true;
    var api = {
      press: function (i, c) { var k = keys[i], r = tr[next = (next + 1) % 6]; k.v = 1; r.x = k.x; r.z = k.z; r.t = 0; r.c = G.hex(c || '#ff7038'); if (wake) wake(); },
      aim: function (x, y) { tx0 = x; ty0 = y; }, set: function (v) { exT = v; if (D.still) wake(); },
      hit: function (px, py) { // ray against the plane of the key tops
        if (!VP) return -1; var r = canvas.getBoundingClientRect(), nx = (px - r.left) / r.width * 2 - 1, ny = 1 - (py - r.top) / r.height * 2, best = -1;
        for (var i = 0; i < n; i++) { var k = keys[i], hw = k.w / 2, a = [[-hw, -.5], [hw, -.5], [hw, .5], [-hw, .5]].map(function (q) { var x = k.x + q[0], y = .46, z = k.z + q[1], w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return [(VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w, (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w]; }), s = 0; for (var j = 0; j < 4; j++) { var A = a[j], B = a[(j + 1) % 4]; s += (B[0] - A[0]) * (ny - A[1]) - (B[1] - A[1]) * (nx - A[0]) > 0 ? 1 : -1; } if (Math.abs(s) === 4) best = i; }
        return best;
      }
    };
    var born = 0;
    var wake = D.loop(canvas, function (t, dt) {
      if (!born) born = t; asp = G.fit(gl, canvas, 1.75); var tall = stack.matches, e = 1 - Math.exp(-dt / 160);
      yaw += (tx0 - yaw) * e; pit += (ty0 - pit) * e; ex += (exT - ex) * (D.still ? 1 : 1 - Math.exp(-dt / 110));
      var intro = D.still ? 1 : 1 - Math.pow(1 - D.clamp((t - born) / 1500, 0, 1), 4), ay, ap, dist, c, fov = .6, sx = 0;
      if (mode === 'apart') { ay = .55 - ex * .35; ap = .62 - ex * .3; dist = Math.max(29, 42 / asp) + ex * 5; c = [0, ex * 2.1, 0]; sx = tall ? 0 : ex * .2; }
      else if (focus) { var f = keys[find(focus)]; ay = .36 + yaw * .25; ap = .62 - pit * .15; dist = tall ? 15 : 9.5; c = [f.x + (tall ? .6 : -.2), tall ? -2.2 : .2, f.z + (tall ? 1 : .4)]; sx = tall ? 0 : -.62; }
      else { ay = -.42 + yaw * .28 + (1 - intro) * -.9; ap = .8 - pit * .16; dist = (tall ? Math.max(23, 33 / asp) : Math.max(24.5, 39 / asp)) + (1 - intro) * 9; c = [0, 0, 0]; sx = tall ? 0 : -.46; }
      eye = [c[0] + Math.sin(ay) * Math.cos(ap) * dist, c[1] + Math.sin(ap) * dist, c[2] + Math.cos(ay) * Math.cos(ap) * dist];
      var P = G.m.persp(fov, asp, 1, 90); P[8] = sx; VP = G.m.mul(P, G.m.look(eye, c));
      gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var busy = false;
      for (i = 0; i < 6; i++) { var r = tr[i]; if (r.t >= 0) { r.t += dt / 1000; busy = true; if (r.t > 3.2) r.t = -1; } UR.set([r.x, r.z, r.t, 0], i * 4); UC.set(r.c, i * 3); }
      keys.forEach(function (k, i) { k.v = k.held ? 1 : Math.max(0, k.v - dt / 260); down[i] = (1 - Math.pow(1 - Math.min(1, k.v * 1.6), 3)) * .24; });
      mc.set(4, down);
      gl.useProgram(ps.p); gl.uniformMatrix4fv(ps.u.uVP, false, VP); gl.uniform3fv(ps.u.uC, focus ? [.55, .12, .02] : [.3, .14, .5]); gl.uniform1f(ps.u.uS, 1); gl.uniform1f(ps.u.uY, -1.3 - ex * 3.2);
      gl.bindVertexArray(empty); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND);
      var u = pr.u; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uBg, bg); gl.uniform1f(u.uFade, 0); gl.uniform4fv(u.uR, UR); gl.uniform3fv(u.uRC, UC); gl.uniform1f(u.uT, t / 1000); gl.bindTexture(gl.TEXTURE_2D, tx);
      function L(y, ao, m) { gl.uniform1f(u.uLift, y); gl.uniform1f(u.uAO, ao); m.draw(); }
      L(ex * -2.6, 0, mk); L(-.28 - ex * .1, 0, mb); L(-.12 + ex * 1.9, 0, mp); if (ex > .02) { L(-.05 + ex * 3.5, 0, ms); L(-.05 + ex * 3.5, 0, mt); } L(.06 + ex * 5.6, 1, mc);
      api.at = function (y) { var w = VP[7] * y + VP[15]; return .5 - (VP[5] * y + VP[13]) / w / 2; };
      if (D.still && !busy) return false;
    });
    return api;
  }

  var main = document.getElementById('board'), b = main && board(main, 'hero');
  if (b) {
    addEventListener('pointermove', function (e) { b.aim(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });
    if (!main.dataset.one) play(b); else setTimeout(function () { b.press(find('S'), '#fff36b'); }, 700);
  }
  function play(b) {
    var say = document.getElementById('say'), pick = document.getElementById('pick'), open = null, ctx = null, snd = document.getElementById('sound'), touched = false;
    function click(deep) {
      if (!ctx) return; var t = ctx.currentTime, l = ctx.sampleRate * .05, f = ctx.createBuffer(1, l, ctx.sampleRate), d = f.getChannelData(0); for (var i = 0; i < l; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / l, 7);
      var s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = f; q.type = 'bandpass'; q.frequency.value = deep ? 900 : 1500 + Math.random() * 500; q.Q.value = 1.1; g.gain.value = .9; s.connect(q); q.connect(g); g.connect(ctx.destination); s.start(t);
    }
    snd.addEventListener('click', function () { if (ctx) { ctx.close(); ctx = null; } else { ctx = new (window.AudioContext || window.webkitAudioContext)(); click(); } snd.setAttribute('aria-pressed', !!ctx); snd.textContent = ctx ? 'Turn sound off' : 'Turn sound on'; });
    function show(l) {
      var p = K[l]; if (!p) return; open = p; pick.innerHTML = '<h2></h2><p class="kind"></p><p></p><p class="links"></p>'; pick.children[0].textContent = decode(p.n); pick.children[1].textContent = decode(p.k); pick.children[2].textContent = decode(p.t);
      p.l.forEach(function (x, i) { var a = document.createElement('a'); a.href = x.href; a.textContent = i ? x.text : 'Read about it'; if (!i) a.className = 'btn'; pick.children[3].appendChild(a); });
      var c = document.createElement('button'); c.type = 'button'; c.textContent = 'Close'; c.onclick = shut; pick.children[3].appendChild(c); pick.hidden = false; say.classList.add('away');
    }
    function decode(s) { var d = document.createElement('textarea'); d.innerHTML = s; return d.value; }
    function shut() { pick.hidden = true; say.classList.remove('away'); open = null; }
    function hit(i) { touched = true; var k = keys[i], p = K[k.l]; b.press(i, p ? COL[p.g] : '#ffffff'); click(k.w > 1.5); if (p) show(k.l); }
    main.addEventListener('pointerdown', function (e) { var i = b.hit(e.clientX, e.clientY); if (i >= 0) hit(i); });
    main.addEventListener('pointermove', function (e) { var i = b.hit(e.clientX, e.clientY); main.style.cursor = i >= 0 ? 'pointer' : ''; }, { passive: true });
    addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || scrollY > innerHeight * .7) return;
      if (e.key === 'Escape') { b.press(find('esc')); shut(); return; }
      var l = e.key.length === 1 ? e.key.toUpperCase() : { Backspace: 'back', Shift: 'shift' }[e.key], i = l === ' ' ? -1 : find(l); if (i >= 0) hit(i);
    });
    // Opening moment: the board types the name.
    if (!D.still) 'CHINMAY'.split('').forEach(function (l, i) { setTimeout(function () { if (!touched) b.press(find(l), [COL.apps, COL.ml, COL.dash][i % 3]); }, 1250 + i * 190); });
  }

  var ap = document.getElementById('apart'), a = ap && board(ap, 'apart');
  if (a) {
    var sec = ap.closest('.pull'), li = sec.querySelectorAll('li'), ys = [5.7, 3.6, 1.8, -.3];
    if (D.still) { a.set(1); } else D.loop(ap, function () {
      var p = D.progress(sec); a.set(D.clamp(p * 2.1, 0, 1)); if (!a.at) return;
      var on = p < .12 ? -1 : Math.min(3, Math.floor((p - .12) / .21));
      li.forEach(function (l, i) { if (innerWidth > 820) l.style.top = (a.at(ys[i] * D.clamp(p * 2.1, 0, 1)) * 100 - 5) + '%'; l.classList.toggle('on', i === on); });
    });
  }
  var eps = document.querySelector('.eps'); if (eps) {
    var r = document.getElementById('ep'); for (var i = 1; i < 9; i++) (function (i) { var k = document.createElement('button'); k.type = 'button'; k.tabIndex = -1; k.className = 'cap' + (i === 3 ? ' on' : ''); k.textContent = i; k.onclick = function () { r.value = i; r.dispatchEvent(new Event('input')); }; eps.appendChild(k); })(i);
    document.addEventListener('episode', function (e) { [].forEach.call(eps.children, function (k, i) { k.classList.toggle('on', i + 1 === e.detail); }); });
  }
})();

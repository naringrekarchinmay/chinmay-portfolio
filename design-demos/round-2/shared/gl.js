// Tiny WebGL2 layer: matrices, programs, instanced meshes. No library needed.
window.G = (function () {
  var m = {
    persp: function (f, a, n, r) { var t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; },
    mul: function (a, b) { var o = []; for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    look: function (e, t, u) {
      var z = norm(sub(e, t)), x = norm(cross(u || [0, 1, 0], z)), y = cross(z, x);
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
    }
  };
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b, s) { s = s === undefined ? 1 : s; return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function init(canvas) { return canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  function prog(gl, vs, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
      var s = gl.createShader(x[0]); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + x[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
    });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  // attrs: [[location, size, data, divisor]]
  function mesh(gl, attrs, count, inst) {
    var vao = gl.createVertexArray(), bufs = {}; gl.bindVertexArray(vao);
    attrs.forEach(function (a) {
      var b = gl.createBuffer(); bufs[a[0]] = b; gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a[2]), a[4] ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(a[0], a[3] || 0);
    });
    gl.bindVertexArray(null);
    return { bufs: bufs, set: function (loc, d) { gl.bindBuffer(gl.ARRAY_BUFFER, bufs[loc]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); },
      draw: function (n) { gl.bindVertexArray(vao); inst === undefined ? gl.drawArrays(gl.TRIANGLES, 0, count) : gl.drawArraysInstanced(gl.TRIANGLES, 0, count, n === undefined ? inst : n); } };
  }
  function fit(gl, c, cap) {
    var d = Math.min(devicePixelRatio || 1, cap || 1.5), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h); return w / Math.max(1, h);
  }
  return { m: m, sub: sub, add: add, dot: dot, cross: cross, norm: norm, hex: hex, init: init, prog: prog, mesh: mesh, fit: fit };
})();

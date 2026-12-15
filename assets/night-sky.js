/*
============================================================
 cnr-event / assets/night-sky.js — 밤하늘 배경: 별이 오른쪽 아래로 흐르며 깜빡임
------------------------------------------------------------
 변경 이력
 - 2026-12-15  v1.3  가볍게 돌리는 옵션 4개 추가 — Wall 배경에 깔기 위해 (고지 지시 12/15). 옵션을 주지 않으면 v1.2 와 같은 화면 · 같은 동작 (사주 · 로그인 · 잠금 안내 창 · 입장 화면은 그대로)
     · fps(1초에 그리는 장 수 한도, 0 = 한도 없음) · maxDpr(그리는 해상도 배수 한도, 기본 2) · pool(미리 만들어 두는 별 수, 기본 80,000) · paused(함수 — true 를 돌려주는 동안은 그리지 않고 시간도 멈춤)
     · 멈춘(stop) 뒤에는 그래픽카드 연결이 끊겨도 2D 로 다시 시작하지 않음 — 같은 캔버스에서 다른 색으로 다시 시작할 때 예전 것이 되살아나지 않게
 - 2026-12-08  v1.2  번짐(별 주변으로 퍼지는 빛)을 쓰는 곳에서 고를 수 있게 — 사주 페이지 배경에 번짐 0.47 을 입히기 위해 (고지 확정 12/08, 채팅 비교 미리보기에서 고른 값)
     · start(canvas, 옵션)에 bloom(번짐, 0 ~ 1) 추가. 공식은 첫 페이지 반짝이와 같음: 반지름 0.75 이상인 별만, 번짐 반지름 = 별 반지름 × (2 + 5 × 번짐)
     · bloom 을 주지 않으면 0 = v1.1 과 같은 화면 — 로그인 화면 · 잠금 안내 창은 그대로
 - 2026-12-08  v1.1  색 · 방향 · 빽빽함 · 속도를 쓰는 곳에서 고를 수 있게 — 로그인 화면의 빨강 버전을 위해 (고지 확정 12/08)
     · start(canvas, 옵션): colors(별 색 목록) · dir([가로, 세로] 방향) · density(빽빽함, 1 = 기본) · speed(흐름 px/초) · twinkle(깜빡임 속도 배수)
     · 옵션을 주지 않으면 v1.0 과 같은 값 — 사주 페이지 · 잠금 안내 창은 그대로
 - 2026-12-08  v1.0  saju.html v1.4 안에 있던 별 그리기 코드를 이 파일로 옮김 (고지 지시 12/08 — 사주운세 잠금 안내 창 배경에도 같은 별을 깔기 위해)
     · 그리는 코드 · 고정값은 옮기기 전과 같음: 별 한 개당 109px² · 흐름 40px/초 · 오른쪽 아래 45도 · 깜빡임 세기 100% · 속도 4배
     · 쓰는 곳: saju.html(페이지 배경) · event-core.js(사주운세 잠금 안내 창 배경). 값을 바꿀 때는 이 파일 한 곳만 고침
     · 캔버스마다 따로 돎 — 별이 깔리는 밭 크기를 캔버스별로 기억 (이전: 페이지에 캔버스가 하나뿐이라 공용)
------------------------------------------------------------
 쓰는 법  : var stop = window.cnrNightSky.start(canvas);  // 그리기 시작. stop() 을 부르면 멈춤
            var stop = window.cnrNightSky.start(canvas, { colors: ['#ffffff', '#ffb3c1'], dir: [0, 1], density: 0.8, speed: 50, twinkle: 3.5 });  // 값을 바꿔 쓸 때
            var stop = window.cnrNightSky.start(canvas, { bloom: 0.47 });  // 번짐만 더할 때 (사주 페이지)
            주소 끝에 ?stars=2d 를 붙이면 2D 방식으로 그림 (비교용)
============================================================
*/
(() => {
  const BASE_AREA = 109;            // 별 한 개당 화면 넓이(px²) — 채팅 데모의 680×400 에 2,500개와 같은 빽빽함 (density 1)
  const DEFAULTS = {                // ← [v1.1] 옵션을 주지 않았을 때의 값 = v1.0 (사주 페이지 · 잠금 안내 창)
    colors: ['#ffffff', '#ffffff', '#cfd8ff', '#9fb4ff', '#c9a8ff'],
    dir: [1, 1],                    // 오른쪽 아래 45도
    density: 1,
    speed: 40,                      // 흐름 px/초
    twinkle: 4,                     // 깜빡임 속도 배수 (4배 = 별 하나가 한 번 깜빡이는 데 0.6~2.6초)
    bloom: 0,                       // ← [v1.2] 번짐 (0 = 없음, 0 ~ 1)
    fps: 0,                         // ← [v1.3] 1초에 그리는 장 수 한도 (0 = 화면 주사율 그대로)
    maxDpr: 2,                      // ← [v1.3] 그리는 해상도 배수 한도
    pool: 0,                        // ← [v1.3] 미리 만들어 두는 별 수 (0 = POOL)
    paused: null                    // ← [v1.3] 함수 — true 를 돌려주는 동안은 그리지 않음
  };
  const POOL = 80000, POOL_2D = 20000;   // 미리 만들어 두는 별 수 (4K 화면까지) / 2D 로 그릴 때의 한도
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pools = {};                 // ← [v1.1] 색 목록별로 한 번만 만들어 둠
  function makeData(colors, POOL) { // ← [v1.1] 별 묶음 만들기 (이전: 파일을 읽을 때 한 벌만 만듦)   ← [v1.3] 별 수를 받음
    const key = POOL + ':' + colors.join(',');   // ← [v1.3] 별 수가 다르면 따로 만듦
    if (pools[key]) return pools[key];
    const data = new Float32Array(POOL * 8);   // 별 하나에 숫자 8개: 위치 2, 크기 · 위상 · 속도 3, 색 3
    for (let i = 0; i < POOL; i++) {
      const k = Math.random(), r = k < 0.9 ? rnd(0.3, 0.9) : k < 0.985 ? rnd(0.9, 1.5) : rnd(1.6, 2.4);   // 90% 는 아주 작은 점, 1.5% 만 십자로 빛나는 큰 별
      const c = colors[(Math.random() * colors.length) | 0];
      data.set([Math.random(), Math.random(), r, rnd(0, 6.2832), rnd(0.6, 2.6), parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255], i * 8);
    }
    return (pools[key] = data);
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // 캔버스 하나에 밤하늘을 그리기 시작. 돌려주는 함수를 부르면 멈춤
  function start(canvas, options) {
    const o = Object.assign({}, DEFAULTS, options || {});   // ← [v1.1] 옵션과 기본값을 합침
    const POOL_N = Math.max(1000, Math.min(POOL, o.pool | 0 || POOL)), MAX_DPR = +o.maxDpr > 0 ? +o.maxDpr : 2, GAP = o.fps > 0 ? 1000 / o.fps - 3 : 0;   // ← [v1.3] 별 수 · 해상도 한도 · 장 사이 최소 간격(ms)
    const data = makeData(o.colors, POOL_N);   // ← [v1.3]
    let dead = false;                                       // ← [v1.3] stop 을 부른 뒤인지
    const AREA = BASE_AREA / o.density;                     // ← [v1.1] 빽빽함: 1 보다 작으면 별이 듬성해짐
    const len = Math.hypot(o.dir[0], o.dir[1]) || 1;
    const DX = o.speed * o.dir[0] / len, DY = o.speed * o.dir[1] / len;   // ← [v1.1] 흐름을 가로 · 세로 속도(px/초)로 나눔
    const TWINKLE = o.twinkle;                              // ← [v1.1]
    const BLOOM = Math.max(0, Math.min(1, +o.bloom || 0)), SPREAD = 2 + 5 * BLOOM;   // ← [v1.2] 번짐 세기 · 번짐 반지름 배수 (첫 페이지 반짝이와 같은 공식)
    let spanW = 0, spanH = 0;   // 별이 깔리는 밭의 크기. 커지기만 함 — 휴대폰 주소창이 접히고 펴질 때 별 자리가 흔들리지 않게
    const grow = (w, h) => { spanW = Math.max(spanW, w); spanH = Math.max(spanH, h); };
    const countFor = (limit) => Math.min(limit, Math.round(spanW * spanH / AREA));

    // 공통 시계 (첫 페이지 반짝이와 같은 방식): 크기가 바뀌면 다시 맞춤. 탭이 가려지면 멈춤, 움직임 줄이기면 정지 화면 한 장
    function run(canvas, resize, draw) {
      let frame = 0, last = 0, time = 0;
      function tick(now) {
        frame = requestAnimationFrame(tick);
        if (o.paused && o.paused()) { last = 0; return; }           // ← [v1.3] 쉬는 동안: 그리지 않고 시간도 멈춤 (다시 돌 때 건너뛰지 않음)
        if (GAP && last && now - last < GAP) return;                // ← [v1.3] 장 수 한도
        const dt = last ? Math.min((now - last) / 1000, 0.08) : 0; last = now; time += dt; draw(time);
      }
      function update() { cancelAnimationFrame(frame); last = 0; if (!calm.matches && !document.hidden) frame = requestAnimationFrame(tick); }
      const ro = new ResizeObserver(() => { resize(); draw(time); }); ro.observe(canvas);
      document.addEventListener('visibilitychange', update);
      calm.addEventListener('change', update);
      resize(); draw(0); update();
      return () => { cancelAnimationFrame(frame); ro.disconnect(); document.removeEventListener('visibilitychange', update); calm.removeEventListener('change', update); };
    }

    // 기본: WebGL — 별 하나를 점 하나로 그림
    function startGl(canvas) {
      let gl = null;
      try { gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); } catch (_) {}
      if (!gl) return null;
      const VS = `
        attribute vec2 aPos; attribute vec3 aStar; attribute vec3 aColor;    // aStar = 반지름, 위상, 깜빡임 속도
        uniform vec2 uSpan; uniform vec2 uRes; uniform float uTime; uniform mediump float uDpr;
        varying vec3 vColor; varying vec3 vP; varying float vExt;            // vP = 밝기, 반지름, 십자 길이
        void main() {
          float r = aStar.x, depth = 0.4 + r / 2.4;                          // 큰 별일수록 조금 빨리 흐름 (깊이감)
          vec2 pos = mod(aPos * uSpan + uTime * vec2(${DX.toFixed(4)}, ${DY.toFixed(4)}) * depth, uSpan);   // ← [v1.1] 정한 방향으로 흐르다 끝에 닿으면 반대편에서 다시 나옴
          float a = 0.5 - 0.5 * sin(uTime * ${TWINKLE.toFixed(1)} * aStar.z + aStar.y);   // 깜빡임 세기 100%: 0 ~ 1
          if (r < 0.9) a *= 0.75;
          float ray = r > 1.6 ? r * 4.5 : 0.0;
          vExt = max(r, ray) + 1.0;
          ${BLOOM > 0 ? `if (r > 0.75) vExt = max(vExt, r * ${SPREAD.toFixed(3)} + 1.0);   // ← [v1.2] 번짐이 들어갈 만큼 점을 크게` : ''}
          vColor = aColor; vP = vec3(a, r, ray);
          gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
          gl_PointSize = vExt * 2.0 * uDpr;
        }`;
      const FS = `
        #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
        #else
        precision mediump float;
        #endif
        uniform mediump float uDpr;
        varying vec3 vColor; varying vec3 vP; varying float vExt;
        void main() {
          vec2 q = (gl_PointCoord - 0.5) * 2.0 * vExt;                       // 별 가운데에서 이 화소까지의 거리 (CSS px)
          float d = length(q), p = 1.0 / uDpr, r = vP.y;                     // p = 화소 한 칸의 크기
          // 2D 캔버스처럼 "화소가 덮인 넓이만큼만" 밝힘. 화소보다 작은 점은 같은 넓이의 네모로 보고 걸친 넓이를 계산
          float disc = clamp((r - d) / p + 0.5, 0.0, 1.0);
          float hs = r * 0.8862;
          vec2 ov = clamp(min(abs(q) + 0.5 * p, vec2(hs)) - max(abs(q) - 0.5 * p, vec2(-hs)), 0.0, p);
          float a = vP.x * mix(ov.x * ov.y / (p * p), disc, smoothstep(0.5 * p, 1.0 * p, r));
          if (vP.z > 0.0) {                                                  // 십자: 굵기 0.6px 의 가로 · 세로 빛줄기
            vec2 s = abs(q); if (s.x < s.y) s = s.yx;
            if (s.x < vP.z) a += vP.x * 0.35 * clamp(min(s.y + 0.5 * p, 0.3) - max(s.y - 0.5 * p, -0.3), 0.0, p) / p;
          }
          ${BLOOM > 0 ? `if (r > 0.75) {                                                    // ← [v1.2] 번짐: 가운데에서 멀어질수록 옅어짐 (첫 페이지 반짝이와 같은 단계)
            float t = d / (r * ${SPREAD.toFixed(3)});
            float h = t < 0.18 ? mix(0.937, 0.67, t / 0.18) : t < 0.48 ? mix(0.67, 0.224, (t - 0.18) / 0.30) : mix(0.224, 0.0, clamp((t - 0.48) / 0.52, 0.0, 1.0));
            a += vP.x * ${BLOOM.toFixed(3)} * h;
          }` : ''}
          a = min(a, 1.0);
          gl_FragColor = vec4(vColor * a, a);
        }`;
      const prog = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
        const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
        gl.attachShader(prog, sh);
      }
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const attr = (name, size, off) => { const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, off); };
      attr('aPos', 2, 0); attr('aStar', 3, 8); attr('aColor', 3, 20);
      const uTime = gl.getUniformLocation(prog, 'uTime'), uDpr = gl.getUniformLocation(prog, 'uDpr'), uSpan = gl.getUniformLocation(prog, 'uSpan'), uRes = gl.getUniformLocation(prog, 'uRes');
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);   // 겹친 별은 위에 덮어 그림 (2D 기본과 같음)
      const maxPoint = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
      let n = 0;
      function resize() {
        const w = canvas.clientWidth, h = canvas.clientHeight, s = Math.min(devicePixelRatio || 1, MAX_DPR, maxPoint / Math.max(24, Math.ceil(2 * (2.4 * SPREAD * (BLOOM > 0 ? 1 : 0) + 1))));   // 가장 큰 십자 별이 기기 한도를 넘지 않게   // ← [v1.2] 번짐이 더 크면 번짐 기준
        canvas.width = Math.round(w * s); canvas.height = Math.round(h * s); gl.viewport(0, 0, canvas.width, canvas.height);
        grow(w, h); gl.uniform1f(uDpr, s); gl.uniform2f(uRes, w, h); gl.uniform2f(uSpan, spanW, spanH); n = countFor(POOL_N);   // ← [v1.3]
      }
      function draw(time) { gl.uniform1f(uTime, time); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, n); }
      return run(canvas, resize, draw);
    }

    // 대신 그리기: 2D — WebGL 이 안 되는 기기. 같은 별 · 같은 움직임
    function start2d(canvas) {
      const ctx = canvas.getContext('2d'); if (!ctx) return null;
      let width = 0, height = 0, n = 0;
      const halos = {};   // ← [v1.2] 번짐 그림 (색마다 한 장, 첫 페이지 반짝이의 2D 방식과 같은 단계)
      function halo(rgb) {
        if (halos[rgb]) return halos[rgb];
        const tile = document.createElement('canvas'); tile.width = tile.height = 64;
        const brush = tile.getContext('2d'), g = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${rgb},0.937)`); g.addColorStop(0.18, `rgba(${rgb},0.67)`); g.addColorStop(0.48, `rgba(${rgb},0.224)`); g.addColorStop(1, `rgba(${rgb},0)`);
        brush.fillStyle = g; brush.fillRect(0, 0, 64, 64);
        return (halos[rgb] = tile);
      }
      function resize() {
        width = canvas.clientWidth; height = canvas.clientHeight;
        const s = Math.min(devicePixelRatio || 1, MAX_DPR);   // ← [v1.3]
        canvas.width = Math.round(width * s); canvas.height = Math.round(height * s); ctx.setTransform(s, 0, 0, s, 0, 0);
        grow(width, height); n = countFor(Math.min(POOL_2D, POOL_N));   // ← [v1.3]
      }
      function draw(time) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < n; i++) {
          const q = i * 8, r = data[q + 2], depth = 0.4 + r / 2.4;
          const x = (((data[q] * spanW + time * DX * depth) % spanW) + spanW) % spanW, y = (((data[q + 1] * spanH + time * DY * depth) % spanH) + spanH) % spanH;   // ← [v1.1] 어느 방향이든 0 ~ 밭 크기 안으로
          if (x > width + 12 + (BLOOM > 0 ? 2.4 * SPREAD : 0) || y > height + 12 + (BLOOM > 0 ? 2.4 * SPREAD : 0)) continue;   // ← [v1.2] 번짐이 걸치는 별까지 그림
          let a = 0.5 - 0.5 * Math.sin(time * TWINKLE * data[q + 4] + data[q + 3]); if (r < 0.9) a *= 0.75;
          const rgb = `${Math.round(data[q + 5] * 255)},${Math.round(data[q + 6] * 255)},${Math.round(data[q + 7] * 255)}`;   // ← [v1.2] 번짐 그림과 같이 쓰려고 색 글자를 따로 둠
          if (BLOOM > 0 && r > 0.75) { const sp = r * SPREAD; ctx.globalAlpha = a * BLOOM; ctx.drawImage(halo(rgb), x - sp, y - sp, sp * 2, sp * 2); }   // ← [v1.2] 번짐
          ctx.globalAlpha = a; ctx.fillStyle = `rgb(${rgb})`;   // ← [v1.2]
          if (r < 0.9) { const hs = r * 0.8862; ctx.fillRect(x - hs, y - hs, hs * 2, hs * 2); }   // 아주 작은 점은 같은 넓이의 네모로 (빠름)
          else { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
          if (r > 1.6) { const L = r * 4.5; ctx.globalAlpha = a * 0.35; ctx.fillRect(x - L, y - 0.3, L * 2, 0.6); ctx.fillRect(x - 0.3, y - L, 0.6, L * 2); }
        }
        ctx.globalAlpha = 1;
      }
      return run(canvas, resize, draw);
    }


    let stop = null;
    function fallback() {
      if (dead) return;                                       // ← [v1.3] 이미 멈춘 밤하늘은 되살리지 않음
      if (stop) stop();
      const fresh = canvas.cloneNode(false); canvas.replaceWith(fresh); canvas = fresh;   // WebGL 을 한 번 연 캔버스는 2D 로 못 쓰므로 새 캔버스로 교체
      spanW = spanH = 0; stop = start2d(canvas); canvas.dataset.mode = '2d';
    }
    const force2d = /[?&]stars=2d\b/.test(location.search);   // 비교용: 주소 끝에 ?stars=2d 를 붙이면 2D 방식으로 그림
    stop = force2d ? null : startGl(canvas);
    if (stop) {
      canvas.dataset.mode = 'webgl';
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fallback(); });   // 그래픽카드 연결이 끊기면 2D 로 전환
    } else fallback();
    return () => { dead = true; if (stop) stop(); stop = null; };   // ← [v1.3]
  }
  window.cnrNightSky = { start: start };
})();

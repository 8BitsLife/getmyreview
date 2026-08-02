/* ------------------------------------------------------------------
   clapper.js — the slate that stands beside the headline

   It isn't a picture. A small three.js scene is drawn each frame into
   a tiny render target — one pixel per character cell — read back, and
   every pixel swapped for the glyph that carries its weight. A second
   pass in normal-space finds the creases and traces them with | / — \.
   Every glyph is pre-rendered into an atlas in 216 tones, so a frame
   costs one drawImage per cell and nothing else.

   Click it and the sticks come down, slam, rebound off the bar, hold a
   beat and swing back to rest. Drag to turn it, wheel to zoom, R rolls
   it the whole way round.

   three.js (r128, MIT) is fetched only when the art is switched on, so
   the gallery itself still costs nothing to load.
------------------------------------------------------------------- */

(() => {
  'use strict';

  const STORE     = 'getmyreview:ascii';
  const THREE_SRC = 'vendor/three.min.js';

  /* 'bone' keeps it close to the rest of the site — a near-monochrome
     slate. 'full' and 'tungsten' let the colour bars sing; 'phosphor'
     and 'ice' force a two-tone ramp. SATURATION is the finer knob. */
  const PALETTE    = 'bone';
  const SATURATION = 1.15;
  const DENSITY    = 100;   // columns to aim for — the cell budget still wins
  const EDGES      = true;  // trace the creases
  const GLOW       = 0.45;

  const REST = 0.46;        // radians the sticks sit open at

  /* it starts at the angle below and drifts from there once you leave it
     alone for a couple of seconds — a full turn takes about 84 seconds */
  const AUTO_SPIN = true;
  const START_THETA = -0.42;  // where the turn begins: face on, from its right
  const START_PHI   = 1.18;   // eye level — smaller is higher up

  /* how much of its box the board fills, in NDC units where 2 is edge to
     edge. Higher is closer; the framing re-solves itself as you turn it. */
  const FILL = 1.99;

  const stage  = document.getElementById('slate');
  const canvas = document.getElementById('slate-canvas');
  const btn    = document.getElementById('ascii');
  const out    = document.getElementById('ascii-val');
  if(!stage || !canvas || !btn) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* boot.js holds the loading screen until this settles — either the board
     has painted its first frame, or we've decided it isn't going to run */
  let announce;
  window.slateReady = new Promise(res => { announce = res; });

  /* ==================  THE BOARD  ================================ */

  class Slate{
    constructor(){
      const T = window.THREE;
      this.ctx      = canvas.getContext('2d');            // transparent — the aurora shows through
      this.glyphCv  = document.createElement('canvas');
      this.glyphCtx = this.glyphCv.getContext('2d');
      this.bloomCv  = document.createElement('canvas');
      this.bloomCtx = this.bloomCv.getContext('2d');
      this.atlas    = document.createElement('canvas');
      this.atlasCtx = this.atlas.getContext('2d');

      this.RAMP   = " .'`,:;-~+=ilt?]fjzxnuvoahkbqpwm#WM8%B@";
      this.EDGE   = ['-', '\\', '|', '/'];
      this.GLYPHS = (this.RAMP + this.EDGE.join('')).split('');
      this.BAYER  = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

      this.scene  = new T.Scene();
      this.camera = new T.PerspectiveCamera(31, 1.6, 0.1, 140);
      this.renderer = new T.WebGLRenderer({ antialias:false, alpha:false, powerPreference:'high-performance' });
      this.renderer.setPixelRatio(1);
      this.renderer.setClearColor(0x000000, 1);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = T.PCFSoftShadowMap;

      this.COLS = 140; this.ROWS = 60;
      const opt = { minFilter:T.NearestFilter, magFilter:T.NearestFilter, format:T.RGBAFormat, depthBuffer:true };
      this.rtC = new T.WebGLRenderTarget(this.COLS, this.ROWS, opt);
      this.rtN = new T.WebGLRenderTarget(this.COLS, this.ROWS, opt);
      this.normalMat = new T.MeshNormalMaterial();

      this.buildScene();
      this.bindInput();

      this.theta = START_THETA; this.phi = START_PHI; this.vT = 0; this.vP = 0; this.radius = 12;
      this.tgtY = 0.4; this.panX = 0;
      this.idle = 0; this.rolling = 0;
      this.clapT = REST; this.clapV = 0; this.clap = null; this.holdT = 0;
      this.raf = 0;

      this.ready = true;
      /* the atlas wants the mono face, so first paint waits on it — by then
         the switch may already have been flipped back off */
      const go = () => { this.resize(); this.setRunning(running()); };
      if(document.fonts && document.fonts.load){
        document.fonts.load("16px 'IBM Plex Mono'").then(go).catch(go);
      } else go();
    }

    palette(){
      const P = {
        full:     { tint:[1.06, 1.00, 0.98], lift:0.0 },
        tungsten: { tint:[1.18, 0.96, 0.72], lift:0.03 },
        bone:     { tint:[1.02, 1.00, 0.97], lift:0.05 },
        phosphor: { duo:[[4,16,10], [42,195,112], [204,255,212]] },
        ice:      { duo:[[7,13,26], [88,152,222], [224,241,255]] }
      };
      return P[PALETTE] || P.full;
    }

    /* diagonal colour bars, drawn to a canvas so the stripes stay crisp under sampling */
    stripeTex(flip){
      const T = window.THREE;
      const w = 1280, h = 128, cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const c = cv.getContext('2d');
      c.fillStyle = '#101114'; c.fillRect(0, 0, w, h);
      const cols = ['#101114', '#4A4E52', '#D8202A', '#F2C200', '#F2F2EE', '#6D7276', '#127A3C', '#1B3FA8', '#101114'];
      const n = cols.length, seg = w / n, skew = h * 0.62;
      for(let i = 0; i < n; i++){
        c.fillStyle = cols[flip ? n - 1 - i : i];
        c.beginPath();
        const x = i * seg;
        c.moveTo(x, h); c.lineTo(x + skew, 0); c.lineTo(x + seg + skew, 0); c.lineTo(x + seg, h);
        c.closePath(); c.fill();
      }
      const t = new T.CanvasTexture(cv);
      t.anisotropy = 4;
      return t;
    }

    /* the printed face — ruled lines and the field names, in paint */
    slateTex(){
      const T = window.THREE;
      const w = 1280, h = 880, cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const c = cv.getContext('2d');
      c.fillStyle = '#0C0D10'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#FFFFFF'; c.fillStyle = '#FFFFFF'; c.lineWidth = 11;
      const line = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
      const label = (s, x, y, px) => { c.font = '700 ' + px + "px 'Arial Black', Arial, sans-serif"; c.fillText(s, x, y); };
      line(60, 130, 1220, 130);
      line(680, 130, 680, 330); line(950, 130, 950, 330);
      line(60, 330, 1220, 330);
      line(60, 470, 1220, 470);
      line(60, 610, 1220, 610);
      line(60, 750, 1220, 750);
      label('PRODUCTION:', 66, 112, 74);
      label('SCENE', 716, 258, 80);
      label('ROLL', 992, 258, 80);
      label('DIRECTOR:', 66, 450, 70);
      label('CAMERA:', 66, 590, 70);
      label('DATE:', 66, 730, 70);
      label('DAY', 100, 844, 62); label('NITE', 296, 844, 62);
      label('INT | EXT | MOS | SYNC', 610, 844, 62);
      line(250, 790, 250, 862); line(560, 790, 560, 862);
      const t = new T.CanvasTexture(cv);
      t.anisotropy = 4;
      return t;
    }

    buildScene(){
      const T = window.THREE, scene = this.scene;
      const M = this.M = {
        body:  new T.MeshStandardMaterial({ color:0x1B1E22, roughness:.74, metalness:.06 }),
        edge:  new T.MeshStandardMaterial({ color:0x141619, roughness:.68, metalness:.08 }),
        iron:  new T.MeshStandardMaterial({ color:0x8A8F96, roughness:.34, metalness:.82 }),
        slate: new T.MeshStandardMaterial({ map:this.slateTex(), roughness:.78, metalness:.04 }),
        barA:  new T.MeshStandardMaterial({ map:this.stripeTex(false), roughness:.58, metalness:.07 }),
        barB:  new T.MeshStandardMaterial({ map:this.stripeTex(true),  roughness:.58, metalness:.07 })
      };
      const BOX = new T.BoxGeometry(1, 1, 1);
      const CYL = new T.CylinderGeometry(1, 1, 1, 22);

      const add = (par, geo, mat, pos, scl, rot, shadow) => {
        const m = new T.Mesh(geo, mat);
        if(pos) m.position.set(pos[0], pos[1], pos[2]);
        if(scl) m.scale.set(scl[0], scl[1], scl[2]);
        if(rot) m.rotation.set(rot[0], rot[1], rot[2]);
        m.castShadow = shadow !== false; m.receiveShadow = shadow !== false;
        par.add(m); return m;
      };

      const board = this.board = new T.Group();
      scene.add(board);

      const W = 6.4, H = 4.3, D = 0.26;
      /* slate body: dark shell with the printed face floated just proud of it */
      add(board, BOX, M.body,  [0, -0.35, 0], [W, H, D]);
      add(board, BOX, M.slate, [0, -0.35, D / 2 + 0.012], [W * 0.985, H * 0.975, 0.02], null, false);

      /* fixed lower bar with stripes */
      const lower = new T.Group();
      lower.position.set(0, 1.98, 0);
      board.add(lower);
      add(lower, BOX, M.barA, [0, 0, 0.005], [W, 0.62, D + 0.02]);
      add(lower, BOX, M.edge, [0, 0.34, 0],  [W, 0.07, D + 0.06]);

      /* hinged clapper stick */
      const hinge = this.hinge = new T.Group();
      hinge.position.set(-W / 2 + 0.30, 2.40, 0);
      board.add(hinge);
      const stick = this.stick = new T.Group();
      stick.position.set(W / 2 - 0.30, 0, 0);
      hinge.add(stick);
      add(stick, BOX, M.barB, [0, 0, 0.005],        [W - 0.10, 0.54, D]);
      add(stick, BOX, M.edge, [0, -0.30, 0],        [W - 0.10, 0.06, D + 0.05]);
      add(stick, BOX, M.edge, [W / 2 - 0.10, 0, 0], [0.22, 0.56, D + 0.02]);

      /* hinge plate and bolts */
      add(board, BOX, M.edge, [-W / 2 + 0.16, 2.16, 0], [0.62, 1.02, D + 0.20]);
      for(const p of [[-W / 2 + 0.06, 2.52], [-W / 2 + 0.06, 1.86], [-W / 2 + 0.42, 1.86]])
        add(board, CYL, M.iron, [p[0], p[1], D / 2 + 0.12], [0.075, 0.06, 0.075], [Math.PI / 2, 0, 0]);
      add(board, CYL, M.iron, [-W / 2 + 0.30, 2.40, 0], [0.07, D + 0.34, 0.07], [Math.PI / 2, 0, 0]);

      scene.add(new T.AmbientLight(0x35435C, .40));
      const under = new T.DirectionalLight(0xE0B23C, .18);
      under.position.set(2, -6, 4);
      scene.add(under);
      const key = this.key = new T.DirectionalLight(0xFFE7C4, 1.35);
      key.position.set(6, 8.5, 7);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -9; key.shadow.camera.right = 9;
      key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
      key.shadow.camera.near = 1; key.shadow.camera.far = 34;
      key.shadow.bias = -0.0014;
      scene.add(key);
      const rim = this.rim = new T.DirectionalLight(0x8FB6E0, .82);
      rim.position.set(-7, 4.5, -6);
      scene.add(rim);
      this.fill = new T.PointLight(0xFFB65A, 0.7, 26, 2);
      this.fill.position.set(4.2, 1.4, 5.0);
      scene.add(this.fill);

      this.ray = new T.Raycaster();
      this.ndc = new T.Vector2();
    }

    onBoard(clientX, clientY){
      const r = canvas.getBoundingClientRect();
      if(!r.width || !r.height) return false;
      this.ndc.set((clientX - r.left) / r.width * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(this.ndc, this.camera);
      return this.ray.intersectObject(this.board, true).length > 0;
    }

    bindInput(){
      let dragging = false, lx = 0, ly = 0, moved = 0, hoverAt = 0;

      stage.addEventListener('pointerdown', e => {
        dragging = true; moved = 0; this.idle = 0;
        lx = e.clientX; ly = e.clientY;
        try{ stage.setPointerCapture(e.pointerId); }catch(err){}
        stage.style.cursor = 'grabbing';
      });

      stage.addEventListener('pointermove', e => {
        if(!dragging){
          /* hover feedback, but not on every single move event */
          if(e.timeStamp - hoverAt > 70){
            hoverAt = e.timeStamp;
            stage.style.cursor = this.onBoard(e.clientX, e.clientY) ? 'pointer' : 'grab';
          }
          return;
        }
        moved += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly);
        this.vT = -(e.clientX - lx) * 0.0062;
        this.vP = -(e.clientY - ly) * 0.0050;
        this.theta += this.vT; this.phi += this.vP;
        lx = e.clientX; ly = e.clientY;
      });

      ['pointerup', 'pointercancel'].forEach(t => stage.addEventListener(t, e => {
        if(!dragging) return;
        dragging = false;
        stage.style.cursor = 'grab';
        /* a click, not a drag */
        if(t === 'pointerup' && moved < 6) this.doClap();
      }));

      this._dragging = () => dragging;

      /* zoom under the pointer, but hand the wheel back to the page once
         the zoom has nowhere left to go — otherwise the slate would trap
         the scroll and the gallery below it would feel stuck */
      stage.addEventListener('wheel', e => {
        const next = Math.max(5.5, Math.min(26, this.radius + e.deltaY * 0.006));
        if(next === this.radius) return;
        e.preventDefault();
        this._userZoom = true;
        this.radius = next;
        this.idle = 0;
      }, { passive:false });

      canvas.addEventListener('keydown', e => {
        if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); this.doClap(); }
        if((e.key || '').toLowerCase() === 'r'){ e.preventDefault(); this.doRoll(); }
      });

      this._onWinResize = () => {
        clearTimeout(this._rt);
        this._rt = setTimeout(() => this.resize(), 140);
      };
      window.addEventListener('resize', this._onWinResize);
    }

    /* down, slam, rebound, hold, and back up to rest — then it stops */
    doClap(){
      this.idle = 0;
      this.clap = 'shut';
      this.clapV = -6.4;
    }
    doRoll(){
      if(this.rolling > 0) return;
      this.rolling = 0.0001;
      this.idle = 0;
    }

    /* every glyph pre-rendered in 216 quantised tones — one drawImage per cell */
    buildAtlas(){
      const g = this.GLYPHS, cw = this.cw, ch = this.ch;
      this.atlas.width  = g.length * cw;
      this.atlas.height = 216 * ch;
      const c = this.atlasCtx;
      c.clearRect(0, 0, this.atlas.width, this.atlas.height);
      c.font = '500 ' + (ch * 0.98).toFixed(1) + "px 'IBM Plex Mono', ui-monospace, monospace";
      c.textBaseline = 'alphabetic';
      c.textAlign = 'left';
      const bl = Math.round(ch * 0.79);
      const L = [0, 51, 102, 153, 204, 255];
      for(let ci = 0; ci < 216; ci++){
        const r = L[(ci / 36) | 0], gg = L[((ci / 6) | 0) % 6], b = L[ci % 6];
        c.fillStyle = 'rgb(' + r + ',' + gg + ',' + b + ')';
        const y = ci * ch + bl;
        for(let gi = 1; gi < g.length; gi++) c.fillText(g[gi], gi * cw + cw * 0.05, y);
      }
      this.P = this.palette();
    }

    resize(){
      if(!this.ready) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      if(w < 40 || h < 40) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      /* the floor matters: below ~5px a cell stops reading as a character
         and the whole thing turns to mush */
      let cellCss = Math.max(5, Math.min(16, w / (DENSITY * 0.6)));
      let cols = Math.floor(w / (cellCss * 0.6));
      let rows = Math.floor(h / cellCss);
      const BUDGET = 22000;
      if(cols * rows > BUDGET){
        const k = Math.sqrt((cols * rows) / BUDGET);
        cellCss *= k;
        cols = Math.floor(w / (cellCss * 0.6));
        rows = Math.floor(h / cellCss);
      }
      this.ch = Math.max(4, Math.round(cellCss * dpr));
      this.cw = Math.max(3, Math.round(cellCss * 0.6 * dpr));
      /* re-derive the grid from device pixels so the canvas never overflows the stage */
      this.COLS = Math.max(40, Math.min(300, Math.floor(w * dpr / this.cw)));
      this.ROWS = Math.max(20, Math.min(160, Math.floor(h * dpr / this.ch)));

      const pw = this.COLS * this.cw, ph = this.ROWS * this.ch;
      canvas.width  = pw; canvas.height = ph;
      canvas.style.width  = (pw / dpr) + 'px';
      canvas.style.height = (ph / dpr) + 'px';
      this.glyphCv.width  = pw; this.glyphCv.height = ph;
      this.bloomCv.width  = Math.max(1, pw >> 2);
      this.bloomCv.height = Math.max(1, ph >> 2);
      this.ctx.imageSmoothingEnabled = false;

      this.renderer.setSize(this.COLS, this.ROWS, false);
      this.rtC.setSize(this.COLS, this.ROWS);
      this.rtN.setSize(this.COLS, this.ROWS);
      this.bufC = new Uint8Array(this.COLS * this.ROWS * 4);
      this.bufN = new Uint8Array(this.COLS * this.ROWS * 4);
      this.camera.aspect = (this.COLS * 0.6) / this.ROWS;
      this.camera.updateProjectionMatrix();

      this.buildAtlas();
      this.settleCamera();       // the new grid has a new aspect to fit
    }

    placeCamera(){
      const rx = Math.cos(this.theta), rz = -Math.sin(this.theta);   /* camera-right, in xz */
      const px = rx * this.panX, pz = rz * this.panX;
      this.camera.position.set(
        this.radius * Math.sin(this.phi) * Math.sin(this.theta) + px,
        this.radius * Math.cos(this.phi) + this.tgtY,
        this.radius * Math.sin(this.phi) * Math.cos(this.theta) + pz
      );
      this.camera.lookAt(px, this.tgtY, pz);
      this.camera.updateMatrixWorld();
    }

    /* project the board's bounds each frame and ease the camera until it sits centred and full */
    autoFrame(dt){
      const T = window.THREE;
      if(!this._corners){
        this._corners = [];
        /* the top has to clear the stick standing open — its tip reaches
           y ≈ 5.1, well above the board itself. Fixed bounds, so the
           framing doesn't breathe in and out while it claps. */
        const b = [[-3.4, -2.6, -0.55], [3.4, 5.35, 0.55]];
        for(let i = 0; i < 8; i++)
          this._corners.push(new T.Vector3(b[i & 1][0], b[(i >> 1) & 1][1], b[(i >> 2) & 1][2]));
        this._v = new T.Vector3();
      }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for(const c of this._corners){
        this._v.copy(c).project(this.camera);
        if(this._v.x < x0) x0 = this._v.x; if(this._v.x > x1) x1 = this._v.x;
        if(this._v.y < y0) y0 = this._v.y; if(this._v.y > y1) y1 = this._v.y;
      }
      const half = Math.tan((31 * Math.PI / 180) / 2) * this.radius;
      const k = Math.min(1, dt * 5);
      this.tgtY += ((y0 + y1) / 2) * half * k;
      this.panX += ((x0 + x1) / 2) * half * this.camera.aspect * k;
      /* re-solved every frame, which is what holds the apparent size steady
         as it turns: the radius moves, the span on screen doesn't */
      if(!this._userZoom){
        const span = Math.max(y1 - y0, (x1 - x0) / Math.max(1, this.camera.aspect * 0.95));
        this.radius *= 1 + (span / FILL - 1) * k * 0.8;
        this.radius = Math.max(4.5, Math.min(30, this.radius));
      }
      this.placeCamera();
    }

    /* autoFrame eases, which on the very first frames reads as the board
       zooming itself into place. Run it to convergence before anything is
       painted so it simply opens where it belongs. */
    settleCamera(){
      this.placeCamera();                                // autoFrame projects, so aim it first
      for(let i = 0; i < 24; i++) this.autoFrame(0.2);   // dt 0.2 → k = 1, no easing
    }

    setRunning(on){
      if(on){
        if(this.raf || !this.ready) return;
        this.t0 = performance.now();
        this.raf = requestAnimationFrame(t => this.frame(t));
      }else if(this.raf){
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
    }

    frame(now){
      this.raf = requestAnimationFrame(t => this.frame(t));
      const dt = Math.min(0.05, (now - this.t0) / 1000); this.t0 = now;
      if(!this.bufC) return;

      if(!this._dragging()){
        this.theta += this.vT; this.phi += this.vP;
        this.vT *= 0.94; this.vP *= 0.94;
        this.idle += dt;
        if(AUTO_SPIN && !reduced && this.idle > 2.2)
          this.theta += 0.075 * dt * Math.min(1, this.idle - 2.2);
      }
      this.phi = Math.max(0.40, Math.min(1.60, this.phi));
      this.placeCamera();
      this.autoFrame(dt);

      /* key and rim ride the camera so the subject stays lit at every azimuth */
      const ka = this.theta + 1.12, ra = this.theta - 2.20;
      this.key.position.set(Math.sin(ka) * 9, 6.4, Math.cos(ka) * 9);
      this.rim.position.set(Math.sin(ra) * 8, 5.2, Math.cos(ra) * 8);
      this.fill.position.set(Math.sin(this.theta + 0.5) * 6.4, 1.4, Math.cos(this.theta + 0.5) * 6.4);

      /* the clap, as a little state machine: the sticks fall under gravity,
         slam, rebound off the bar until they've spent it, hold, then swing
         back up and settle exactly where they started */
      if(this.clap === 'shut'){
        this.clapV += -22 * dt;
        this.clapT += this.clapV * dt;
        if(this.clapT > REST && this.clapV > 0){ this.clapT = REST; this.clapV *= -0.3; }
        if(this.clapT <= 0){
          this.clapT = 0;
          if(this.clapV < -1.2) this.clapV *= -0.32;          /* it bounces off the bar */
          else { this.clapV = 0; this.clap = 'hold'; this.holdT = 0.42; }
        }
      }else if(this.clap === 'hold'){
        this.holdT -= dt;
        if(this.holdT <= 0) this.clap = 'open';
      }else if(this.clap === 'open'){
        this.clapT += (REST - this.clapT) * Math.min(1, dt * 7);
        if(REST - this.clapT < 0.004){ this.clapT = REST; this.clap = null; }
      }
      this.hinge.rotation.z = this.clapT;

      if(this.rolling > 0){
        this.rolling += dt / 3.2;
        const ease = t => t * t * (3 - 2 * t);
        const e = Math.min(1, this.rolling);
        this.board.rotation.y = ease(e) * Math.PI * 2;
        if(this.rolling >= 1){ this.rolling = 0; this.board.rotation.y = 0; }
      }

      const R = this.renderer;
      R.setRenderTarget(this.rtC); R.render(this.scene, this.camera);
      R.readRenderTargetPixels(this.rtC, 0, 0, this.COLS, this.ROWS, this.bufC);
      if(EDGES){
        this.scene.overrideMaterial = this.normalMat;
        R.setRenderTarget(this.rtN); R.render(this.scene, this.camera);
        R.readRenderTargetPixels(this.rtN, 0, 0, this.COLS, this.ROWS, this.bufN);
        this.scene.overrideMaterial = null;
      }
      R.setRenderTarget(null);
      this.paint(EDGES);
      announce();                 // there's something on the canvas now
    }

    paint(wantEdges){
      const C = this.COLS, Rr = this.ROWS, bc = this.bufC, bn = this.bufN;
      const cw = this.cw, ch = this.ch, g = this.glyphCtx;
      const RAMP_N = this.RAMP.length - 1, EDGE0 = this.RAMP.length;
      const P = this.P || this.palette();
      const BAY = this.BAYER;
      const sat = SATURATION;

      /* cleared, not filled — the page's own background stays visible */
      g.clearRect(0, 0, this.glyphCv.width, this.glyphCv.height);

      const n = C * Rr;
      if(!this._lum || this._lum.length !== n){ this._lum = new Float32Array(n); this._mask = new Float32Array(n); }
      const lum = this._lum, mask = this._mask;

      for(let y = 0; y < Rr; y++){
        const src = (Rr - 1 - y) * C;
        for(let x = 0; x < C; x++){
          const i = (src + x) * 4;
          let l = (bc[i] * 0.2126 + bc[i + 1] * 0.7152 + bc[i + 2] * 0.0722) / 255;
          l = Math.pow(l, 0.4545);
          l = (l - 0.040) / 0.960;
          if(l > 0){
            l = 1 - Math.exp(-l * 1.30);            /* lift the midtones out of the mud */
            l = (l - 0.46) * 1.62 + 0.26;           /* then widen the separation */
          }
          lum[y * C + x] = l < 0 ? 0 : l > 1 ? 1 : l;
          if(wantEdges){
            const nr = bn[i], ng = bn[i + 1], nb = bn[i + 2];
            mask[y * C + x] = (nr + ng + nb) > 12
              ? 0.34 + (nr * 0.30 + ng * 0.45 + nb * 0.25) / 255
              : -0.9;
          }
        }
      }

      const at = this.atlas;
      for(let y = 0; y < Rr; y++){
        const src = (Rr - 1 - y) * C;
        for(let x = 0; x < C; x++){
          const idx = y * C + x;
          let l = lum[idx];
          let gi = -1;

          if(wantEdges && x > 0 && x < C - 1 && y > 0 && y < Rr - 1){
            const m = mask, o = idx;
            const tl = m[o - C - 1], tc = m[o - C], tr = m[o - C + 1];
            const ml = m[o - 1], mr = m[o + 1];
            const bl = m[o + C - 1], bm = m[o + C], br = m[o + C + 1];
            const gx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
            const gy = (bl + 2 * bm + br) - (tl + 2 * tc + tr);
            const mag = Math.sqrt(gx * gx + gy * gy);
            if(mag > 0.70 && m[o] > -0.5){
              let ang = Math.atan2(gy, gx) + Math.PI / 2;
              ang = ((ang % Math.PI) + Math.PI) % Math.PI;
              const oct = Math.round(ang / (Math.PI / 4)) % 4;
              gi = EDGE0 + oct;
              l = Math.min(1, Math.max(l * 0.5 + 0.46, 0.36 + Math.min(0.48, mag * 0.09)));
            }
          }

          if(gi < 0){
            const d = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / RAMP_N;
            let li = ((l + d) * RAMP_N + 0.5) | 0;
            if(li <= 0) continue;
            if(li > RAMP_N) li = RAMP_N;
            gi = li;
          }

          const i = (src + x) * 4;
          let r, gg, b;
          if(P.duo){
            const s = P.duo, t = l;
            if(t < 0.5){ const k = t * 2; r = s[0][0] + (s[1][0] - s[0][0]) * k; gg = s[0][1] + (s[1][1] - s[0][1]) * k; b = s[0][2] + (s[1][2] - s[0][2]) * k; }
            else       { const k = (t - 0.5) * 2; r = s[1][0] + (s[2][0] - s[1][0]) * k; gg = s[1][1] + (s[2][1] - s[1][1]) * k; b = s[1][2] + (s[2][2] - s[1][2]) * k; }
          }else{
            /* keep the sampled hue, but re-target its brightness to the tone-mapped value */
            const sr = Math.pow(bc[i] / 255, 0.4545),
                  sg = Math.pow(bc[i + 1] / 255, 0.4545),
                  sb = Math.pow(bc[i + 2] / 255, 0.4545);
            const sl = Math.max(0.004, sr * 0.2126 + sg * 0.7152 + sb * 0.0722);
            const k = (l * 0.90 + 0.12) / sl * 255;
            r  = sr * k * P.tint[0] + P.lift * 255;
            gg = sg * k * P.tint[1] + P.lift * 255;
            b  = sb * k * P.tint[2] + P.lift * 255;
            const avg = (r + gg + b) / 3;
            r = avg + (r - avg) * sat; gg = avg + (gg - avg) * (sat * 0.95); b = avg + (b - avg) * (sat * 0.92);
          }
          r  = r  < 0 ? 0 : r  > 255 ? 255 : r;
          gg = gg < 0 ? 0 : gg > 255 ? 255 : gg;
          b  = b  < 0 ? 0 : b  > 255 ? 255 : b;
          let ci = ((r / 42.6) | 0) * 36 + ((gg / 42.6) | 0) * 6 + ((b / 42.6) | 0);
          if(ci <= 0) continue;
          if(ci > 215) ci = 215;
          g.drawImage(at, gi * cw, ci * ch, cw, ch, x * cw, y * ch, cw, ch);
        }
      }

      const ctx = this.ctx;
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(this.glyphCv, 0, 0);
      if(GLOW > 0.01){
        const b = this.bloomCtx;
        b.clearRect(0, 0, this.bloomCv.width, this.bloomCv.height);
        b.drawImage(this.glyphCv, 0, 0, this.bloomCv.width, this.bloomCv.height);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = GLOW;
        ctx.filter = 'blur(2px)';
        ctx.drawImage(this.bloomCv, 0, 0, canvas.width, canvas.height);
        ctx.filter = 'none';
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    }
  }

  /* ==================  SWITCH  =================================== */

  let slate = null, loading = false, failed = false;
  let onscreen = true;

  const stored = (() => {
    try{ return localStorage.getItem(STORE); }catch(e){ return null; }
  })();
  let on = stored !== 'off';          // on unless it was switched off before

  /* below the breakpoint the stage is display:none — nothing to run, and
     nothing to download either */
  function hasRoom(){
    return stage.offsetParent !== null && stage.clientWidth > 40 && stage.clientHeight > 40;
  }
  function running(){ return on && onscreen && hasRoom() && !document.hidden && !failed; }

  function sync(){
    if(slate) slate.setRunning(running());
    else if(running()) load();
  }

  function load(){
    if(loading || failed) return;
    loading = true;
    if(window.THREE){ init(); return; }
    const s = document.createElement('script');
    s.src = THREE_SRC;
    s.onload = init;
    s.onerror = () => { failed = true; loading = false; stage.hidden = true; announce(); };
    document.head.appendChild(s);
  }

  function init(){
    loading = false;
    try{
      slate = new Slate();
    }catch(err){
      /* no WebGL, or the context was refused — leave the space empty
         rather than showing a dead black rectangle */
      failed = true;
      stage.hidden = true;
      console.warn('[clapper] could not start:', err && err.message);
      announce();
      return;
    }
    sync();
  }

  function apply(){
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
    if(out) out.textContent = on ? 'On' : 'Off';
    stage.classList.toggle('is-off', !on);
    if(on && slate) slate.resize();       // it may have been measured at zero width
    sync();
    if(!running()) announce();            // switched off, too narrow, hidden tab
  }

  btn.addEventListener('click', () => {
    on = !on;
    try{ localStorage.setItem(STORE, on ? 'on' : 'off'); }catch(e){}
    apply();
  });

  /* it only lives in the header — stop the loop once it scrolls away */
  let pending = false;
  addEventListener('scroll', () => {
    if(pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const r = stage.getBoundingClientRect();
      const vis = r.bottom > 0 && r.top < innerHeight;
      if(vis !== onscreen){ onscreen = vis; sync(); }
    });
  }, { passive:true });

  document.addEventListener('visibilitychange', sync);

  /* crossing the breakpoint either way — start it, or let it go quiet */
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(sync, 160); });

  apply();
})();

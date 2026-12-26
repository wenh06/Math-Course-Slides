// 数学分析交互演示 —— core.js：表达式编译器 / 画布引擎 / 导航 / 3D 公共场景 / 演示模式
// 本文件被所有 part*.js 依赖；模块代码请改 part1/2/3.js。
    // 0. 通用工具：安全数学表达式编译器 + 绘图辅助
    const MATH_FUNCS = { sin:Math.sin, cos:Math.cos, tan:Math.tan, asin:Math.asin, acos:Math.acos, atan:Math.atan, sinh:Math.sinh, cosh:Math.cosh, tanh:Math.tanh, sqrt:Math.sqrt, cbrt:Math.cbrt, abs:Math.abs, exp:Math.exp, log:Math.log, ln:Math.log, log10:Math.log10, floor:Math.floor, ceil:Math.ceil, sign:Math.sign };
    const MATH_CONSTS = { pi:Math.PI, e:Math.E };
    function compileMathExpr(raw) {
      if (!raw || !raw.trim()) throw new Error('请输入表达式');
      const s = raw.trim().toLowerCase().replace(/（/g,'(').replace(/）/g,')').replace(/π/g,'pi').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/');
      const rawT = []; let i = 0;
      while (i < s.length) {
        const ch = s[i]; if (/\s/.test(ch)) { i++; continue; }
        if (/[0-9.]/.test(ch)) { let ns = ''; while (i < s.length && /[0-9.]/.test(s[i])) ns += s[i++]; const v = parseFloat(ns); if (isNaN(v)) throw new Error('无效数字:'+ns); rawT.push({type:'num',val:v}); continue; }
        if (/[a-z]/.test(ch)) { let id = ''; while (i < s.length && /[a-z0-9]/.test(s[i])) id += s[i++]; rawT.push({type:'id',val:id}); continue; }
        if ('+-*/^'.includes(ch)) { rawT.push({type:'op',val:ch}); i++; continue; }
        if (ch==='(') { rawT.push({type:'lp',val:'('}); i++; continue; }
        if (ch===')') { rawT.push({type:'rp',val:')'}); i++; continue; }
        throw new Error(`不支持字符: "${ch}"`);
      }
      const tokens = [];
      for (let k = 0; k < rawT.length; k++) {
        const cur = rawT[k];
        if (cur.type==='id' && !['x','t','n'].includes(cur.val) && !(cur.val in MATH_FUNCS) && !(cur.val in MATH_CONSTS)) throw new Error(`未识别符号: "${cur.val}"`);
        if (tokens.length > 0) { const p = tokens[tokens.length-1]; if ((p.type==='num'||p.type==='rp'||(p.type==='id'&&!(p.val in MATH_FUNCS)))&&(cur.type==='num'||cur.type==='lp'||cur.type==='id')) tokens.push({type:'op',val:'*'}); }
        tokens.push(cur);
      }
      let pos = 0; const peek = () => tokens[pos], eat = () => tokens[pos++];
      function pExpr() { let l = pTerm(); while (peek()&&peek().type==='op'&&(peek().val==='+'||peek().val==='-')) { const op=eat().val, r=pTerm(), lf=l, rf=r; l = op==='+'?(v=>lf(v)+rf(v)):(v=>lf(v)-rf(v)); } return l; }
      function pTerm() { let l = pUn(); while (peek()&&peek().type==='op'&&(peek().val==='*'||peek().val==='/')) { const op=eat().val, r=pUn(), lf=l, rf=r; l = op==='*'?(v=>lf(v)*rf(v)):(v=>lf(v)/rf(v)); } return l; }
      function pUn() { if (peek()&&peek().type==='op'&&(peek().val==='+'||peek().val==='-')) { const op=eat().val, sub=pUn(); return op==='-'?(v=>-sub(v)):sub; } return pPow(); }
      function pPow() { const b = pPrim(); if (peek()&&peek().type==='op'&&peek().val==='^') { eat(); const e=pUn(); return v=>Math.pow(b(v),e(v)); } return b; }
      function pPrim() {
        const t = peek(); if (!t) throw new Error('表达式不完整');
        if (t.type==='num') { eat(); const v=t.val; return ()=>v; }
        if (t.type==='lp') { eat(); const inn=pExpr(); if (!peek()||peek().type!=='rp') throw new Error('缺少 ")"'); eat(); return inn; }
        if (t.type==='id') {
          eat(); if (['x','t','n'].includes(t.val)) return v=>v;
          if (t.val in MATH_CONSTS) { const c=MATH_CONSTS[t.val]; return ()=>c; }
          if (t.val in MATH_FUNCS) { if (!peek()||peek().type!=='lp') throw new Error(`${t.val}需括号`); eat(); const a=pExpr(); if (!peek()||peek().type!=='rp') throw new Error('缺少")"'); eat(); const fn=MATH_FUNCS[t.val]; return v=>fn(a(v)); }
        }
        throw new Error(`语法错误: "${t.val}"`);
      }
      const fn = pExpr(); if (pos < tokens.length) throw new Error(`多余符号: "${tokens[pos].val}"`);
      return x => { try { const y=fn(x); return (typeof y==='number'&&Number.isFinite(y))?y:NaN; } catch { return NaN; } };
    }
    function numDiff1(f, x, h = 1e-4) { return (f(x + h) - f(x - h)) / (2 * h); }
    function numDiff2(f, x, h = 2e-3) { return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h); }
    function computeSafeYRange(f, xMin, xMax, minSpan = 2.0) {
      const vals = []; for (let i = 0; i <= 280; i++) { const y = f(xMin + ((xMax - xMin) * i) / 280); if (Number.isFinite(y) && Math.abs(y) < 1e4) vals.push(y); }
      if (vals.length < 5) return { range:[-3,3], empty:vals.length===0 };
      vals.sort((a,b)=>a-b);
      let yLo = Math.max(-30, vals[Math.floor(vals.length*0.03)]), yHi = Math.min(30, vals[Math.min(vals.length-1, Math.ceil(vals.length*0.97))]);
      if (yHi - yLo < minSpan) { const m=(yLo+yHi)/2; yLo=m-minSpan/2; yHi=m+minSpan/2; }
      const pad = (yHi - yLo) * 0.16; return { range:[Math.min(0,yLo-pad), Math.max(0,yHi+pad)], empty:false };
    }
    function strokeSafeCurve(ctx, f, xMin, xMax, yMin, yMax, toX, toY, color, width, steps = 400) {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; let pen = false, prevY = NaN; const jump = (yMax - yMin) * 0.85;
      for (let i = 0; i <= steps; i++) {
        const x = xMin + ((xMax - xMin) * i) / steps, y = f(x);
        if (!Number.isFinite(y) || y < yMin - jump || y > yMax + jump) { pen = false; prevY = NaN; continue; }
        if (pen && Math.abs(y - prevY) > jump) pen = false;
        const px = toX(x), py = toY(y); if (!pen) { ctx.moveTo(px, py); pen = true; } else ctx.lineTo(px, py); prevY = y;
      }
      ctx.stroke();
    }
    function setupCanvas(c) {
      const dpr = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w*dpr) || c.height !== Math.round(h*dpr)) { c.width = Math.round(w*dpr); c.height = Math.round(h*dpr); }
      const ctx = c.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0); return { ctx, w, h };
    }
    // 刻度取整齐的步长（1 / 2 / 2.5 / 5 × 10^k），标签按步长保留足够的小数位（原先一律只留一位，0.25 会被显示成 0.3）
    function niceStep(s){ const e=Math.floor(Math.log10(s)), b=s/Math.pow(10,e); return (b>=5?5:b>=2.5?2.5:b>=2?2:1)*Math.pow(10,e); }
    function fmtTick(v, step){ let d=0; while(d<6&&Math.abs(Math.round(step*Math.pow(10,d))-step)>1e-9*step) d++; return String(Number(v.toFixed(d))); }
    function drawAxesGrid(ctx, w, h, pad, xMin, xMax, yMin, yMax, stepX = 1, stepY = 1) {
      stepX = niceStep(stepX); stepY = niceStep(stepY);
      const plotW = w - pad.l - pad.r, plotH = h - pad.t - pad.b;
      const toX = x => pad.l + ((x - xMin)/(xMax - xMin))*plotW, toY = y => pad.t + (1 - (y - yMin)/(yMax - yMin))*plotH;
      ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 1;
      for (let gx = Math.ceil(xMin/stepX)*stepX; gx <= xMax; gx += stepX) { ctx.beginPath(); ctx.moveTo(toX(gx),pad.t); ctx.lineTo(toX(gx),h-pad.b); ctx.stroke(); }
      for (let gy = Math.ceil(yMin/stepY)*stepY; gy <= yMax; gy += stepY) { ctx.beginPath(); ctx.moveTo(pad.l,toY(gy)); ctx.lineTo(w-pad.r,toY(gy)); ctx.stroke(); }
      const axisY = Math.min(Math.max(toY(0),pad.t),h-pad.b), axisX = Math.min(Math.max(toX(0),pad.l),w-pad.r);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(pad.l,axisY); ctx.lineTo(w-pad.r,axisY); ctx.moveTo(axisX,pad.t); ctx.lineTo(axisX,h-pad.b); ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.font = '11px Consolas,sans-serif'; ctx.textAlign = 'center';
      for (let gx = Math.ceil(xMin/stepX)*stepX; gx <= xMax+1e-6; gx += stepX) { if (Math.abs(gx)<1e-6&&axisX>pad.l+15) continue; ctx.fillText(fmtTick(gx, stepX), toX(gx), axisY+15); }
      ctx.textAlign = 'right';
      for (let gy = Math.ceil(yMin/stepY)*stepY; gy <= yMax+1e-6; gy += stepY) { if (Math.abs(gy)<1e-6) continue; ctx.fillText(fmtTick(gy, stepY), axisX-7, toY(gy)+4); }
      return { toX, toY, axisX, axisY, plotW, plotH };
    }
    function bindModeTabs(tabId, presetId, customId, cb) {
      const tabs = document.querySelectorAll(`#${tabId} .mode-tab`);
      tabs.forEach(tab => tab.addEventListener('click', () => {
        tabs.forEach(t=>t.classList.remove('active')); tab.classList.add('active'); const m = tab.dataset.mode;
        document.getElementById(presetId).style.display = m==='preset'?'block':'none';
        document.getElementById(customId).style.display = m==='custom'?'block':'none'; cb(m);
      }));
    }
    function buildIntegralTable(f, xMin, xMax, N = 800) {
      const dx = (xMax - xMin)/N, xs = new Float64Array(N+1), ys = new Float64Array(N+1), F0 = new Float64Array(N+1); let hasNaN = false;
      for (let i = 0; i <= N; i++) {
        xs[i] = xMin + i*dx; let y = f(xs[i]); if (!Number.isFinite(y)) { y = NaN; hasNaN = true; } ys[i] = y;
        F0[i] = i===0 ? 0 : F0[i-1] + ((Number.isFinite(ys[i-1])&&Number.isFinite(y)) ? 0.5*(ys[i-1]+y)*dx : 0);
      }
      return { xs, ys, F0, hasNaN, evalF: x => { const pos=(Math.max(xMin,Math.min(xMax,x))-xMin)/dx, idx=Math.min(N-1,Math.floor(pos)), f0=pos-idx; return F0[idx]*(1-f0)+F0[idx+1]*f0; } };
    }

    // 目录与导航
    const TOPICS = [
      { id:'seq', group:'极限与连续', name:'1、数列极限', formula:'\\lim_{n \\to \\infty} a_n = A \\iff \\forall \\varepsilon > 0,\\ \\exists N,\\ n > N \\implies |a_n - A| < \\varepsilon' },
      { id:'limit', group:'极限与连续', name:'2、函数在一点处的极限', formula:'\\lim_{x \\to x_0} f(x) = A \\iff \\forall \\varepsilon > 0,\\ \\exists \\delta > 0,\\ 0 < |x - x_0| < \\delta \\implies |f(x) - A| < \\varepsilon' },
      { id:'cont', group:'极限与连续', name:'3、连续函数', formula:'\\lim_{\\Delta x \\to 0} [f(x_0 + \\Delta x) - f(x_0)] = 0' },
      { id:'discont', group:'极限与连续', name:'4、函数间断点类型的判断', formula:'\\text{第一类（左右极限均存在）：可去、跳跃} \\quad | \\quad \\text{第二类：无穷、震荡}' },
      { id:'lim1', group:'极限与连续', name:'5、第一重要极限公式', formula:'\\sin x < x < \\tan x \\implies \\cos x < \\frac{\\sin x}{x} < 1 \\implies \\lim_{x \\to 0} \\frac{\\sin x}{x} = 1' },
      { id:'lim2', group:'极限与连续', name:'6、第二重要极限公式', formula:'\\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n = e \\approx 2.7182818\\cdots' },
      { id:'zero', group:'极限与连续', name:'7、零点存在定理', formula:'f \\in C[a, b],\\ f(a) \\cdot f(b) < 0 \\implies \\exists \\xi \\in (a, b),\\ f(\\xi) = 0' },
      { id:'unifcont', group:'极限与连续', name:'21、一致连续', formula:'\\text{一致连续：}\\ \\forall\\varepsilon>0,\\ \\exists\\delta>0,\\ \\forall x_1,x_2\\in I,\\ |x_1-x_2|<\\delta \\Rightarrow |f(x_1)-f(x_2)|<\\varepsilon' },
      { id:'deriv', group:'导数与中值定理', name:'8、导数的概念', formula:'f\'(x_0) = \\lim_{\\Delta x \\to 0} \\frac{f(x_0 + \\Delta x) - f(x_0)}{\\Delta x}' },
      { id:'lhopital', group:'导数与中值定理', name:'9、洛必达法则', formula:'\\lim_{x \\to x_0} \\frac{f(x)}{g(x)} = \\lim_{x \\to x_0} \\frac{f\'(x)}{g\'(x)} \\quad (\\text{0/0 型切线斜率比})' },
      { id:'rolle', group:'导数与中值定理', name:'10、罗尔中值定理', formula:'f \\in C[a,b] \\cap D(a,b),\\ f(a)=f(b) \\implies \\exists \\xi \\in (a,b),\\ f\'(\\xi) = 0' },
      { id:'lagrange', group:'导数与中值定理', name:'11、拉格朗日中值定理', formula:'f\'(\\xi) = \\frac{f(b) - f(a)}{b - a} \\quad (\\text{存在与弦 } AB \\text{ 平行的切线})' },
      { id:'extrema', group:'导数与中值定理', name:'12、函数的极值', formula:'f\'(x_0)=0 \\text{ 且 } f\'(x) \\text{ 在 } x_0 \\text{ 两侧变号} \\implies x_0 \\text{ 为极值点}' },
      { id:'concavity', group:'导数与中值定理', name:'13、函数曲线的凹凸性', formula:'f\'\'(x) > 0 \\text{ (U形, 弦在上方)} \\quad | \\quad f\'\'(x) < 0 \\text{ (∩形, 弦在下方)}' },
      { id:'curvature', group:'导数与中值定理', name:'14、曲率', formula:'\\kappa = \\frac{|y\'\'|}{(1 + y\'^2)^{3/2}}, \\qquad R = \\frac{1}{\\kappa}' },
      { id:'taylor', group:'导数与中值定理', name:'22、Taylor 公式与余项', formula:'f(x)=\\sum_{k=0}^{n}\\frac{f^{(k)}(x_0)}{k!}(x-x_0)^k+R_n(x),\\quad R_n=\\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x-x_0)^{n+1}' },
      { id:'indef', group:'积分', name:'15、不定积分的概念', formula:'\\int f(x)\\,dx = F(x) + C \\quad (\\text{斜率场相同的平行曲线族})' },
      { id:'defint', group:'积分', name:'16、定积分的概念', formula:'\\int_a^b f(x)\\,dx = \\lim_{\\lambda \\to 0} \\sum_{i=1}^n f(\\xi_i)\\Delta x_i' },
      { id:'ftc', group:'积分', name:'17、变上限积分及其导数', formula:'\\Phi(x) = \\int_a^x f(t)\\,dt \\implies \\Phi\'(x) = f(x) \\approx \\frac{\\Delta S}{\\Delta x}' },
      { id:'nl', group:'积分', name:'18、牛顿-莱布尼茨公式', formula:'\\int_a^b f(x)\\,dx = [F(b)+C] - [F(a)+C] = F(b) - F(a)' },
      { id:'vol3d', group:'积分', name:'19、定积分的应用之旋转体的体积', formula:'V = \\pi \\int_a^b [f(x)]^2\\,dx' },
      { id:'improper', group:'积分', name:'20、反常积分', formula:'\\int_1^{+\\infty} \\frac{1}{x^p}\\,dx \\ (p>1 \\text{ 收敛}) \\quad | \\quad \\text{托里拆利小号: } V=\\pi,\\ S=+\\infty' },
      { id:'rearrange', group:'级数与一致收敛', name:'23、Riemann 重排定理', formula:'\\text{条件收敛} \\Rightarrow \\text{可重排收敛到任意 } S\\in\\mathbb{R};\\quad \\text{绝对收敛} \\Rightarrow \\text{重排不变和}' },
      { id:'unifconv', group:'级数与一致收敛', name:'24、一致收敛 vs 逐点收敛', formula:'\\sup_{x\\in I}|f_n(x)-f(x)|\\to 0 \\iff f_n \\rightrightarrows f \\ \\text{（整条曲线钻进 } \\varepsilon\\text{-管）}' },
      { id:'fourier', group:'级数与一致收敛', name:'25、Fourier 级数与 Gibbs 现象', formula:'\\text{方波 } S_N=\\frac{4}{\\pi}\\sum_{k\\ \\mathrm{odd}}\\frac{\\sin kx}{k},\\qquad \\text{Gibbs 过冲} \\to 8.95\\%' },
    ];
    let activeModule = 'seq';
    const DRAW_MAP = {
      seq:()=>drawSeq(), limit:()=>drawLimit(), cont:()=>drawCont(), discont:()=>drawDiscont(), lim1:()=>drawLim1(),
      lim2:()=>drawLim2(), zero:()=>drawZero(), deriv:()=>drawDeriv(), lhopital:()=>drawLhop(), rolle:()=>drawRolle(),
      lagrange:()=>drawLag(), extrema:()=>drawExtrema(), concavity:()=>drawConc(), curvature:()=>drawCurv(), indef:()=>drawIndef(),
      defint:()=>drawDefint(), ftc:()=>drawFTC(), nl:()=>drawNL(), vol3d:()=>resizeThree(), improper:()=>updateImpView(), unifcont:()=>drawUnifcont(), taylor:()=>drawTaylor(), rearrange:()=>drawRearrange(), unifconv:()=>drawUcv(), fourier:()=>drawFourier()
    };
    function renderFormula(l) { const el = document.getElementById('moduleFormula'); if (window.katex) katex.render(l, el, { throwOnError:false, strict:false }); else el.textContent = l; }
    // 顶栏公式：第 1、2 题切到“否命题”时换成否定形式
    function refreshFormula(){ if(activeModule==='seq'&&seqClaim==='neg') return renderFormula(SEQ_TOP_NEG); if(activeModule==='limit'&&limClaim==='neg') return renderFormula(LIM_TOP_NEG); const t=TOPICS.find(t=>t.id===activeModule); if(t) renderFormula(t.formula); }
    function buildSidebar() {
      const list = document.getElementById('topicList'); list.innerHTML = '';
      let lastGroup = null;
      TOPICS.forEach(t => {
        if (t.group !== lastGroup) { lastGroup = t.group; const gh = document.createElement('div'); gh.className = 'group-head'; gh.textContent = t.group; list.appendChild(gh); }
        const d = document.createElement('div'); d.className = `topic-item ${t.id===activeModule?'active':''}`;
        d.innerHTML = `<span>${t.name}</span><span class="badge">就绪</span>`;
        d.onclick = () => { activeModule = t.id; document.getElementById('moduleTitle').textContent = t.name; refreshFormula(); document.querySelectorAll('.module-view').forEach(v=>v.classList.remove('active')); document.getElementById('view-'+t.id).classList.add('active'); buildSidebar(); setTimeout(()=>DRAW_MAP[t.id](), 30); };
        list.appendChild(d);
      });
    }
    function labelBox(ctx,text,x,y,color){ ctx.font='bold 14px sans-serif'; ctx.textAlign='left'; const tw=ctx.measureText(text).width; ctx.fillStyle='rgba(255,255,255,0.92)'; ctx.fillRect(x-4,y-13,tw+8,18); ctx.fillStyle=color; ctx.fillText(text,x,y); }
    // 19. 3D 旋转体（支持复用简易 3D 轨道控制器）
    function attachOrbit(dom, getCamState, onUpdate) {
      let drag=false, prev={x:0,y:0};
      dom.addEventListener('mousedown',e=>{drag=true;prev={x:e.clientX,y:e.clientY};});
      window.addEventListener('mouseup',()=>{drag=false;});
      window.addEventListener('mousemove',e=>{if(!drag)return;const st=getCamState();st.th-=(e.clientX-prev.x)*0.008;st.ph=Math.max(0.15,Math.min(Math.PI-0.15,st.ph-(e.clientY-prev.y)*0.008));prev={x:e.clientX,y:e.clientY};onUpdate();});
      dom.addEventListener('wheel',e=>{e.preventDefault();const st=getCamState();st.dist=Math.max(3.5,Math.min(20,st.dist+e.deltaY*0.006));onUpdate();},{passive:false});
    }
    function createBasicThreeScene(container, camState, targetX) {
      const w=container.clientWidth||700, h=container.clientHeight||500, sc=new THREE.Scene(); sc.background=new THREE.Color(0x0f172a);
      const cam=new THREE.PerspectiveCamera(42,w/h,0.1,100), ren=new THREE.WebGLRenderer({antialias:true});
      ren.setSize(w,h); ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); container.appendChild(ren.domElement);
      sc.add(new THREE.AmbientLight(0xffffff,0.65)); const d1=new THREE.DirectionalLight(0xffffff,0.85); d1.position.set(5,8,6); sc.add(d1);
      const d2=new THREE.DirectionalLight(0x93c5fd,0.4); d2.position.set(-4,-5,-4); sc.add(d2);
      const grid=new THREE.GridHelper(16,16,0x334155,0x1e293b); grid.position.set(targetX,-2.4,0); sc.add(grid);
      sc.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2,0,0),new THREE.Vector3(16,0,0)]),new THREE.LineBasicMaterial({color:0xf87171})));
      sc.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,-2.8,0),new THREE.Vector3(0,3.2,0)]),new THREE.LineBasicMaterial({color:0x34d399})));
      const grp=new THREE.Group(); sc.add(grp);
      return { sc, cam, ren, grp };
    }


    // ===== 投影演示模式 =====
    const DEMO_PLAY_BTN = { cont:'btnContPlay', lim1:'btnLim1Play', lim2:'btnLim2Play', zero:'btnZeroAuto', deriv:'btnDerivPlayR', lhop:'btnLhopPlay', defint:'btnDefPlay', ftc:'btnFtcPlay', curv:'btnCurvPlay', vol3d:'btnVolPlay', improper:'btnImpInfPlay', taylor:'btnTaylorPlay', rearrange:'btnRrPlay', fourier:'btnFrPlay' };
    let demoMode = false;
    function setDemo(on) {
      demoMode = on; document.body.classList.toggle('demo', on);
      const b = document.getElementById('btnDemoMode'); if (b) b.textContent = on ? '🖥️ 退出演示 (D)' : '🖥️ 演示模式 (D)';
      if (DRAW_MAP[activeModule]) DRAW_MAP[activeModule]();
    }
    function toggleFullscreen() { try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(()=>{}); } catch(e) {} }
    document.addEventListener('keydown', e => {
      const tag = (e.target.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'd' || e.key === 'D') { setDemo(!demoMode); }
      else if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const ids = TOPICS.map(t => t.id); let i = ids.indexOf(activeModule);
        i = (i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length;
        document.querySelectorAll('.topic-item')[i].click(); e.preventDefault();
      } else if (e.key === ' ') {
        const id = DEMO_PLAY_BTN[activeModule]; if (id) { const btn = document.getElementById(id); if (btn) btn.click(); }
        e.preventDefault();
      }
    });

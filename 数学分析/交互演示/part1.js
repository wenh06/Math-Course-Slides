// 数学分析交互演示 —— part1.js：数分 I（模块 1–14 + 一致连续 + Taylor）
    // 1. 数列极限
    const SEQ_NMAX = 150, SEQ_NCAP = 120;
    const SEQ_PRESETS = {
      alt:{f:n=>1+Math.pow(-1,n)/n,A:1,yMin:-0.2,yMax:2.2},
      mono:{f:n=>2*n/(n+1),A:2,yMin:0.5,yMax:2.6},
      osc:{f:n=>1+Math.sin(n)/Math.pow(n,0.7),A:1,yMin:-0.2,yMax:2.2},
      div:{f:n=>Math.pow(-1,n),A:0,yMin:-1.6,yMax:1.6,neg:true},
      wrong0:{f:n=>n/(n+1),A:0,yMin:-0.4,yMax:1.4,neg:true},
      wrong1:{f:n=>2*n/(n+1),A:1,yMin:0.2,yMax:2.4,neg:true}
    };
    let seqMode='preset', seqCustom={f:n=>1+Math.pow(-1,n)/n,A:1,yMin:-0.5,yMax:2.5}, seqClaim='pos', seqAnimId=null;
    const getSeq = () => seqMode==='preset'?SEQ_PRESETS[document.getElementById('seqPreset').value]:seqCustom;
    const SEQ_TEX_POS='\\textcolor{#2563eb}{\\forall\\varepsilon>0},\\ \\textcolor{#059669}{\\exists N},\\ n>N \\Rightarrow |a_n-A|<\\varepsilon';
    const SEQ_TEX_NEG='\\textcolor{#059669}{\\exists\\,\\varepsilon_0>0},\\ \\textcolor{#2563eb}{\\forall N},\\ \\textcolor{#dc2626}{\\exists\\,n>N}:\\ |a_n-A|\\ge\\varepsilon_0';
    const SEQ_TOP_NEG='\\lim_{n \\to \\infty} a_n \\ne A \\iff \\exists\\,\\varepsilon_0 > 0,\\ \\forall N,\\ \\exists\\,n > N:\\ |a_n - A| \\ge \\varepsilon_0';
    function renderClaim(elId, tex){ const el=document.getElementById(elId); if(window.katex) katex.render(tex, el, { throwOnError:false, strict:false, displayMode:true }); else el.textContent=tex; }
    // n > N 中第一个落在带外的项。只在画出来的 SEQ_NMAX 项里做数值检验，找不到返回 0
    function seqFirstBad(p, N, eps) { for (let n=N+1;n<=SEQ_NMAX;n++){ const y=p.f(n); if(!Number.isFinite(y)||Math.abs(y-p.A)>=eps) return n; } return 0; }
    function applyCustomSeq() { const e=document.getElementById('seqErrMsg'); e.style.display='none'; try { const fn=compileMathExpr(document.getElementById('seqExprInput').value), A=parseFloat(document.getElementById('seqAInput').value); if (!Number.isFinite(A)) throw new Error('A无效'); let y0=A-1.2,y1=A+1.2; for(let n=1;n<=SEQ_NMAX;n++){const y=fn(n);if(Number.isFinite(y)&&Math.abs(y)<30){y0=Math.min(y0,y-0.3);y1=Math.max(y1,y+0.3);}} seqCustom={f:fn,A,yMin:y0,yMax:y1}; drawSeq(); } catch(err){ e.textContent='❌ '+err.message; e.style.display='block'; } }
    function drawSeq() {
      const c=document.getElementById('canvasSeq'); if (!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), p=getSeq(), neg=seqClaim==='neg';
      const eps=parseFloat(document.getElementById('seqEpsSlider').value), N=parseInt(document.getElementById('seqNSlider').value,10);
      document.getElementById('seqEpsVal').textContent=eps.toFixed(2); document.getElementById('seqNVal').textContent=N;
      ctx.clearRect(0,0,w,h); const pad={l:50,r:24,t:28,b:40};
      const {toX,toY,plotW}=drawAxesGrid(ctx,w,h,pad,0,SEQ_NMAX,p.yMin,p.yMax,10,0.5);
      const rDot=Math.max(1.7,Math.min(4,plotW/SEQ_NMAX*0.38)), yT=toY(p.A+eps), yB=toY(p.A-eps);
      ctx.fillStyle='rgba(16,185,129,0.14)'; ctx.fillRect(pad.l,yT,plotW,yB-yT);
      ctx.strokeStyle='#10b981'; ctx.lineWidth=1.6; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(pad.l,yT); ctx.lineTo(w-pad.r,yT); ctx.moveTo(pad.l,yB); ctx.lineTo(w-pad.r,yB); ctx.stroke();
      ctx.strokeStyle='#2563eb'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(toX(N),pad.t); ctx.lineTo(toX(N),h-pad.b); ctx.stroke(); ctx.setLineDash([]);
      const bad=seqFirstBad(p,N,eps);
      for(let n=1;n<=SEQ_NMAX;n++){ const y=p.f(n); if(!Number.isFinite(y)) continue; ctx.beginPath(); ctx.arc(toX(n),toY(y),n>N?rDot:rDot*0.8,0,Math.PI*2); ctx.fillStyle=n<=N?'#94a3b8':(Math.abs(y-p.A)<eps?'#2563eb':'#dc2626'); ctx.fill(); }
      if(neg&&bad){ const by=toY(p.f(bad)), lx=Math.max(pad.l+36,Math.min(w-pad.r-36,toX(bad)));
        ctx.beginPath(); ctx.arc(toX(bad),by,rDot+5,0,Math.PI*2); ctx.strokeStyle='#dc2626'; ctx.lineWidth=2.4; ctx.stroke();
        ctx.fillStyle='#dc2626'; ctx.font='bold 13px Consolas,sans-serif'; ctx.textAlign='center'; ctx.fillText(`n* = ${bad}`,lx,by<pad.t+42?by+rDot+28:by-rDot-13); }
      const st=document.getElementById('seqStatus'), wit=document.getElementById('seqWitBox');
      if(!neg){
        wit.style.display='none';
        if(bad){ st.className='status-box status-danger';
          st.innerHTML = N<SEQ_NCAP ? `❌ <strong>n = ${bad} 落在带外（红点）</strong>，请增大 N。`
            : `❌ <strong>N 已到 ${SEQ_NCAP}，n = ${bad} 仍落在带外。</strong>如果每换一个 N 都有这样的点，说明 aₙ 不以 A 为极限——切到「否命题」看看。`; }
        else { st.className='status-box status-success'; st.innerHTML=`✅ <strong>达标！</strong>n &gt; ${N} 的点列全部落入绿色误差带（数值检验到 n = ${SEQ_NMAX}）。`; }
      } else {
        const rows=[1,2,5,10,20,50,80,100,SEQ_NCAP].map(k=>({N:k,b:seqFirstBad(p,k,eps)}));
        wit.style.display='block';
        wit.innerHTML=`<div class="ctrl-label" style="margin-bottom:5px;"><span>逐个检验：每个 N 后面都找得到逃逸点吗</span></div><table class="wit-table"><tr><th>N</th><th>逃逸点 n*</th><th>|aₙ* − A|</th></tr>`+rows.map(r=>`<tr class="${r.N===N?'cur':''}"><td>${r.N}</td><td class="${r.b?'bad':'none'}">${r.b?('n = '+r.b):'没有'}</td><td class="${r.b?'bad':'none'}">${r.b?Math.abs(p.f(r.b)-p.A).toFixed(3):'—'}</td></tr>`).join('')+`</table><p class="note-text" style="margin-top:5px;">数值检验范围 n ≤ ${SEQ_NMAX}，用来帮助理解；严格证明见讲义。</p>`;
        const all=rows.every(r=>r.b>0);
        if(bad){ st.className='status-box status-danger';
          st.innerHTML=`🔴 <strong>N = ${N} 时找到逃逸点 n* = ${bad}</strong>：|a<sub>n*</sub> − A| = ${Math.abs(p.f(bad)-p.A).toFixed(3)} ≥ ε₀ = ${eps.toFixed(2)}。`+(all?`表里每个 N 都找得到 → 对任意 N 都有 n &gt; N 落在带外 → <strong>aₙ 不以 A 为极限</strong>。`:`但并不是每个 N 都找得到，还不足以否定。`); }
        else { st.className='status-box status-warn';
          st.innerHTML=`🟡 <strong>N = ${N} 之后找不到逃逸点</strong>：「任意 N」被打破，ε₀ = ${eps.toFixed(2)} 不能用来否定。若每个 ε₀ 都如此，则 aₙ → A。`; }
      }
    }
    function stopSeqAnim(){ if(seqAnimId){ cancelAnimationFrame(seqAnimId); seqAnimId=null; } document.getElementById('btnSeqNegPlay').textContent='▶ 演示：N 增大，逃逸点仍在'; }
    function applySeqClaim() {
      const neg=seqClaim==='neg';
      document.querySelectorAll('#seqClaimTabs .mode-tab').forEach(t=>t.classList.toggle('active',t.dataset.claim===seqClaim));
      document.getElementById('seqBtnPos').style.display=neg?'none':'block'; document.getElementById('seqBtnNeg').style.display=neg?'block':'none';
      document.getElementById('seqEpsLabel').textContent=neg?'反例精度 ε₀':'精度 ε'; document.getElementById('seqNLabel').textContent=neg?'对手给出的 N':'门槛 N';
      document.getElementById('seqClaimNote').innerHTML=neg
        ? '角色互换：你先定一个 <strong>ε₀</strong>（绿），对手任意给 <strong>N</strong>（蓝），你指出 <strong>n &gt; N</strong> 的逃逸点（红圈）。<strong>每个 N</strong> 都指得出，才能否定。'
        : '对手出 <strong>ε</strong>（蓝），你找 <strong>N</strong>（绿）：让 n &gt; N 的点全部落入绿色带。<strong>每个 ε</strong> 都做得到，才是 aₙ → A。';
      renderClaim('seqClaimBox', neg?SEQ_TEX_NEG:SEQ_TEX_POS);
      if(neg&&seqMode==='preset'&&!SEQ_PRESETS[document.getElementById('seqPreset').value].neg) document.getElementById('seqPreset').value='div';
      stopSeqAnim(); drawSeq(); refreshFormula();
    }
    document.querySelectorAll('#seqClaimTabs .mode-tab').forEach(tab=>tab.addEventListener('click',()=>{ if(seqClaim===tab.dataset.claim)return; seqClaim=tab.dataset.claim; applySeqClaim(); }));
    bindModeTabs('seqModeTabs','seqPresetBox','seqCustomBox',m=>{seqMode=m; if(m==='custom')applyCustomSeq(); else drawSeq();});
    document.getElementById('seqPreset').addEventListener('change',drawSeq); document.getElementById('btnSeqApply').addEventListener('click',applyCustomSeq);
    document.getElementById('seqEpsSlider').addEventListener('input',drawSeq);
    document.getElementById('seqNSlider').addEventListener('input',()=>{if(seqAnimId)stopSeqAnim();drawSeq();});
    document.getElementById('btnSeqAutoN').addEventListener('click',()=>{ const p=getSeq(),eps=parseFloat(document.getElementById('seqEpsSlider').value), sl=document.getElementById('seqNSlider'); let fN=0; for(let N=1;N<=SEQ_NCAP;N++){ if(!seqFirstBad(p,N,eps)){fN=N;break;} } if(fN){ sl.value=fN; drawSeq(); } else { sl.value=SEQ_NCAP; drawSeq(); const st=document.getElementById('seqStatus'); st.className='status-box status-warn'; st.innerHTML=`⚠️ <strong>N = 1…${SEQ_NCAP}，每一个后面都有越界点。</strong>这提示 aₙ 不以 A 为极限——切到「否命题」看个究竟。`; } });
    document.getElementById('btnSeqChallenge').addEventListener('click',()=>{ document.getElementById('seqEpsSlider').value=(0.08+Math.random()*0.22).toFixed(2); document.getElementById('seqNSlider').value=2; drawSeq(); });
    document.getElementById('btnSeqNegPlay').addEventListener('click',()=>{
      if(seqAnimId){ stopSeqAnim(); return; }
      const sl=document.getElementById('seqNSlider'), btn=document.getElementById('btnSeqNegPlay'); sl.value=1; drawSeq(); btn.textContent='⏸ 暂停'; let lt=0;
      const step=t=>{ if(t-lt>70){ lt=t; const v=parseInt(sl.value,10)+1; if(v>=SEQ_NCAP){ stopSeqAnim(); return; } sl.value=v; drawSeq(); } seqAnimId=requestAnimationFrame(step); };
      seqAnimId=requestAnimationFrame(step);
    });
    document.getElementById('btnSeqNegRand').addEventListener('click',()=>{ stopSeqAnim(); document.getElementById('seqNSlider').value=1+Math.floor(Math.random()*SEQ_NCAP); drawSeq(); });
    applySeqClaim();

    // 2. 函数极限
    const LIM_DMAX = 1.5, LIM_DMIN = 0.002;
    // δ 滑块是对数刻度：拖到最左能压到 0.002，“无论 δ 多小”才看得出来
    const sliderToDelta = t => LIM_DMAX*Math.pow(LIM_DMIN/LIM_DMAX, t/100), deltaToSlider = d => 100*Math.log(d/LIM_DMAX)/Math.log(LIM_DMIN/LIM_DMAX);
    const fmtDelta = d => String(Number(d.toPrecision(3)));
    const fmtGap = v => v < 1e4 ? String(Number(v.toPrecision(3))) : v.toExponential(1).replace('e+','×10<sup>').replace('e-','×10<sup>−')+'</sup>';
    const LIM_PRESETS = {
      hole:{x0:2,A:4,hasHole:true,pointY:null,ends:[4,4],f:x=>Math.abs(x-2)<1e-9?NaN:(x*x-4)/(x-2),xMin:-0.5,xMax:4.5,yMin:0,yMax:7},
      quad:{x0:2,A:2,hasHole:false,pointY:2,f:x=>0.5*x*x,xMin:-0.5,xMax:4.2,yMin:-0.5,yMax:6.5},
      sin:{x0:0,A:2,hasHole:true,pointY:null,ends:[2,2],f:x=>Math.abs(x)<1e-9?NaN:Math.sin(2*x)/x,xMin:-2.4,xMax:2.4,yMin:-1,yMax:3.8},
      jumpval:{x0:1,A:2,hasHole:true,pointY:3.5,ends:[2,2],f:x=>Math.abs(x-1)<1e-9?3.5:x+1,xMin:-1,xMax:3.5,yMin:0,yMax:5},
      osc:{x0:0,A:0,hasHole:true,pointY:null,ends:null,neg:true,wild:true,f:x=>Math.abs(x)<1e-9?NaN:Math.sin(1/x),xMin:-2.4,xMax:2.4,yMin:-1.6,yMax:1.6},
      sgn:{x0:0,A:1,hasHole:true,pointY:null,ends:[-1,1],neg:true,f:x=>x<0?-1:1,xMin:-2.4,xMax:2.4,yMin:-1.6,yMax:1.6},
      blow:{x0:0,A:0,hasHole:true,pointY:null,ends:null,neg:true,f:x=>Math.abs(x)<1e-9?NaN:1/(x*x),xMin:-2.4,xMax:2.4,yMin:-0.6,yMax:6}
    };
    let limDelta = sliderToDelta(parseFloat(document.getElementById('deltaSlider').value));
    let limMode='preset', limCustom={x0:0,A:3,hasHole:true,pointY:null,ends:null,hollow:true,neg:false,wild:false,f:x=>Math.sin(3*x)/x,xMin:-2.4,xMax:2.4,yMin:-1.5,yMax:4.8}, limClaim='pos', limAnimId=null;
    const getLim = () => limMode==='preset'?LIM_PRESETS[document.getElementById('limPreset').value]:limCustom;
    const LIM_TEX_POS='\\textcolor{#2563eb}{\\forall\\varepsilon>0},\\ \\textcolor{#059669}{\\exists\\delta>0},\\ 0<|x-x_0|<\\delta \\Rightarrow |f(x)-A|<\\varepsilon';
    const LIM_TEX_NEG='\\textcolor{#059669}{\\exists\\,\\varepsilon_0>0},\\ \\textcolor{#2563eb}{\\forall\\delta>0},\\ \\textcolor{#dc2626}{\\exists\\,x:\\ 0<|x-x_0|<\\delta},\\ |f(x)-A|\\ge\\varepsilon_0';
    const LIM_TOP_NEG='\\lim_{x \\to x_0} f(x) \\ne A \\iff \\exists\\,\\varepsilon_0 > 0,\\ \\forall \\delta > 0,\\ \\exists\\,x:\\ 0 < |x - x_0| < \\delta,\\ |f(x) - A| \\ge \\varepsilon_0';
    // 预设里“x₀ 处无定义”用半径 1e-9 的小圈实现（δ 最小时抽样点离 x₀ 也有 1e-6，不会误落进去）。
    // 去心邻域 0<|x-x₀|<δ 里离 x₀ 最近、且落在带外的点；整个邻域都在带内则返回 NaN。两侧各取 1000 个内点（端点 x₀±δ 不属于去心邻域，不取）
    function limFindBad(p, delta, eps) { for(let k=1;k<=1000;k++){ for(const s of [1,-1]){ const x=p.x0+s*(k-0.5)*delta/1000, y=p.f(x); if(!Number.isFinite(y)||Math.abs(y-p.A)>=eps) return x; } } return NaN; }
    function setLimDelta(d){ limDelta=Math.max(LIM_DMIN,Math.min(LIM_DMAX,d)); document.getElementById('deltaSlider').value=deltaToSlider(limDelta).toFixed(1); }
    function drawTarget(ctx,x,y){ ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.strokeStyle='#0f172a';ctx.lineWidth=2;ctx.stroke(); ctx.beginPath();ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fillStyle='#0f172a';ctx.fill(); ctx.font='bold 12px sans-serif';ctx.textAlign='left';ctx.fillText('(x₀, A)',x+13,y+4); }
    function applyCustomLimit(probe=false) {
      const e=document.getElementById('limErrMsg'), wn=document.getElementById('limWarnMsg'); e.style.display='none'; wn.style.display='none';
      try {
        const fn=compileMathExpr(document.getElementById('limExprInput').value), x0=parseFloat(document.getElementById('limX0Input').value); if(!Number.isFinite(x0)) throw new Error('x₀无效');
        const yL=fn(x0-1e-5), yR=fn(x0+1e-5), y0=fn(x0);
        if(probe){ if(!Number.isFinite(yL)||!Number.isFinite(yR)){wn.textContent='⚠️ 邻域存在无穷';wn.style.display='block';return;} if(Math.abs(yL-yR)>0.05){wn.textContent='⚠️ 左右极限不等，极限可能不存在';wn.style.display='block';} document.getElementById('limAInput').value=((yL+yR)/2).toFixed(3); }
        const A=parseFloat(document.getElementById('limAInput').value); if(!Number.isFinite(A)) throw new Error('A无效');
        const xMin=x0-2.4, xMax=x0+2.4, {range,empty}=computeSafeYRange(fn,xMin,xMax,2.4); if(empty) throw new Error('无实数定义');
        // wild：在 x₀ 附近振荡得很厉害（如 sin(1/x)），画曲线时在 x₀ 附近加密采样
        const wild=[1e-2,1e-3,1e-4].some(hh=>{const a=fn(x0+hh),b=fn(x0+2*hh);return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)>0.4;});
        limCustom={x0,A,f:fn,hasHole:!Number.isFinite(y0),pointY:Number.isFinite(y0)?y0:null,xMin,xMax,yMin:Math.min(range[0],A-1.8),yMax:Math.max(range[1],A+1.8),ends:null,hollow:Number.isFinite(yL)&&Number.isFinite(yR)&&Math.abs(yL-A)<0.05&&Math.abs(yR-A)<0.05,neg:false,wild}; drawLimit();
      } catch(err){ e.textContent='❌ '+err.message; e.style.display='block'; }
    }
    function drawWitness(ctx,p,toX,toY,pad,w,h,badX) {
      const yv=p.f(badX), fin=Number.isFinite(yv), bx=toX(badX);
      const inside=fin&&yv>=p.yMin&&yv<=p.yMax, up=fin&&yv>p.yMax, by=inside?toY(yv):(up?pad.t+9:h-pad.b-9);
      ctx.beginPath();ctx.arc(bx,by,7.5,0,Math.PI*2);ctx.strokeStyle='#dc2626';ctx.lineWidth=2.6;ctx.stroke();
      if(!inside){ ctx.beginPath();ctx.moveTo(bx,by+(up?-13:13));ctx.lineTo(bx-6,by+(up?-3:3));ctx.lineTo(bx+6,by+(up?-3:3));ctx.closePath();ctx.fillStyle='#dc2626';ctx.fill(); }
      const lx=pad.l+14, ly=pad.t+54, label=`逃逸点 x* = ${String(Number(badX.toPrecision(3)))}`; ctx.font='bold 14px Consolas,sans-serif'; const lxs=lx+ctx.measureText(label).width+7, dxl=bx-lxs, dyl=by-(ly-5), dll=Math.hypot(dxl,dyl)||1, er=9;
      ctx.strokeStyle='#dc2626'; ctx.lineWidth=1.4; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(lxs,ly-5); ctx.lineTo(bx-dxl/dll*er,by-dyl/dll*er); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle='#dc2626'; ctx.textAlign='left'; ctx.fillText(label,lx,ly);
    }
    // 显微镜：δ 很小时主图上的蓝带只有一两个像素宽，这里把去心邻域放大到整框来看
    function drawMicroscope(ctx,w,h,pad,p,delta,eps,badX,ok) {
      const iw=Math.min(440,Math.max(280,w*0.36)), ih=Math.round(iw*0.5), x0=w-pad.r-iw-12, y0=pad.t+12, hx=1.3*delta, xL=p.x0-hx, xR=p.x0+hx, NS=1600;
      const ys=new Float64Array(NS+1); let fLo=Infinity,fHi=-Infinity;
      for(let i=0;i<=NS;i++){ const x=xL+(2*hx*i)/NS, y=Math.abs(x-p.x0)<1e-12?NaN:p.f(x); ys[i]=y; if(Number.isFinite(y)){ if(y<fLo)fLo=y; if(y>fHi)fHi=y; } }
      let yLo=Math.min(p.A-1.35*eps,fLo), yHi=Math.max(p.A+1.35*eps,fHi);
      if(yHi-yLo>9*eps){ yLo=Math.max(yLo,p.A-4.5*eps); yHi=Math.min(yHi,p.A+4.5*eps); }
      { const sp=yHi-yLo; yLo-=0.12*sp; yHi+=0.12*sp; } // 上下留白，免得贴边的曲线和逃逸点被裁掉
      const px=x0+8, py=y0+26, pw=iw-16, ph=ih-34, ix=v=>px+((v-xL)/(xR-xL))*pw, iy=v=>py+(1-(v-yLo)/(yHi-yLo))*ph;
      ctx.save(); ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.rect(x0,y0,iw,ih); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.rect(px,py,pw,ph); ctx.clip();
      ctx.fillStyle='rgba(16,185,129,0.16)'; ctx.fillRect(px,iy(p.A+eps),pw,iy(p.A-eps)-iy(p.A+eps));
      ctx.strokeStyle='#94a3b8'; ctx.lineWidth=1; if(yLo<=0&&yHi>=0){ctx.beginPath();ctx.moveTo(px,iy(0));ctx.lineTo(px+pw,iy(0));ctx.stroke();} if(xL<=0&&xR>=0){ctx.beginPath();ctx.moveTo(ix(0),py);ctx.lineTo(ix(0),py+ph);ctx.stroke();}
      ctx.strokeStyle='#10b981'; ctx.lineWidth=1.4; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(px,iy(p.A+eps));ctx.lineTo(px+pw,iy(p.A+eps)); ctx.moveTo(px,iy(p.A-eps));ctx.lineTo(px+pw,iy(p.A-eps)); ctx.stroke();
      ctx.strokeStyle='#dc2626'; ctx.beginPath(); ctx.moveTo(ix(p.x0),py); ctx.lineTo(ix(p.x0),py+ph); ctx.stroke(); ctx.setLineDash([]);
      const jump=(yHi-yLo)*0.85; ctx.strokeStyle='#2563eb'; ctx.lineWidth=2; ctx.beginPath(); let pen=false;
      for(let i=0;i<NS;i++){ const a=ys[i], b=ys[i+1], xa=xL+(2*hx*i)/NS, xb=xL+(2*hx*(i+1))/NS;
        if((xa<p.x0&&xb>p.x0)&&p.hasHole){pen=false;continue;}
        if(!Number.isFinite(a)||!Number.isFinite(b)||a<yLo-jump||a>yHi+jump||b<yLo-jump||b>yHi+jump||Math.abs(b-a)>jump){pen=false;continue;}
        if(!pen){ ctx.moveTo(ix(xa),iy(a)); pen=true; } else ctx.lineTo(ix(xa),iy(a)); ctx.lineTo(ix(xb),iy(b)); }
      ctx.stroke();
      if(!ok){ const yv=p.f(badX); const inR=Number.isFinite(yv)&&yv>=yLo&&yv<=yHi, wy=inR?iy(yv):(yv>yHi?py+8:py+ph-8), wUp=!inR&&yv>yHi;
        ctx.beginPath();ctx.arc(ix(badX),wy,5.5,0,Math.PI*2);ctx.fillStyle='#dc2626';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();
        if(!inR){ ctx.beginPath();ctx.moveTo(ix(badX),wy+(wUp?-9:9));ctx.lineTo(ix(badX)-5,wy+(wUp?-1:1));ctx.lineTo(ix(badX)+5,wy+(wUp?-1:1));ctx.closePath();ctx.fillStyle='#dc2626';ctx.fill(); } }
      if(p.A>=yLo&&p.A<=yHi){ ctx.beginPath();ctx.arc(ix(p.x0),iy(p.A),5,0,Math.PI*2);ctx.strokeStyle='#0f172a';ctx.lineWidth=1.8;ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle='#0f172a'; ctx.font='bold 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(`显微镜：把去心邻域 0 < |x − x₀| < ${fmtDelta(delta)} 放大到整框`,x0+10,y0+17);
    }
    function drawLimit() {
      const c=document.getElementById('canvasLimit'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), p=getLim(), neg=limClaim==='neg';
      const eps=parseFloat(document.getElementById('epsSlider').value), delta=limDelta;
      document.getElementById('epsVal').textContent=eps.toFixed(2); document.getElementById('deltaVal').textContent=fmtDelta(delta);
      ctx.clearRect(0,0,w,h); const pad={l:52,r:28,t:28,b:44}, {toX,toY,plotW,plotH}=drawAxesGrid(ctx,w,h,pad,p.xMin,p.xMax,p.yMin,p.yMax,1,1);
      const badX=limFindBad(p,delta,eps), ok=Number.isNaN(badX);
      const yT=toY(p.A+eps), yB=toY(p.A-eps), xL=toX(p.x0-delta), bw=Math.max(2,toX(p.x0+delta)-xL);
      ctx.fillStyle='rgba(16,185,129,0.13)'; ctx.fillRect(pad.l,yT,plotW,yB-yT); ctx.fillStyle='rgba(37,99,235,0.10)'; ctx.fillRect(xL,pad.t,bw,plotH);
      ctx.lineWidth=2; ctx.strokeStyle=ok?'#059669':'#dc2626'; ctx.fillStyle=ok?'rgba(5,150,105,0.12)':'rgba(220,38,38,0.08)'; ctx.fillRect(xL,yT,bw,yB-yT); ctx.strokeRect(xL,yT,bw,yB-yT);
      const passes=p.wild?[[p.xMin,p.xMax,600],[p.x0-0.35,p.x0+0.35,7000]]:[[p.xMin,p.xMax,600]];
      for(const [pa,pb,steps] of passes){
        for(let i=0;i<steps;i++){
          const x1=pa+((pb-pa)*i)/steps, x2=pa+((pb-pa)*(i+1))/steps; if((x1<p.x0&&x2>p.x0)&&p.hasHole)continue;
          const y1=p.f(x1),y2=p.f(x2); if(!Number.isFinite(y1)||!Number.isFinite(y2)||Math.abs(y2-y1)>(p.yMax-p.yMin)*0.85)continue;
          const inD=Math.abs((x1+x2)/2-p.x0)<=delta, inE=Math.abs((y1+y2)/2-p.A)<eps;
          ctx.beginPath(); ctx.lineWidth=inD?3.5:2; ctx.strokeStyle=!inD?'#94a3b8':(inE?'#2563eb':'#dc2626'); ctx.moveTo(toX(x1),toY(y1)); ctx.lineTo(toX(x2),toY(y2)); ctx.stroke();
        }
      }
      const hollow=(xv,yv)=>{ctx.beginPath();ctx.arc(xv,yv,5.5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#2563eb';ctx.stroke();};
      const tx=toX(p.x0), ty=toY(p.A);
      if(!p.hasHole){ ctx.beginPath();ctx.arc(tx,ty,5.5,0,Math.PI*2);ctx.fillStyle='#2563eb';ctx.fill(); }
      else if(p.ends){ p.ends.forEach(yv=>{ if(yv>=p.yMin&&yv<=p.yMax) hollow(tx,toY(yv)); }); if(!p.ends.some(yv=>Math.abs(yv-p.A)<1e-6)) drawTarget(ctx,tx,ty); }
      else if(p.hollow) hollow(tx,ty); else drawTarget(ctx,tx,ty);
      if(p.pointY!==null&&Math.abs(p.pointY-p.A)>0.02){ctx.beginPath();ctx.arc(tx,toY(p.pointY),5.5,0,Math.PI*2);ctx.fillStyle='#f59e0b';ctx.fill();}
      if(neg&&!ok) drawWitness(ctx,p,toX,toY,pad,w,h,badX);
      if(delta<=0.3) drawMicroscope(ctx,w,h,pad,p,delta,eps,badX,ok);
      const st=document.getElementById('limStatus'), wit=document.getElementById('limWitBox');
      if(!neg){
        wit.style.display='none';
        st.className=ok?'status-box status-success':'status-box status-danger';
        st.innerHTML=ok?`✅ <strong>验证成功！</strong>去心邻域内的曲线（加粗部分，抽样检验）全部落入绿色带。`
          :(delta<=LIM_DMIN?`❌ <strong>δ 已缩到 ${fmtDelta(LIM_DMIN)}，仍有落在带外的点。</strong>如果对任意 δ > 0 都如此，说明 f(x) 不以 A 为极限——切到「否命题」看看。`:`❌ <strong>存在越界（红线）！</strong> 请缩小 δ。`);
      } else {
        const ds=[1,0.5,0.2,0.1,0.05,0.02,0.01,0.005,0.002], rows=ds.map(d=>({d,b:limFindBad(p,d,eps)}));
        let cur=0,best=Infinity; rows.forEach((r,i)=>{const g=Math.abs(Math.log(r.d/delta)); if(g<best){best=g;cur=i;}});
        wit.style.display='block';
        wit.innerHTML=`<div class="ctrl-label" style="margin-bottom:5px;"><span>逐个检验：每个 δ 的邻域里都找得到逃逸点吗</span></div><table class="wit-table"><tr><th>δ</th><th>逃逸点 x*</th><th>|f(x*) − A|</th></tr>`+rows.map((r,i)=>`<tr class="${i===cur?'cur':''}"><td>${fmtDelta(r.d)}</td><td class="${Number.isNaN(r.b)?'none':'bad'}">${Number.isNaN(r.b)?'没有':String(Number(r.b.toPrecision(3)))}</td><td class="${Number.isNaN(r.b)?'none':'bad'}">${Number.isNaN(r.b)?'—':fmtGap(Math.abs(p.f(r.b)-p.A))}</td></tr>`).join('')+`</table><p class="note-text" style="margin-top:5px;">每个 δ 两侧各抽样 1000 点做数值检验，用来帮助理解；严格证明见讲义。</p>`;
        const all=rows.every(r=>!Number.isNaN(r.b));
        if(!ok){ st.className='status-box status-danger';
          st.innerHTML=`🔴 <strong>δ = ${fmtDelta(delta)} 时找到逃逸点 x* = ${String(Number(badX.toPrecision(3)))}</strong>：|f(x*) − A| = ${fmtGap(Math.abs(p.f(badX)-p.A))} ≥ ε₀ = ${eps.toFixed(2)}。`+(all?`表里每个 δ 都找得到 → 对任意 δ > 0，邻域内都有落在带外的点 → <strong>f(x) 不以 A 为极限</strong>。`:`但并不是每个 δ 都找得到，还不足以否定。`); }
        else { st.className='status-box status-warn';
          st.innerHTML=`🟡 <strong>δ = ${fmtDelta(delta)} 的邻域内没有落在带外的点</strong>：「任意 δ」被打破，ε₀ = ${eps.toFixed(2)} 不能用来否定。若每个 ε₀ 都如此，则 f(x) → A。`; }
      }
    }
    function stopLimAnim(){ if(limAnimId){ cancelAnimationFrame(limAnimId); limAnimId=null; } document.getElementById('btnLimNegPlay').textContent='▶ 演示：δ → 0，逃逸点仍在'; }
    function applyLimClaim() {
      const neg=limClaim==='neg';
      document.querySelectorAll('#limClaimTabs .mode-tab').forEach(t=>t.classList.toggle('active',t.dataset.claim===limClaim));
      document.getElementById('limBtnPos').style.display=neg?'none':'block'; document.getElementById('limBtnNeg').style.display=neg?'block':'none';
      document.getElementById('epsLabel').textContent=neg?'反例精度 ε₀':'精度 ε'; document.getElementById('deltaLabel').textContent=neg?'对手给出的 δ':'邻域 δ';
      document.getElementById('limClaimNote').innerHTML=neg
        ? '角色互换：你先定一个 <strong>ε₀</strong>（绿），对手把 <strong>δ</strong>（蓝）压到任意小，你指出邻域内落在带外的 <strong>逃逸点</strong>（红圈）。<strong>每个 δ</strong> 都指得出，才能否定。'
        : '对手出 <strong>ε</strong>（蓝），你找 <strong>δ</strong>（绿）：让 0 &lt; |x − x₀| &lt; δ 内的曲线段（加粗）全部落入绿色横带。<strong>每个 ε</strong> 都做得到，才是 f(x) → A。';
      renderClaim('limClaimBox', neg?LIM_TEX_NEG:LIM_TEX_POS);
      if(neg&&limMode==='preset'&&!LIM_PRESETS[document.getElementById('limPreset').value].neg) document.getElementById('limPreset').value='osc';
      stopLimAnim(); drawLimit(); refreshFormula();
    }
    document.querySelectorAll('#limClaimTabs .mode-tab').forEach(tab=>tab.addEventListener('click',()=>{ if(limClaim===tab.dataset.claim)return; limClaim=tab.dataset.claim; applyLimClaim(); }));
    bindModeTabs('limModeTabs','limPresetBox','limCustomBox',m=>{limMode=m; if(m==='custom')applyCustomLimit(false); else drawLimit();});
    document.getElementById('limPreset').addEventListener('change',drawLimit); document.getElementById('btnLimApply').addEventListener('click',()=>applyCustomLimit(false));
    document.getElementById('btnLimProbe').addEventListener('click',()=>applyCustomLimit(true)); document.getElementById('epsSlider').addEventListener('input',drawLimit);
    document.getElementById('deltaSlider').addEventListener('input',e=>{if(limAnimId)stopLimAnim(); setLimDelta(sliderToDelta(parseFloat(e.target.value))); drawLimit();});
    document.getElementById('btnAutoDelta').addEventListener('click',()=>{ const p=getLim(),eps=parseFloat(document.getElementById('epsSlider').value); let found=0; for(let d=LIM_DMAX;d>=LIM_DMIN;d*=0.97){ if(Number.isNaN(limFindBad(p,d,eps))){found=d;break;} } setLimDelta(found||LIM_DMIN); drawLimit(); if(!found){ const st=document.getElementById('limStatus'); st.className='status-box status-warn'; st.innerHTML=`⚠️ <strong>δ 缩到 ${fmtDelta(LIM_DMIN)} 仍有越界点。</strong>这提示 f(x) 不以 A 为极限——切到「否命题」看个究竟。`; } });
    document.getElementById('btnChallenge').addEventListener('click',()=>{ document.getElementById('epsSlider').value=(0.12+Math.random()*0.35).toFixed(2); setLimDelta(1.25); drawLimit(); });
    document.getElementById('btnLimNegPlay').addEventListener('click',()=>{
      if(limAnimId){ stopLimAnim(); return; }
      setLimDelta(LIM_DMAX); drawLimit(); document.getElementById('btnLimNegPlay').textContent='⏸ 暂停';
      const step=()=>{ const d=limDelta*0.972; if(d<=LIM_DMIN){ setLimDelta(LIM_DMIN); drawLimit(); stopLimAnim(); return; } setLimDelta(d); drawLimit(); limAnimId=requestAnimationFrame(step); };
      limAnimId=requestAnimationFrame(step);
    });
    document.getElementById('btnLimNegRand').addEventListener('click',()=>{ stopLimAnim(); setLimDelta(Math.exp(Math.log(0.002)+Math.random()*(Math.log(1)-Math.log(0.002)))); drawLimit(); });
    applyLimClaim();


    // 3. 连续函数
    const CONT_PRESETS = { smooth:{x0:1.5,f:x=>0.4*x*x+0.6,isCont:true,hasJump:false,msg:'✅ <strong>连续</strong>：Δx→0 时 Δy→0。'}, corner:{x0:1.5,f:x=>Math.abs(x-1.5)+1.2,isCont:true,hasJump:false,msg:'✅ <strong>连续尖点</strong>：虽不可导，但 Δy→0 成立！'}, jump:{x0:1.5,f:x=>x<1.5?0.5*x+0.5:0.5*x+2,isCont:false,hasJump:true,msg:'❌ <strong>跳跃间断</strong>：Δx→0⁻ 时 Δy→-1.5 ≠ 0！'}, holeVal:{x0:1.5,f:x=>Math.abs(x-1.5)<1e-4?3.6:0.6*x+1,isCont:false,hasJump:false,msg:'❌ <strong>错位间断</strong>：极限 1.9 ≠ f(1.5)=3.6！'} };
    let contAnimId=null;
    function drawCont() {
      const c=document.getElementById('canvasCont'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), p=CONT_PRESETS[document.getElementById('contPreset').value], dx=parseFloat(document.getElementById('contDxSlider').value);
      document.getElementById('contDxVal').textContent=(dx>=0?'+':'')+dx.toFixed(2); ctx.clearRect(0,0,w,h);
      const {toX,toY}=drawAxesGrid(ctx,w,h,{l:50,r:24,t:28,b:40},-0.5,3.6,-0.2,4.4,0.5,1);
      if(p.hasJump){ strokeSafeCurve(ctx,p.f,-0.5,p.x0-0.002,-0.2,4.4,toX,toY,'#2563eb',3,200); strokeSafeCurve(ctx,p.f,p.x0+0.002,3.6,-0.2,4.4,toX,toY,'#2563eb',3,200); ctx.beginPath(); ctx.arc(toX(p.x0),toY(p.f(p.x0-0.001)),5,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle='#2563eb'; ctx.stroke(); }
      else if(document.getElementById('contPreset').value==='holeVal'){ strokeSafeCurve(ctx,x=>0.6*x+1,-0.5,3.6,-0.2,4.4,toX,toY,'#2563eb',3,300); ctx.beginPath(); ctx.arc(toX(p.x0),toY(1.9),5.5,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle='#2563eb'; ctx.stroke(); }
      else strokeSafeCurve(ctx,p.f,-0.5,3.6,-0.2,4.4,toX,toY,'#2563eb',3,350);
      const x0=p.x0, y0=p.f(x0), x1=x0+dx, y1=Math.abs(dx)<0.01?y0:p.f(x1), dy=y1-y0;
      if(Math.abs(dx)>=0.01){ ctx.strokeStyle='#d97706'; ctx.lineWidth=2.2; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(toX(x0),toY(y0)); ctx.lineTo(toX(x1),toY(y0)); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle='#dc2626'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(toX(x1),toY(y0)); ctx.lineTo(toX(x1),toY(y1)); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(toX(x0),toY(y0),6,0,Math.PI*2); ctx.fillStyle='#059669'; ctx.fill(); ctx.beginPath(); ctx.arc(toX(x1),toY(y1),6,0,Math.PI*2); ctx.fillStyle='#f59e0b'; ctx.fill();
      document.getElementById('contFx0').textContent=y0.toFixed(2); document.getElementById('contDy').textContent=(dy>=0?'+':'')+dy.toFixed(2);
      const st=document.getElementById('contStatus'); st.className=p.isCont?'status-box status-success':'status-box status-danger'; st.innerHTML=p.msg;
    }
    function playCont(s,t){ if(contAnimId)cancelAnimationFrame(contAnimId); const sl=document.getElementById('contDxSlider'); sl.value=s; (function step(){let v=parseFloat(sl.value);v+=(t-v)*0.06;if(Math.abs(v-t)<0.015){sl.value=t;drawCont();contAnimId=null;return;}sl.value=v;drawCont();contAnimId=requestAnimationFrame(step);})(); }
    document.getElementById('contPreset').addEventListener('change',drawCont); document.getElementById('contDxSlider').addEventListener('input',()=>{if(contAnimId){cancelAnimationFrame(contAnimId);contAnimId=null;}drawCont();});
    document.getElementById('btnContPlay').addEventListener('click',()=>playCont(1.2,0.02)); document.getElementById('btnContLeft').addEventListener('click',()=>playCont(-1.2,-0.02));
    // 4. 间断点判断
    const DISC_PRESETS = { removable:{x0:0,f:x=>Math.abs(x)<1e-7?NaN:Math.sin(x)/x,yMin:-0.5,yMax:1.5,lLim:'1.00',rLim:'1.00',f0:'无定义',cls:'status-warn',diag:'📌 <strong>第一类：可去间断点</strong>（左右极限存在且相等）'}, jump:{x0:0,f:x=>Math.abs(x)<1e-7?NaN:(x>0?1:-1),yMin:-1.6,yMax:1.6,lLim:'-1.00',rLim:'+1.00',f0:'无定义',cls:'status-warn',diag:'📌 <strong>第一类：跳跃间断点</strong>（左右极限存在但不等）'}, infinite:{x0:1,f:x=>Math.abs(x-1)<1e-7?NaN:1/(x-1),yMin:-5,yMax:5,lLim:'-∞',rLim:'+∞',f0:'无定义',cls:'status-danger',diag:'📌 <strong>第二类：无穷间断点</strong>（趋于无穷）'}, oscillate:{x0:0,f:x=>Math.abs(x)<1e-8?NaN:Math.sin(1/x),yMin:-1.4,yMax:1.4,lLim:'不存在',rLim:'不存在',f0:'无定义',cls:'status-danger',diag:'📌 <strong>第二类：震荡间断点</strong>（放大 50x 仍无限次穿行 [-1,1]）'} };
    const fmt3=v=>String(Number(v.toPrecision(3)));
    // 右上角的全景小图：始终按 1× 画出整条曲线，红框标出主图当前看到的范围。
    // |x|/x 这类函数放大多少倍图形都一样，没有这个红框就看不出滑块起了作用
    function drawOverview(ctx,w,h,pad,p,hs) {
      const iw=Math.min(380,Math.max(250,w*0.3)), ih=Math.round(iw*0.56), x0=w-pad.r-iw-12, y0=pad.t+12, F=3.2;
      const fx=v=>x0+10+((v-(p.x0-F))/(2*F))*(iw-20), fy=v=>y0+28+(1-(v-p.yMin)/(p.yMax-p.yMin))*(ih-40);
      const bx=Math.max(x0+4,Math.min(x0+iw-4,fx(p.x0-hs))), bw=Math.max(2,Math.min(x0+iw-4,fx(p.x0+hs))-bx), by=y0+24, bh=ih-28;
      ctx.save(); ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.rect(x0,y0,iw,ih); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.rect(x0+4,by,iw-8,bh); ctx.clip();
      ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1; if(p.yMin<=0&&p.yMax>=0){ctx.beginPath();ctx.moveTo(x0+4,fy(0));ctx.lineTo(x0+iw-4,fy(0));ctx.stroke();}
      ctx.fillStyle='rgba(220,38,38,0.13)'; ctx.fillRect(bx,by,bw,bh);
      strokeSafeCurve(ctx,p.f,p.x0-F,p.x0+F,p.yMin,p.yMax,fx,fy,'#2563eb',1.8,400);
      ctx.strokeStyle='#dc2626'; ctx.lineWidth=1.5; ctx.strokeRect(bx,by,bw,bh);
      ctx.restore();
      ctx.fillStyle='#0f172a'; ctx.font='bold 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('全景 1×（红框 = 当前视野）',x0+10,y0+18);
    }
    function drawDiscont() {
      const c=document.getElementById('canvasDiscont'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), key=document.getElementById('discontPreset').value, p=DISC_PRESETS[key], zoom=parseFloat(document.getElementById('discZoomSlider').value);
      document.getElementById('discZoomVal').textContent=zoom.toFixed(1)+'x';
      const hs=3.2/zoom, xMin=p.x0-hs, xMax=p.x0+hs, pad={l:52,r:24,t:28,b:40}; ctx.clearRect(0,0,w,h);
      // 无穷间断：放大后函数值冲出 ±5，让纵轴跟着拉大，画面才不会变空
      const yMin=key==='infinite'?-Math.max(5,4/hs):p.yMin, yMax=key==='infinite'?Math.max(5,4/hs):p.yMax;
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,hs/4,(yMax-yMin)/4);
      if(key==='jump'){ strokeSafeCurve(ctx,p.f,xMin,p.x0-1e-5,p.yMin,p.yMax,toX,toY,'#2563eb',3,200); strokeSafeCurve(ctx,p.f,p.x0+1e-5,xMax,p.yMin,p.yMax,toX,toY,'#2563eb',3,200); [[-1],[1]].forEach(([yv])=>{ctx.beginPath();ctx.arc(toX(p.x0),toY(yv),5.5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#2563eb';ctx.stroke();}); }
      else { strokeSafeCurve(ctx,p.f,xMin,xMax,yMin,yMax,toX,toY,'#2563eb',2.4,1300); if(key==='removable'){ctx.beginPath();ctx.arc(toX(0),toY(1),5.5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#2563eb';ctx.stroke();} }
      ctx.strokeStyle='#dc2626'; ctx.setLineDash([4,4]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(toX(p.x0),pad.t); ctx.lineTo(toX(p.x0),h-pad.b); ctx.stroke(); ctx.setLineDash([]);
      if(key==='jump'){ const ax=toX(p.x0), aT=toY(-1)+12, aB=toY(1)-12; ctx.strokeStyle='#dc2626'; ctx.fillStyle='#dc2626'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(ax,aT); ctx.lineTo(ax,aB); ctx.stroke();
        [[aT,1],[aB,-1]].forEach(([yy,sg])=>{ctx.beginPath();ctx.moveTo(ax,yy);ctx.lineTo(ax-6,yy+9*sg);ctx.lineTo(ax+6,yy+9*sg);ctx.closePath();ctx.fill();});
        labelBox(ctx,'跳跃 = 2',ax+10,toY(0.55),'#dc2626'); }
      drawOverview(ctx,w,h,pad,p,hs);
      document.getElementById('discLeft').textContent=p.lLim; document.getElementById('discRight').textContent=p.rLim; document.getElementById('discVal').textContent=p.f0;
      const box=document.getElementById('discDiagBox'); box.className='status-box '+p.cls; box.innerHTML=p.diag;
      // 放大之后看到了什么：随倍率给出结论
      const zb=document.getElementById('discZoomBox'); let txt='';
      if(key==='removable'){ const gap=Math.abs(p.f(hs/2)-1); txt=`放大 ${zoom.toFixed(1)}×：离 x₀ 只有 ${fmt3(hs/2)} 的地方，曲线离 y = 1 只差 ${gap>=0.001?gap.toFixed(3):gap.toExponential(1).replace('e-','×10<sup>−')+'</sup>'}。缺口随放大而消失 → 补上这一点就连续。`; }
      else if(key==='jump'){ txt=`放大 ${zoom.toFixed(1)}×：左右两支仍然是 y = −1 和 y = +1，跳跃高度恒为 2，不随放大而变小。`; }
      else if(key==='infinite'){ const v=1/hs; txt=`放大 ${zoom.toFixed(1)}×：视野边缘处 |f(x)| 已经 ≥ ${v.toFixed(1)}${yMax>5?`，纵轴已跟着拉大到 ±${yMax.toFixed(1)}`:''}。两支仍然直冲上下，离 x₀ 越近函数值越大 → 极限是无穷。`; }
      else { txt=`放大 ${zoom.toFixed(1)}×：视野宽度已经缩到 ${fmt3(2*hs)}，曲线仍然在 −1 和 1 之间来回振荡，看不出趋势。`; }
      zb.className='status-box '+(key==='removable'||key==='jump'?'status-warn':'status-danger'); zb.innerHTML=txt;
    }
    document.getElementById('discontPreset').addEventListener('change',()=>{document.getElementById('discZoomSlider').value=1;drawDiscont();}); document.getElementById('discZoomSlider').addEventListener('input',drawDiscont);


    // 5. 第一重要极限（颜色严格一一对应修复版）
    let lim1AnimId=null;
    function drawLim1() {
      const c=document.getElementById('canvasLim1'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), x=parseFloat(document.getElementById('lim1XSlider').value);
      document.getElementById('lim1XVal').textContent=x.toFixed(2)+' rad'; ctx.clearRect(0,0,w,h);
      const splitX=w*0.48, cx=48, cy=h-52, R=Math.min(splitX-80,(h-100)/2.05);
      const Ax=cx+R, Ay=cy, Bx=cx+R*Math.cos(x), By=cy-R*Math.sin(x), Tx=cx+R, Ty=cy-R*Math.tan(x);
      // 橙 外△ -> 下界 cos x；蓝 扇形 -> 目标 sin x / x；绿 内△ -> 上界 1
      ctx.fillStyle='rgba(217,119,6,0.18)'; ctx.strokeStyle='#d97706'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(Ax,Ay); ctx.lineTo(Tx,Ty); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle='rgba(37,99,235,0.20)'; ctx.strokeStyle='#2563eb'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,R,0,-x,true); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle='rgba(5,150,105,0.28)'; ctx.strokeStyle='#059669'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(Ax,Ay); ctx.lineTo(Bx,By); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle='#cbd5e1'; ctx.setLineDash([4,4]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,R,0,-Math.PI/2,true); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle='#059669'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(Bx,cy); ctx.lineTo(Bx,By); ctx.stroke();
      ctx.fillStyle='#0f172a'; ctx.font='bold 12px sans-serif'; ctx.fillText('O',cx-14,cy+14); ctx.fillText('A',Ax-6,Ay+18); ctx.fillText('B',Bx-12,By-8); ctx.fillText('T',Tx+6,Ty+4);
      ctx.fillStyle='#059669'; ctx.fillText('sin x',Bx-34,(cy+By)/2); ctx.fillStyle='#d97706'; ctx.fillText('tan x',Tx+6,(cy+Ty)/2);
      ctx.strokeStyle='#e2e8f0'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(splitX,20); ctx.lineTo(splitX,h-20); ctx.stroke();

      const {toX,toY}=drawAxesGrid(ctx,w,h,{l:splitX+42,r:24,t:42,b:44},-1.4,1.4,-0.1,1.25,0.5,0.25);
      ctx.strokeStyle='#059669'; ctx.setLineDash([5,4]); ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(toX(-1.4),toY(1)); ctx.lineTo(toX(1.4),toY(1)); ctx.stroke();
      strokeSafeCurve(ctx,Math.cos,-1.4,1.4,-0.1,1.25,toX,toY,'#d97706',2.5,200); ctx.setLineDash([]);
      strokeSafeCurve(ctx,t=>Math.abs(t)<1e-4?NaN:Math.sin(t)/t,-1.4,1.4,-0.1,1.25,toX,toY,'#2563eb',3.2,240);
      ctx.beginPath(); ctx.arc(toX(0),toY(1),5,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle='#2563eb'; ctx.stroke();
      const curR=Math.sin(x)/x, curC=Math.cos(x);
      ctx.strokeStyle='#64748b'; ctx.setLineDash([3,3]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(toX(x),toY(0)); ctx.lineTo(toX(x),toY(1.1)); ctx.stroke(); ctx.setLineDash([]);
      [[1,'#059669'],[curR,'#2563eb'],[curC,'#d97706']].forEach(([yv,col])=>{ctx.beginPath();ctx.arc(toX(x),toY(yv),5.5,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();});
      document.getElementById('mTriIn').textContent=(0.5*Math.sin(x)).toFixed(4); document.getElementById('mSector').textContent=(0.5*x).toFixed(4);
      document.getElementById('mTriOut').textContent=(0.5*Math.tan(x)).toFixed(4); document.getElementById('mRatio').textContent=curR.toFixed(5);
      document.getElementById('lim1IneqBox').innerHTML=`迫敛链：<span style="color:#d97706;font-weight:700;">${curC.toFixed(4)}</span> &lt; <span style="color:#2563eb;font-weight:700;">${curR.toFixed(4)}</span> &lt; <span style="color:#059669;font-weight:700;">1.0000</span>`;
    }
    document.getElementById('lim1XSlider').addEventListener('input',()=>{if(lim1AnimId){cancelAnimationFrame(lim1AnimId);lim1AnimId=null;}drawLim1();});
    document.getElementById('btnLim1Play').addEventListener('click',()=>{
      if(lim1AnimId){cancelAnimationFrame(lim1AnimId);lim1AnimId=null;document.getElementById('btnLim1Play').textContent='▶ 演示 x → 0⁺ 夹逼';return;}
      const sl=document.getElementById('lim1XSlider'); sl.value=1.1; document.getElementById('btnLim1Play').textContent='⏸ 暂停';
      (function step(){let v=parseFloat(sl.value)-0.008;if(v<=0.02){sl.value=0.02;drawLim1();lim1AnimId=null;document.getElementById('btnLim1Play').textContent='▶ 演示 x → 0⁺ 夹逼';return;}sl.value=v;drawLim1();lim1AnimId=requestAnimationFrame(step);})();
    });

    // 6. 第二重要极限
    let lim2N=15, lim2AnimId=null;
    function setLim2N(n){ lim2N=n; if(n<=100)document.getElementById('lim2NSlider').value=n; drawLim2(); }
    function drawLim2() {
      const c=document.getElementById('canvasLim2'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c); document.getElementById('lim2NVal').textContent=lim2N;
      const pad={l:54,r:28,t:32,b:40}, maxD=Math.max(20,Math.min(lim2N+5,105)); ctx.clearRect(0,0,w,h);
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,0,maxD,1.8,2.9,Math.max(5,Math.round(maxD/10)),0.2);
      const ye=toY(Math.E); ctx.strokeStyle='#059669'; ctx.setLineDash([6,4]); ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(pad.l,ye); ctx.lineTo(w-pad.r,ye); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#059669'; ctx.font='bold 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = e ≈ 2.7182818',pad.l+8,ye-7);
      const axisY=toY(1.8);
      if(lim2N<=100){ const bw=Math.max(3,((w-pad.l-pad.r)/maxD)*0.65); for(let k=1;k<=lim2N;k++){const py=toY(Math.pow(1+1/k,k)); ctx.fillStyle=k===lim2N?'#f59e0b':'rgba(37,99,235,0.68)'; ctx.fillRect(toX(k)-bw/2,py,bw,axisY-py);} }
      else { for(let i=1;i<=60;i++){const k=Math.round(1+((lim2N-1)*i)/60), py=toY(Math.pow(1+1/k,k)); ctx.fillStyle=i===60?'#f59e0b':'rgba(37,99,235,0.68)'; ctx.fillRect(toX((i/60)*100)-3,py,6,axisY-py);} }
      const curV=lim2N>1e4?Math.exp(lim2N*Math.log1p(1/lim2N)):Math.pow(1+1/lim2N,lim2N);
      document.getElementById('lim2CurVal').textContent=curV.toFixed(6); document.getElementById('lim2Err').textContent=(Math.E-curV).toFixed(6);
    }
    document.getElementById('lim2NSlider').addEventListener('input',e=>{if(lim2AnimId){cancelAnimationFrame(lim2AnimId);lim2AnimId=null;}lim2N=parseInt(e.target.value,10);drawLim2();});
    document.getElementById('btnLim2Play').addEventListener('click',()=>{
      if(lim2AnimId){cancelAnimationFrame(lim2AnimId);lim2AnimId=null;document.getElementById('btnLim2Play').textContent='▶ 动画爬升 n: 1→100';return;}
      lim2N=1; document.getElementById('btnLim2Play').textContent='⏸ 暂停'; let lt=0;
      (function step(t){if(t-lt>45){lt=t;lim2N++;document.getElementById('lim2NSlider').value=lim2N;drawLim2();if(lim2N>=100){lim2AnimId=null;document.getElementById('btnLim2Play').textContent='▶ 动画爬升 n: 1→100';return;}}lim2AnimId=requestAnimationFrame(step);})();
    });

    // 7. 零点存在定理
    const ZERO_PRESETS = { cubic:x=>x*x*x-x-1, trans:x=>Math.cos(x)-x, exp:x=>Math.exp(x)-3*x, discont1:x=>1/(2*x-1), enddisc:x=>Math.abs(x)<1e-9?1:(1-1/x) };
    const ZERO_META = { discont1:{a:0,b:1,msg:'f 在区间内部 x=0.5 处不连续（无穷间断）'}, enddisc:{a:0,b:0.8,msg:'f 在左端点 x=0 处不连续（f(0)=1 是硬指定的值，而 lim_{x→0⁺} f = −∞）'} };
    let zeroCounter = false;
    function applyZeroPreset() { const key = document.getElementById('zeroPreset').value; zeroFn = ZERO_PRESETS[key]; const m = ZERO_META[key]; zeroCounter = !!m; if (m) { document.getElementById('zeroASlider').value = m.a; document.getElementById('zeroBSlider').value = m.b; } resetZeroBracket(); }
    let zeroFn=ZERO_PRESETS.cubic, zeroCurA=0, zeroCurB=2.5, zeroIter=0, zeroTimer=null;
    function resetZeroBracket(){ if(zeroTimer){clearInterval(zeroTimer);zeroTimer=null;document.getElementById('btnZeroAuto').textContent='▶ 自动';} zeroCurA=parseFloat(document.getElementById('zeroASlider').value); zeroCurB=parseFloat(document.getElementById('zeroBSlider').value); zeroIter=0; drawZero(); }
    function stepBisection(){
      const a=Math.min(zeroCurA,zeroCurB), b=Math.max(zeroCurA,zeroCurB), fa=zeroFn(a), fb=zeroFn(b);
      if(!Number.isFinite(fa)||!Number.isFinite(fb)||fa*fb>0||(b-a)<1e-4) return false;
      const m=(a+b)/2, fm=zeroFn(m);
      if(Math.abs(fm)<1e-6){zeroCurA=m;zeroCurB=m;} else if(fa*fm<0){zeroCurA=a;zeroCurB=m;} else {zeroCurA=m;zeroCurB=b;}
      zeroIter++; drawZero(); return true;
    }
    function applyCustomZero(){ const e=document.getElementById('zeroErrMsg'); e.style.display='none'; try{zeroFn=compileMathExpr(document.getElementById('zeroExprInput').value);resetZeroBracket();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawZero() {
      const c=document.getElementById('canvasZero'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), iA=parseFloat(document.getElementById('zeroASlider').value), iB=parseFloat(document.getElementById('zeroBSlider').value);
      document.getElementById('zeroAVal').textContent=iA.toFixed(2); document.getElementById('zeroBVal').textContent=iB.toFixed(2); document.getElementById('zeroIterTag').textContent=zeroIter;
      const xMin=-2.8, xMax=3.2, [yMin,yMax]=computeSafeYRange(zeroFn,xMin,xMax,3).range, pad={l:52,r:24,t:28,b:40}; ctx.clearRect(0,0,w,h);
      const {toX,toY,axisY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,1,Math.max(1,Math.round((yMax-yMin)/5)));
      const cL=Math.min(zeroCurA,zeroCurB), cR=Math.max(zeroCurA,zeroCurB);
      ctx.fillStyle='rgba(16,185,129,0.16)'; ctx.fillRect(toX(cL),pad.t,Math.max(2,toX(cR)-toX(cL)),h-pad.t-pad.b);
      strokeSafeCurve(ctx,zeroFn,xMin,xMax,yMin,yMax,toX,toY,'#2563eb',3,380);
      const fa=zeroFn(cL), fb=zeroFn(cR);
      [[cL,fa,'#d97706','aₖ'],[cR,fb,'#059669','bₖ']].forEach(([xv,yv,col,lbl])=>{ if(!Number.isFinite(yv))return; ctx.strokeStyle=col; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(toX(xv),axisY); ctx.lineTo(toX(xv),toY(yv)); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(toX(xv),toY(yv),5.5,0,Math.PI*2); ctx.fillStyle=col; ctx.fill(); ctx.fillStyle=col; ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.fillText(lbl,toX(xv),axisY+(yv>=0?15:-8)); });
      const st=document.getElementById('zeroStatus');
      if(zeroCounter){ const zm=ZERO_META[document.getElementById('zeroPreset').value];
        st.className='status-box status-warn';
        st.innerHTML=`⚠️ <strong>定理条件不满足</strong>：${zm.msg}。虽然 f(a)·f(b) &lt; 0，区间内却<strong>没有零点</strong>——点"▶ 自动"看二分法：它会卡在间断点附近，而不是收敛到某个根。"闭区间上的连续"缺一不可。`;}
      else if(Number.isFinite(fa)&&Number.isFinite(fb)&&fa*fb<=0){st.className='status-box status-success';st.innerHTML=`✅ <strong>异号条件成立</strong>：区间 [${cL.toFixed(4)}, ${cR.toFixed(4)}]，估根 ξ ≈ <strong>${((cL+cR)/2).toFixed(4)}</strong>`;}
      else {st.className='status-box status-warn';st.innerHTML=`⚠️ <strong>两端点同号</strong>，请拖动 a 或 b。`;}
    }
    bindModeTabs('zeroModeTabs','zeroPresetBox','zeroCustomBox',m=>{if(m==='preset'){applyZeroPreset();}else applyCustomZero();});
    document.getElementById('zeroPreset').addEventListener('change',applyZeroPreset);
    document.getElementById('btnZeroApply').addEventListener('click',applyCustomZero); document.getElementById('zeroASlider').addEventListener('input',resetZeroBracket); document.getElementById('zeroBSlider').addEventListener('input',resetZeroBracket);
    document.getElementById('btnZeroReset').addEventListener('click',resetZeroBracket); document.getElementById('btnZeroStep').addEventListener('click',stepBisection);
    document.getElementById('btnZeroAuto').addEventListener('click',()=>{ const btn=document.getElementById('btnZeroAuto'); if(zeroTimer){clearInterval(zeroTimer);zeroTimer=null;btn.textContent='▶ 自动';return;} btn.textContent='⏸ 暂停'; zeroTimer=setInterval(()=>{if(!stepBisection()||zeroIter>=14){clearInterval(zeroTimer);zeroTimer=null;btn.textContent='▶ 自动';}},420); });

    // 8. 导数的概念
    const DERIV_PRESETS = { quad:{f:x=>0.35*x*x+0.5,defX0:1.2}, sin:{f:x=>Math.sin(1.5*x)+1.5,defX0:1}, abs:{f:x=>Math.abs(x-1.5)+0.8,defX0:1.5} };
    let derivFn=DERIV_PRESETS.quad.f, derivAnimId=null;
    function applyCustomDeriv(){ const e=document.getElementById('derivErrMsg'); e.style.display='none'; try{derivFn=compileMathExpr(document.getElementById('derivExprInput').value);drawDeriv();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawDeriv() {
      const c=document.getElementById('canvasDeriv'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), x0=parseFloat(document.getElementById('derivX0Slider').value), dx=parseFloat(document.getElementById('derivDxSlider').value);
      document.getElementById('derivX0Val').textContent=x0.toFixed(2); document.getElementById('derivDxVal').textContent=(dx>=0?'+':'')+dx.toFixed(2);
      const xMin=-2.2, xMax=3.8, [yMin,yMax]=computeSafeYRange(derivFn,xMin,xMax,2.5).range, pad={l:50,r:24,t:28,b:40}; ctx.clearRect(0,0,w,h);
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,1,1);
      strokeSafeCurve(ctx,derivFn,xMin,xMax,yMin,yMax,toX,toY,'#2563eb',3,380);
      const y0=derivFn(x0), dfL=(y0-derivFn(x0-1e-4))/1e-4, dfR=(derivFn(x0+1e-4)-y0)/1e-4, diffOk=Number.isFinite(dfL)&&Number.isFinite(dfR)&&Math.abs(dfL-dfR)<0.05;
      if(diffOk&&Number.isFinite(y0)){ const k=(dfL+dfR)/2; ctx.strokeStyle='#059669'; ctx.setLineDash([6,4]); ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(toX(xMin),toY(y0+k*(xMin-x0))); ctx.lineTo(toX(xMax),toY(y0+k*(xMax-x0))); ctx.stroke(); ctx.setLineDash([]); }
      const sDx=Math.abs(dx)<0.01?(dx>=0?0.01:-0.01):dx, x1=x0+sDx, y1=derivFn(x1), sec=(y1-y0)/sDx;
      if(Number.isFinite(y0)&&Number.isFinite(y1)){
        ctx.strokeStyle='#d97706'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(toX(xMin),toY(y0+sec*(xMin-x0))); ctx.lineTo(toX(xMax),toY(y0+sec*(xMax-x0))); ctx.stroke();
        ctx.strokeStyle='#94a3b8'; ctx.setLineDash([3,3]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(toX(x0),toY(y0)); ctx.lineTo(toX(x1),toY(y0)); ctx.lineTo(toX(x1),toY(y1)); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(toX(x1),toY(y1),5.5,0,Math.PI*2); ctx.fillStyle='#f59e0b'; ctx.fill();
      }
      if(Number.isFinite(y0)){ ctx.beginPath(); ctx.arc(toX(x0),toY(y0),6,0,Math.PI*2); ctx.fillStyle='#059669'; ctx.fill(); }
      document.getElementById('derivSecant').textContent=Number.isFinite(sec)?sec.toFixed(3):'-';
      document.getElementById('derivTrue').textContent=diffOk?((dfL+dfR)/2).toFixed(3):'不可导';
      const st=document.getElementById('derivStatus'); st.className=diffOk?'status-box status-success':'status-box status-danger';
      st.innerHTML=diffOk?`✅ <strong>此处可导</strong>：左右导数均为 ${((dfL+dfR)/2).toFixed(3)}`:`❌ <strong>尖点不可导！</strong> 左导数=${dfL.toFixed(2)} ≠ 右导数=${dfR.toFixed(2)}`;
    }
    bindModeTabs('derivModeTabs','derivPresetBox','derivCustomBox',m=>{if(m==='preset'){const p=DERIV_PRESETS[document.getElementById('derivPreset').value];derivFn=p.f;document.getElementById('derivX0Slider').value=p.defX0;drawDeriv();}else applyCustomDeriv();});
    document.getElementById('derivPreset').addEventListener('change',e=>{const p=DERIV_PRESETS[e.target.value];derivFn=p.f;document.getElementById('derivX0Slider').value=p.defX0;drawDeriv();});
    document.getElementById('btnDerivApply').addEventListener('click',applyCustomDeriv); document.getElementById('derivX0Slider').addEventListener('input',drawDeriv);
    document.getElementById('derivDxSlider').addEventListener('input',()=>{if(derivAnimId){cancelAnimationFrame(derivAnimId);derivAnimId=null;}drawDeriv();});
    function playDeriv(s,t){ if(derivAnimId)cancelAnimationFrame(derivAnimId); const sl=document.getElementById('derivDxSlider'); sl.value=s; (function step(){let v=parseFloat(sl.value);v+=(t-v)*0.05;if(Math.abs(v-t)<0.015){sl.value=t;drawDeriv();derivAnimId=null;return;}sl.value=v;drawDeriv();derivAnimId=requestAnimationFrame(step);})(); }
    document.getElementById('btnDerivPlayR').addEventListener('click',()=>playDeriv(1.5,0.02)); document.getElementById('btnDerivPlayL').addEventListener('click',()=>playDeriv(-1.5,-0.02));

    // 9. 洛必达法则
    const LHOP_PRESETS = { sinx:{f:x=>Math.sin(2*x),g:x=>x,lim:2}, expx:{f:x=>Math.exp(x)-1,g:x=>x,lim:1}, cosx2:{f:x=>1-Math.cos(x),g:x=>x*x,lim:0.5}, lnx:{f:x=>Math.log(1+x),g:x=>2*x,lim:0.5}, fail:{f:x=>Math.abs(x)<1e-9?NaN:x+x*x*Math.sin(1/x),g:x=>x,lim:null} };
    let lhopAnimId=null;
    function drawLhop() {
      const c=document.getElementById('canvasLhop'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), p=LHOP_PRESETS[document.getElementById('lhopPreset').value], dx=parseFloat(document.getElementById('lhopDxSlider').value);
      document.getElementById('lhopDxVal').textContent=(dx>=0?'+':'')+dx.toFixed(2); ctx.clearRect(0,0,w,h); const sp=w*0.48;
      const left=drawAxesGrid(ctx,sp,h,{l:44,r:22,t:36,b:40},-0.9,1.4,-1.2,2.2,0.5,0.5);
      const lhopSteps = p.lim===null ? 2400 : 220;
      strokeSafeCurve(ctx,p.f,-0.9,1.4,-1.2,2.2,left.toX,left.toY,'#2563eb',3,lhopSteps); strokeSafeCurve(ctx,p.g,-0.9,1.4,-1.2,2.2,left.toX,left.toY,'#059669',3,lhopSteps);
      const sDx=Math.abs(dx)<0.01?0.01:dx, fv=p.f(sDx), gv=p.g(sDx);
      ctx.strokeStyle='#64748b'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(left.toX(sDx),36); ctx.lineTo(left.toX(sDx),h-40); ctx.stroke(); ctx.setLineDash([]);
      if(Number.isFinite(fv)){ctx.beginPath();ctx.arc(left.toX(sDx),left.toY(fv),5,0,Math.PI*2);ctx.fillStyle='#2563eb';ctx.fill();}
      if(Number.isFinite(gv)){ctx.beginPath();ctx.arc(left.toX(sDx),left.toY(gv),5,0,Math.PI*2);ctx.fillStyle='#059669';ctx.fill();}
      ctx.font='bold 12px sans-serif'; ctx.fillStyle='#2563eb'; ctx.fillText('f(x)',62,52); ctx.fillStyle='#059669'; ctx.fillText('g(x)',102,52);
      ctx.strokeStyle='#e2e8f0'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(sp,20); ctx.lineTo(sp,h-20); ctx.stroke();

      const lhopLimTitle = document.getElementById('lhopLimTitle');
      if(p.lim===null){ // 反例：右屏改画导数比 f'/g' 的振荡曲线
        const right=drawAxesGrid(ctx,w,h,{l:sp+46,r:24,t:36,b:40},-0.9,1.4,-0.7,2.7,0.5,0.5);
        ctx.fillStyle='#0f172a'; ctx.font='bold 12.5px sans-serif'; ctx.textAlign='left'; ctx.fillText("导数比 f'(x)/g'(x)（g=x）在 x₀=0 附近：",sp+54,26);
        ctx.strokeStyle='#059669'; ctx.setLineDash([6,4]); ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(right.toX(-0.9),right.toY(1)); ctx.lineTo(right.toX(1.4),right.toY(1)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='#059669'; ctx.fillText('f/g → 1（原极限存在）',sp+54,right.toY(1)-6);
        strokeSafeCurve(ctx,t=>Math.abs(t)<1e-9?NaN:(1+2*t*Math.sin(1/t)-Math.cos(1/t)),-0.9,1.4,-0.7,2.7,right.toX,right.toY,'#dc2626',2.2,2400);
        document.getElementById('lhopRatio').textContent=(fv/gv).toFixed(4);
        document.getElementById('lhopLim').textContent='不存在';
        if(lhopLimTitle) lhopLimTitle.textContent="导数比 f′/g′（红曲线，振荡）";
      } else {
        const right=drawAxesGrid(ctx,w,h,{l:sp+46,r:24,t:36,b:40},-0.8,1.5,-1.0,2.2,0.5,0.5);
        ctx.beginPath(); ctx.strokeStyle='#334155'; ctx.lineWidth=2.5;
        for(let i=0;i<=200;i++){const t=-0.8+(2*i)/200, gx=p.g(t), fy=p.f(t); if(!Number.isFinite(gx)||!Number.isFinite(fy))continue; if(i===0)ctx.moveTo(right.toX(gx),right.toY(fy)); else ctx.lineTo(right.toX(gx),right.toY(fy));} ctx.stroke();
        ctx.strokeStyle='#dc2626'; ctx.setLineDash([5,4]); ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(right.toX(-0.6),right.toY(-0.6*p.lim)); ctx.lineTo(right.toX(1.3),right.toY(1.3*p.lim)); ctx.stroke(); ctx.setLineDash([]);
        if(Number.isFinite(gv)&&Number.isFinite(fv)){ ctx.strokeStyle='#f59e0b'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(right.toX(0),right.toY(0)); ctx.lineTo(right.toX(gv),right.toY(fv)); ctx.stroke(); ctx.beginPath(); ctx.arc(right.toX(gv),right.toY(fv),6,0,Math.PI*2); ctx.fillStyle='#f59e0b'; ctx.fill(); }
        ctx.beginPath(); ctx.arc(right.toX(0),right.toY(0),5,0,Math.PI*2); ctx.fillStyle='#dc2626'; ctx.fill();
        document.getElementById('lhopRatio').textContent=(fv/gv).toFixed(4); document.getElementById('lhopLim').textContent=p.lim.toFixed(4);
        if(lhopLimTitle) lhopLimTitle.textContent='导数比极限（红斜率）';
      }
      { const ln=document.getElementById('lhopNote'); if(ln) ln.innerHTML = p.lim===null
          ? '⚠️ <strong>洛必达失效反例</strong>：f/g → 1（存在），但 f′/g′ = 1 + 2x·sin(1/x) − cos(1/x) 在 0 附近振荡、无极限。法则是<strong>单向</strong>的：导数比极限存在 ⇒ 可用；原极限存在 ⇏ 导数比存在。切回其他预设看成立时的样子。'
          : '• 把 (g(x), f(x)) 看作参数曲线，f(x)/g(x) 就是原点连向动点的割线斜率，极限等于原点切线斜率 f\'/g\'。'; }
    }
    document.getElementById('lhopPreset').addEventListener('change',drawLhop); document.getElementById('lhopDxSlider').addEventListener('input',()=>{if(lhopAnimId){cancelAnimationFrame(lhopAnimId);lhopAnimId=null;}drawLhop();});
    document.getElementById('btnLhopPlay').addEventListener('click',()=>{ if(lhopAnimId){cancelAnimationFrame(lhopAnimId);lhopAnimId=null;document.getElementById('btnLhopPlay').textContent='▶ 动画 Δx → 0';return;} const sl=document.getElementById('lhopDxSlider'); sl.value=1; document.getElementById('btnLhopPlay').textContent='⏸ 暂停'; (function step(){let v=parseFloat(sl.value)*0.94;if(Math.abs(v)<0.02){sl.value=0.02;drawLhop();lhopAnimId=null;document.getElementById('btnLhopPlay').textContent='▶ 动画 Δx → 0';return;}sl.value=v;drawLhop();lhopAnimId=requestAnimationFrame(step);})(); });

    // 10. 罗尔中值定理
    const ROLLE_PRESETS = { quad:{f:x=>x*x-4*x+5,a:1,b:3}, sin:{f:x=>Math.sin(x)+1,a:0,b:Math.PI}, cubic:{f:x=>0.4*(x-1)*(x-3)*(x-4)+2,a:1,b:3} };
    let rolleState = { ...ROLLE_PRESETS.quad };
    function updateRolleBounds(){ const sl=document.getElementById('rolleXiSlider'); sl.min=(rolleState.a+0.03).toFixed(2); sl.max=(rolleState.b-0.03).toFixed(2); sl.value=((rolleState.a+rolleState.b)/2-0.35).toFixed(2); drawRolle(); }
    function applyCustomRolle(){ const e=document.getElementById('rolleErrMsg'); e.style.display='none'; try{ const fn=compileMathExpr(document.getElementById('rolleExprInput').value), a=parseFloat(document.getElementById('rolleAInput').value), b=parseFloat(document.getElementById('rolleBInput').value); if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a+0.2)throw new Error('需 b>a+0.2'); rolleState={f:fn,a,b}; updateRolleBounds(); }catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawRolle() {
      const c=document.getElementById('canvasRolle'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), {f,a,b}=rolleState, xi=parseFloat(document.getElementById('rolleXiSlider').value);
      document.getElementById('rolleXiVal').textContent=xi.toFixed(2);
      const xMin=a-0.5, xMax=b+0.5, [yMin,yMax]=computeSafeYRange(f,xMin,xMax,2.4).range, pad={l:50,r:24,t:28,b:40}; ctx.clearRect(0,0,w,h);
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,1,1), fa=f(a), fb=f(b);
      ctx.strokeStyle='#94a3b8'; ctx.setLineDash([5,4]); ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(toX(a),toY(fa)); ctx.lineTo(toX(b),toY(fb)); ctx.stroke(); ctx.setLineDash([]);
      strokeSafeCurve(ctx,f,xMin,xMax,yMin,yMax,toX,toY,'#2563eb',3,350);
      [[a,fa],[b,fb]].forEach(([xv,yv])=>{ctx.beginPath();ctx.arc(toX(xv),toY(yv),5.5,0,Math.PI*2);ctx.fillStyle='#64748b';ctx.fill();});
      const yX=f(xi), k=numDiff1(f,xi), flat=Math.abs(k)<0.045, sp=(b-a)*0.35;
      ctx.strokeStyle=flat?'#059669':'#f59e0b'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(toX(xi-sp),toY(yX-k*sp)); ctx.lineTo(toX(xi+sp),toY(yX+k*sp)); ctx.stroke();
      ctx.beginPath(); ctx.arc(toX(xi),toY(yX),6.5,0,Math.PI*2); ctx.fillStyle=flat?'#059669':'#f59e0b'; ctx.fill();
      document.getElementById('rolleEnds').textContent=`${fa.toFixed(2)} / ${fb.toFixed(2)}`; document.getElementById('rolleSlope').textContent=k.toFixed(3);
      const st=document.getElementById('rolleStatus');
      if(Math.abs(fa-fb)>0.08){st.className='status-box status-warn';st.innerHTML='⚠️ f(a) ≠ f(b)，不满足罗尔条件！';}
      else if(flat){st.className='status-box status-success';st.innerHTML=`🎯 <strong>找到水平切线点 ξ = ${xi.toFixed(2)}！</strong>`;}
      else{st.className='status-box status-info';st.innerHTML='👉 拖动 ξ 直到切线变水平（绿色）！';}
    }
    bindModeTabs('rolleModeTabs','rollePresetBox','rolleCustomBox',m=>{if(m==='preset'){rolleState={...ROLLE_PRESETS[document.getElementById('rollePreset').value]};updateRolleBounds();}else applyCustomRolle();});
    document.getElementById('rollePreset').addEventListener('change',e=>{rolleState={...ROLLE_PRESETS[e.target.value]};updateRolleBounds();});
    document.getElementById('btnRolleApply').addEventListener('click',applyCustomRolle); document.getElementById('rolleXiSlider').addEventListener('input',drawRolle);
    document.getElementById('btnRolleFind').addEventListener('click',()=>{ const {f,a,b}=rolleState; let bx=(a+b)/2,md=Infinity; for(let i=1;i<300;i++){const x=a+((b-a)*i)/300,d=Math.abs(numDiff1(f,x));if(d<md){md=d;bx=x;}} document.getElementById('rolleXiSlider').value=bx.toFixed(2); drawRolle(); });

    // 11. 拉格朗日中值定理
    const LAG_PRESETS = { quad:x=>0.3*x*x+0.5, cubic:x=>0.25*x*x*x-0.9*x+1.5, ln:x=>Math.log(x+2.5)+0.5 };
    let lagFn=LAG_PRESETS.quad;
    function applyCustomLag(){ const e=document.getElementById('lagErrMsg'); e.style.display='none'; try{lagFn=compileMathExpr(document.getElementById('lagExprInput').value);drawLag();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function syncLagXi(){ const a=parseFloat(document.getElementById('lagASlider').value), b=parseFloat(document.getElementById('lagBSlider').value), lo=Math.min(a,b)+0.05, hi=Math.max(a,b)-0.05, sl=document.getElementById('lagXiSlider'); sl.min=lo.toFixed(2); sl.max=Math.max(lo+0.02,hi).toFixed(2); if(parseFloat(sl.value)<lo||parseFloat(sl.value)>hi)sl.value=((lo+hi)/2).toFixed(2); drawLag(); }
    function drawLag() {
      const c=document.getElementById('canvasLag'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), a=parseFloat(document.getElementById('lagASlider').value), b=parseFloat(document.getElementById('lagBSlider').value), xi=parseFloat(document.getElementById('lagXiSlider').value);
      document.getElementById('lagAVal').textContent=a.toFixed(2); document.getElementById('lagBVal').textContent=b.toFixed(2); document.getElementById('lagXiVal').textContent=xi.toFixed(2);
      const xMin=-2.2, xMax=3.8, [yMin,yMax]=computeSafeYRange(lagFn,xMin,xMax,2.5).range, pad={l:50,r:24,t:28,b:40}; ctx.clearRect(0,0,w,h);
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,1,1); strokeSafeCurve(ctx,lagFn,xMin,xMax,yMin,yMax,toX,toY,'#2563eb',3,360);
      const fa=lagFn(a), fb=lagFn(b), kC=Math.abs(b-a)<0.05?0:(fb-fa)/(b-a), yX=lagFn(xi), kT=numDiff1(lagFn,xi), ok=Math.abs(kT-kC)<0.06;
      ctx.strokeStyle=ok?'#059669':'#f59e0b'; ctx.lineWidth=2.8; ctx.beginPath(); ctx.moveTo(toX(a),toY(fa)); ctx.lineTo(toX(b),toY(fb)); ctx.stroke();
      [[a,fa,'A'],[b,fb,'B']].forEach(([xv,yv,lbl])=>{ctx.beginPath();ctx.arc(toX(xv),toY(yv),5.5,0,Math.PI*2);ctx.fillStyle='#334155';ctx.fill();ctx.fillStyle='#334155';ctx.font='bold 12px sans-serif';ctx.fillText(lbl,toX(xv)+6,toY(yv)-6);});
      ctx.strokeStyle=ok?'#059669':'#2563eb'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(toX(xi-1.2),toY(yX-kT*1.2)); ctx.lineTo(toX(xi+1.2),toY(yX+kT*1.2)); ctx.stroke();
      ctx.beginPath(); ctx.arc(toX(xi),toY(yX),6.5,0,Math.PI*2); ctx.fillStyle=ok?'#059669':'#2563eb'; ctx.fill();
      document.getElementById('lagChord').textContent=kC.toFixed(3); document.getElementById('lagSlope').textContent=kT.toFixed(3);
      const st=document.getElementById('lagStatus'); st.className=ok?'status-box status-success':'status-box status-info';
      st.innerHTML=ok?`🎯 <strong>完美平行！</strong> 在 ξ = ${xi.toFixed(2)} 处切线平行于弦 AB！`:`👉 拖动 ξ 让蓝线与橙弦平行！`;
    }
    bindModeTabs('lagModeTabs','lagPresetBox','lagCustomBox',m=>{if(m==='preset'){lagFn=LAG_PRESETS[document.getElementById('lagPreset').value];drawLag();}else applyCustomLag();});
    document.getElementById('lagPreset').addEventListener('change',e=>{lagFn=LAG_PRESETS[e.target.value];drawLag();});
    document.getElementById('btnLagApply').addEventListener('click',applyCustomLag); document.getElementById('lagASlider').addEventListener('input',syncLagXi); document.getElementById('lagBSlider').addEventListener('input',syncLagXi); document.getElementById('lagXiSlider').addEventListener('input',drawLag);
    document.getElementById('btnLagFind').addEventListener('click',()=>{ const a=parseFloat(document.getElementById('lagASlider').value), b=parseFloat(document.getElementById('lagBSlider').value), lo=Math.min(a,b), hi=Math.max(a,b), kC=(lagFn(b)-lagFn(a))/(b-a); let bx=(lo+hi)/2,md=Infinity; for(let i=1;i<300;i++){const x=lo+((hi-lo)*i)/300,d=Math.abs(numDiff1(lagFn,x)-kC);if(d<md){md=d;bx=x;}} document.getElementById('lagXiSlider').value=bx.toFixed(2); drawLag(); });

    // 12. 函数的极值
    const EXT_PRESETS = { cubic:x=>0.4*x*x*x-1.5*x+1.5, saddle:x=>0.3*Math.pow(x-1,3)+1.5, quartic:x=>0.25*Math.pow(x,4)-1.2*x*x+2, wave:x=>Math.sin(2*x)+0.25*x+1.5 };
    let extFn=EXT_PRESETS.cubic;
    function applyCustomExt(){ const e=document.getElementById('extErrMsg'); e.style.display='none'; try{extFn=compileMathExpr(document.getElementById('extExprInput').value);drawExtrema();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawExtrema() {
      const cT=document.getElementById('canvasExtTop'), cB=document.getElementById('canvasExtBot'); if(!cT||cT.clientWidth===0) return;
      const top=setupCanvas(cT), bot=setupCanvas(cB), curX=parseFloat(document.getElementById('extXSlider').value); document.getElementById('extXVal').textContent=curX.toFixed(2);
      const xMin=-2.8, xMax=3.2, pad={l:50,r:24,t:28,b:28}, df=x=>numDiff1(extFn,x,1e-3);
      const [yMinT,yMaxT]=computeSafeYRange(extFn,xMin,xMax,2.5).range, [yMinB,yMaxB]=computeSafeYRange(df,xMin,xMax,2.5).range;
      const crits=[]; for(let i=1;i<300;i++){ const x1=xMin+((xMax-xMin)*i)/300, x2=xMin+((xMax-xMin)*(i+1))/300, d1=df(x1), d2=df(x2); if(d1*d2<=0&&Math.abs(d1)<2)crits.push({x:(x1+x2)/2,type:d1>0&&d2<0?'极大':(d1<0&&d2>0?'极小':'驻点')}); else if(Math.abs(d1)<0.03&&Math.abs(df(x1-0.15))>0.03&&Math.sign(df(x1-0.15))===Math.sign(df(x1+0.15))&&!crits.some(c=>Math.abs(c.x-x1)<0.3))crits.push({x:x1,type:'驻点(非极值)'}); }
      top.ctx.clearRect(0,0,top.w,top.h); const gT=drawAxesGrid(top.ctx,top.w,top.h,pad,xMin,xMax,yMinT,yMaxT,1,1);
      strokeSafeCurve(top.ctx,extFn,xMin,xMax,yMinT,yMaxT,gT.toX,gT.toY,'#2563eb',3,360);
      crits.forEach(cr=>{const px=gT.toX(cr.x),py=gT.toY(extFn(cr.x)),col=cr.type==='极大'?'#dc2626':(cr.type==='极小'?'#059669':'#d97706'); top.ctx.beginPath(); top.ctx.arc(px,py,6,0,Math.PI*2); top.ctx.fillStyle=col; top.ctx.fill(); top.ctx.fillStyle=col; top.ctx.font='bold 11px sans-serif'; top.ctx.textAlign='center'; top.ctx.fillText(cr.type,px,py-10);});
      top.ctx.strokeStyle='#64748b'; top.ctx.setLineDash([4,4]); top.ctx.beginPath(); top.ctx.moveTo(gT.toX(curX),pad.t); top.ctx.lineTo(gT.toX(curX),top.h); top.ctx.stroke(); top.ctx.setLineDash([]);
      bot.ctx.clearRect(0,0,bot.w,bot.h); const gB=drawAxesGrid(bot.ctx,bot.w,bot.h,pad,xMin,xMax,yMinB,yMaxB,1,1);
      for(let i=0;i<200;i++){const x1=xMin+((xMax-xMin)*i)/200,x2=xMin+((xMax-xMin)*(i+1))/200,dv=df((x1+x2)/2);if(!Number.isFinite(dv))continue;bot.ctx.fillStyle=dv>=0?'rgba(5,150,105,0.16)':'rgba(220,38,38,0.16)';const py=gB.toY(Math.max(yMinB,Math.min(yMaxB,dv)));bot.ctx.fillRect(gB.toX(x1),Math.min(gB.axisY,py),gB.toX(x2)-gB.toX(x1)+0.6,Math.abs(py-gB.axisY));}
      strokeSafeCurve(bot.ctx,df,xMin,xMax,yMinB,yMaxB,gB.toX,gB.toY,'#059669',2.5,300);
      bot.ctx.strokeStyle='#64748b'; bot.ctx.setLineDash([4,4]); bot.ctx.beginPath(); bot.ctx.moveTo(gB.toX(curX),0); bot.ctx.lineTo(gB.toX(curX),bot.h-pad.b); bot.ctx.stroke(); bot.ctx.setLineDash([]);
      const curD=df(curX); bot.ctx.beginPath(); bot.ctx.arc(gB.toX(curX),gB.toY(curD),5.5,0,Math.PI*2); bot.ctx.fillStyle=curD>=0?'#059669':'#dc2626'; bot.ctx.fill();
      document.getElementById('extFx').textContent=extFn(curX).toFixed(3); document.getElementById('extFpx').textContent=curD.toFixed(3);
      const box=document.getElementById('extDiagBox'); box.className=curD>0.05?'status-box status-success':(curD<-0.05?'status-box status-danger':'status-box status-warn');
      box.innerHTML=curD>0.05?`📈 f'(x)&gt;0：单调递增`:(curD<-0.05?`📉 f'(x)&lt;0：单调递减`:`⭐ 逼近驻点 f'(x)≈0！看两侧阴影是否变号。`);
    }
    bindModeTabs('extModeTabs','extPresetBox','extCustomBox',m=>{if(m==='preset'){extFn=EXT_PRESETS[document.getElementById('extPreset').value];drawExtrema();}else applyCustomExt();});
    document.getElementById('extPreset').addEventListener('change',e=>{extFn=EXT_PRESETS[e.target.value];drawExtrema();});
    document.getElementById('btnExtApply').addEventListener('click',applyCustomExt); document.getElementById('extXSlider').addEventListener('input',drawExtrema);

    // 13. 凹凸性
    const CONC_PRESETS = { cubic:x=>0.3*x*x*x-0.6*x+1.5, bell:x=>3/(1+x*x), sin:x=>Math.sin(1.5*x)+1.5 };
    let concFn=CONC_PRESETS.bell;
    function applyCustomConc(){ const e=document.getElementById('concErrMsg'); e.style.display='none'; try{concFn=compileMathExpr(document.getElementById('concExprInput').value);drawConc();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawConc() {
      const c=document.getElementById('canvasConc'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), x1=parseFloat(document.getElementById('concX1Slider').value), x2=parseFloat(document.getElementById('concX2Slider').value);
      document.getElementById('concX1Val').textContent=x1.toFixed(2); document.getElementById('concX2Val').textContent=x2.toFixed(2);
      const xMin=-2.8, xMax=3.0, [yMin,yMax]=computeSafeYRange(concFn,xMin,xMax,2.5).range, pad={l:50,r:24,t:28,b:40}; ctx.clearRect(0,0,w,h);
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,1,1);
      for(let i=0;i<380;i++){const a=xMin+((xMax-xMin)*i)/380,b=xMin+((xMax-xMin)*(i+1))/380,ya=concFn(a),yb=concFn(b);if(!Number.isFinite(ya)||!Number.isFinite(yb))continue;ctx.beginPath();ctx.lineWidth=3.2;ctx.strokeStyle=numDiff2(concFn,(a+b)/2)>=0?'#2563eb':'#d97706';ctx.moveTo(toX(a),toY(ya));ctx.lineTo(toX(b),toY(yb));ctx.stroke();}
      for(let i=2;i<200;i++){const xa=xMin+((xMax-xMin)*i)/200,xb=xMin+((xMax-xMin)*(i+1))/200;if(numDiff2(concFn,xa)*numDiff2(concFn,xb)<0){const xi=(xa+xb)/2,yi=concFn(xi);ctx.beginPath();ctx.arc(toX(xi),toY(yi),6,0,Math.PI*2);ctx.fillStyle='#dc2626';ctx.fill();ctx.fillStyle='#dc2626';ctx.font='bold 11px sans-serif';ctx.fillText('★拐点',toX(xi)+6,toY(yi)-6);}}
      const y1=concFn(x1), y2=concFn(x2), xm=(x1+x2)/2, cM=(y1+y2)/2, fM=concFn(xm);
      ctx.strokeStyle='#059669'; ctx.lineWidth=2.5; ctx.setLineDash([5,3]); ctx.beginPath(); ctx.moveTo(toX(x1),toY(y1)); ctx.lineTo(toX(x2),toY(y2)); ctx.stroke(); ctx.setLineDash([]);
      [[x1,y1],[x2,y2]].forEach(([xv,yv])=>{ctx.beginPath();ctx.arc(toX(xv),toY(yv),5,0,Math.PI*2);ctx.fillStyle='#059669';ctx.fill();});
      const st=document.getElementById('concStatus'), d2=numDiff2(concFn,xm);
      if(cM>fM+0.01){st.className='status-box status-info';st.innerHTML=`🔵 <strong>弦在曲线上方（U形 / 下凸）</strong> f'' ≈ ${d2.toFixed(2)} &gt; 0`;}
      else if(cM<fM-0.01){st.className='status-box status-warn';st.innerHTML=`🟠 <strong>弦在曲线下方（∩形 / 上凸）</strong> f'' ≈ ${d2.toFixed(2)} &lt; 0`;}
      else {st.className='status-box status-info';st.innerHTML='横跨拐点或近直线。';}
    }
    bindModeTabs('concModeTabs','concPresetBox','concCustomBox',m=>{if(m==='preset'){concFn=CONC_PRESETS[document.getElementById('concPreset').value];drawConc();}else applyCustomConc();});
    document.getElementById('concPreset').addEventListener('change',e=>{concFn=CONC_PRESETS[e.target.value];drawConc();});
    document.getElementById('btnConcApply').addEventListener('click',applyCustomConc); document.getElementById('concX1Slider').addEventListener('input',drawConc); document.getElementById('concX2Slider').addEventListener('input',drawConc);

    // 14. 曲率（1:1等比例密切圆）
    const CURV_PRESETS = { para:x=>0.5*x*x, sin:x=>Math.sin(1.5*x), cubic:x=>0.25*x*x*x-0.8*x };
    let curvFn=CURV_PRESETS.para, curvAnimId=null;
    function applyCustomCurv(){ const e=document.getElementById('curvErrMsg'); e.style.display='none'; try{curvFn=compileMathExpr(document.getElementById('curvExprInput').value);drawCurv();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawCurv() {
      const c=document.getElementById('canvasCurv'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), x=parseFloat(document.getElementById('curvXSlider').value); document.getElementById('curvXVal').textContent=x.toFixed(2);
      const pad={l:48,r:24,t:28,b:36}, pW=w-pad.l-pad.r, pH=h-pad.t-pad.b, sc=Math.min(pW/7,pH/5.2);
      const xMin=-pW/(2*sc), xMax=pW/(2*sc), yMin=1-pH/(2*sc), yMax=1+pH/(2*sc); ctx.clearRect(0,0,w,h);
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,1,1);
      strokeSafeCurve(ctx,curvFn,xMin,xMax,yMin,yMax,toX,toY,'#2563eb',3,400);
      const y=curvFn(x), yp=numDiff1(curvFn,x,1e-3), ypp=numDiff2(curvFn,x,2e-3), kap=Math.abs(ypp)/Math.pow(1+yp*yp,1.5), R=kap>1e-4?1/kap:Infinity;
      if(Number.isFinite(R)&&R<40){
        const xc=x-(yp*(1+yp*yp))/ypp, yc=y+(1+yp*yp)/ypp;
        ctx.fillStyle='rgba(220,38,38,0.08)'; ctx.strokeStyle='#dc2626'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.arc(toX(xc),toY(yc),R*sc,0,Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle='#dc2626'; ctx.setLineDash([4,3]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(toX(x),toY(y)); ctx.lineTo(toX(xc),toY(yc)); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(toX(xc),toY(yc),4.5,0,Math.PI*2); ctx.fillStyle='#dc2626'; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(toX(x),toY(y),6,0,Math.PI*2); ctx.fillStyle='#f59e0b'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
      document.getElementById('curvK').textContent=kap.toFixed(4); document.getElementById('curvR').textContent=Number.isFinite(R)&&R<999?R.toFixed(3):'∞';
    }
    bindModeTabs('curvModeTabs','curvPresetBox','curvCustomBox',m=>{if(m==='preset'){curvFn=CURV_PRESETS[document.getElementById('curvPreset').value];drawCurv();}else applyCustomCurv();});
    document.getElementById('curvPreset').addEventListener('change',e=>{curvFn=CURV_PRESETS[e.target.value];drawCurv();});
    document.getElementById('btnCurvApply').addEventListener('click',applyCustomCurv);
    document.getElementById('curvXSlider').addEventListener('input',()=>{if(curvAnimId){cancelAnimationFrame(curvAnimId);curvAnimId=null;}drawCurv();});
    document.getElementById('btnCurvPlay').addEventListener('click',()=>{
      if(curvAnimId){cancelAnimationFrame(curvAnimId);curvAnimId=null;document.getElementById('btnCurvPlay').textContent='▶ 沿曲线滚动密切圆';return;}
      const sl=document.getElementById('curvXSlider'); if(parseFloat(sl.value)>2.6)sl.value=-2.6; document.getElementById('btnCurvPlay').textContent='⏸ 暂停';
      (function step(){let v=parseFloat(sl.value)+0.02;if(v>2.6){sl.value=2.6;drawCurv();curvAnimId=null;document.getElementById('btnCurvPlay').textContent='▶ 沿曲线滚动密切圆';return;}sl.value=v;drawCurv();curvAnimId=requestAnimationFrame(step);})();
    });


    // ===== 21. 一致连续（滑动玻璃盒 + δ 通行证） =====
    const UC_PRESETS = {
      smooth:{f:x=>Math.sin(x)+1.5,xMin:0,xMax:4,yMin:-0.4,yMax:3.2,x0:2,x0min:0.08,x0max:3.92,domMin:0,domMax:4,win:false,note:'闭区间 [0,4] 上的连续函数——Cantor 定理保证：ε 给定后，必能找到一张全区间通用的"δ 通行证"。'},
      steep:{f:x=>1/x,xMin:0,xMax:1,yMin:0,yMax:10,x0:0.5,x0min:0.06,x0max:0.94,domMin:0.02,domMax:0.98,win:false,note:'定义域 (0,1)：每一点都连续，但靠近 0 处曲线无限变陡——通行证不存在（连续 ⇏ 一致连续）。'},
      osc:{f:x=>Math.abs(x)<1e-9?NaN:Math.sin(1/x),xMin:0,xMax:1,yMin:-1.5,yMax:1.5,x0:0.4,x0min:0.06,x0max:0.94,domMin:0.015,domMax:0.99,win:false,note:'f 有界、每点连续，却仍不一致连续：sin(1/x) 在 0 附近无限加密震荡，玻璃盒总会被"抖"破。'},
      steep2:{f:x=>x*x,xMin:0,xMax:5,yMin:-1,yMax:27,x0:3.5,x0min:0.1,x0max:4.9,domMin:0,domMax:5,win:true,note:'连续、有界，但斜率无界：把观察窗口往右拖，通行证 δ* ∝ 1/b 缩小——整个 [0,+∞) 上不存在统一 δ。'}
    };
    let ucPreset='smooth', ucCert=null;
    const getUC=()=>UC_PRESETS[ucPreset];
    function ucEff(){ const p={...getUC()}; if(p.win){ const b=parseFloat(document.getElementById('ucBSlider').value); p.xMax=b; p.domMax=b; } return p; }
    function ucDeltaStarAt(p,x,eps){ // 该点最大可用 δ（二分搜索）
      const f0=p.f(x); if(!Number.isFinite(f0)) return 0;
      const cap=(p.domMax-p.domMin)*0.45; // 边界处只受单侧限制：出界点本来就会被 ok() 跳过
      if(cap<1e-9) return 0;
      const ok=d=>{ for(let k=14;k>=1;k--){ for(const s of [1,-1]){ const y=x+s*d*k/14; if(y<p.domMin||y>p.domMax)continue; const fy=p.f(y); if(!Number.isFinite(fy)||Math.abs(fy-f0)>=eps)return false; } } return true; };
      if(!ok(Math.min(1e-4,cap))) return 0;
      let lo=Math.min(1e-4,cap), hi=cap; for(let it=0;it<22;it++){ const m=(lo+hi)/2; if(ok(m))lo=m; else hi=m; }
      return lo;
    }
    function ucComputeCert(){ const p=ucEff(), eps=parseFloat(document.getElementById('ucEpsSlider').value);
      const N=150, arr=new Float64Array(N); let dmin=Infinity;
      for(let i=0;i<N;i++){ const x=p.domMin+(p.domMax-p.domMin)*(i+0.5)/N; const dd=ucDeltaStarAt(p,x,eps); arr[i]=dd; if(dd<dmin)dmin=dd; }
      ucCert={arr,N,dmin,xa:p.domMin,xb:p.domMax,eps};
    }
    function drawUnifcont(){
      const c=document.getElementById('canvasUnifcont'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), p=ucEff(), eps=parseFloat(document.getElementById('ucEpsSlider').value),
            x0=parseFloat(document.getElementById('ucX0Slider').value), d=parseFloat(document.getElementById('ucDeltaSlider').value);
      document.getElementById('ucEpsVal').textContent=eps.toFixed(2); document.getElementById('ucX0Val').textContent=x0.toFixed(2); document.getElementById('ucDeltaVal').textContent=fmtDelta(d);
      if(!ucCert||ucCert.eps!==eps||Math.abs(ucCert.xa-p.domMin)>1e-9||Math.abs(ucCert.xb-p.domMax)>1e-9) ucComputeCert();
      ctx.clearRect(0,0,w,h);
      const stripH=86, pad={l:52,r:24,t:28,b:34}, hMain=h-stripH;
      const {toX,toY}=drawAxesGrid(ctx,w,hMain,pad,p.xMin,p.xMax,p.yMin,p.yMax,(p.xMax-p.xMin)/8,(p.yMax-p.yMin)/6);
      const f0=p.f(x0);
      // ε 水平带 + δ 竖带
      const yT=toY(f0+eps), yB=toY(f0-eps);
      ctx.fillStyle='rgba(16,185,129,0.10)'; ctx.fillRect(pad.l,yT,w-pad.l-pad.r,yB-yT);
      const xL=toX(Math.max(p.domMin,x0-d)), xR=toX(Math.min(p.domMax,x0+d));
      ctx.fillStyle='rgba(37,99,235,0.10)'; ctx.fillRect(xL,pad.t,xR-xL,hMain-pad.t-pad.b);
      // 穿框检验：从盒边缘向中心找第一个"从上下边框捅出"的点
      let badX=NaN;
      for(let k=14;k>=1&&Number.isNaN(badX);k--){ // badX 仍是 NaN（未找到）才继续向中心找
        for(const s of [1,-1]){ const y=x0+s*d*k/14; if(y<p.domMin||y>p.domMax)continue; const fy=p.f(y); if(!Number.isFinite(fy)||Math.abs(fy-f0)>=eps){ badX=y; break; } }
      }
      const boxOk=Number.isNaN(badX);
      const bxT=Math.max(yT,pad.t), bxB=Math.min(yB,hMain-pad.b);
      ctx.fillStyle=boxOk?'rgba(5,150,105,0.16)':'rgba(220,38,38,0.14)'; ctx.strokeStyle=boxOk?'#059669':'#dc2626'; ctx.lineWidth=2;
      ctx.fillRect(xL,bxT,xR-xL,bxB-bxT); ctx.strokeRect(xL,bxT,xR-xL,bxB-bxT);
      strokeSafeCurve(ctx,p.f,p.xMin,p.xMax,p.yMin,p.yMax,toX,toY,'#2563eb',3,500);
      ctx.beginPath(); ctx.arc(toX(x0),toY(f0),6,0,Math.PI*2); ctx.fillStyle='#f59e0b'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke();
      if(!boxOk&&Number.isFinite(p.f(badX))){ const yy=p.f(badX); const py=(yy>=p.yMin&&yy<=p.yMax)?toY(yy):(yy>p.yMax?pad.t+8:hMain-pad.b-8);
        ctx.beginPath(); ctx.arc(toX(badX),py,7,0,Math.PI*2); ctx.fillStyle='#dc2626'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke(); }
      // δ* 纸带（每个点的最大可用 δ）
      const sy1=h-12, sy0=h-stripH+24, sh=sy1-sy0, dScale=(p.domMax-p.domMin)/3.5;
      ctx.fillStyle='#fff'; ctx.fillRect(pad.l,sy0-20,w-pad.l-pad.r,sh+22);
      ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1.2; ctx.strokeRect(pad.l,sy0-20,w-pad.l-pad.r,sh+22);
      ctx.fillStyle='#0f172a'; ctx.font='bold 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('每个点 x 允许的最大 δ*(x)（下方纸带）',pad.l+8,sy0-6);
      ctx.beginPath(); ctx.moveTo(pad.l,sy1);
      for(let i=0;i<ucCert.N;i++){ const x=ucCert.xa+(ucCert.xb-ucCert.xa)*(i+0.5)/ucCert.N; ctx.lineTo(toX(x),sy1-Math.min(ucCert.arr[i],dScale)/dScale*sh); }
      ctx.lineTo(toX(p.domMax),sy1); ctx.closePath();
      ctx.fillStyle='rgba(37,99,235,0.25)'; ctx.fill(); ctx.strokeStyle='#2563eb'; ctx.lineWidth=1.6; ctx.stroke();
      const certOk=ucCert.dmin>0.004;
      if(certOk){ const yy=sy1-ucCert.dmin/dScale*sh; ctx.strokeStyle='#dc2626'; ctx.setLineDash([6,4]); ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(pad.l,yy); ctx.lineTo(w-pad.r,yy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='#dc2626'; ctx.fillText(`通行证 δ* = ${ucCert.dmin.toFixed(3)}（全区间通用）`,pad.l+8,yy-5); }
      else { ctx.fillStyle='#dc2626'; ctx.font='bold 13px sans-serif'; ctx.fillText('inf δ* → 0：不存在全区间通行证 → 不一致连续',pad.l+8,sy1-sh*0.45); }
      // 指标与结论
      const ds0=ucDeltaStarAt(p,x0,eps);
      document.getElementById('ucDeltaStar').textContent=ds0>0.0005?fmtDelta(ds0):'≈0';
      document.getElementById('ucCertVal').textContent=certOk?ucCert.dmin.toFixed(3):'不存在';
      const st=document.getElementById('ucStatus');
      const certTxt=certOk?`🎫 通行证 δ* = ${ucCert.dmin.toFixed(3)}：区间上任意两点距离小于它，函数值之差必小于 ε —— <strong>一致连续</strong>。`:`❌ 通行证不存在（inf δ* = 0）→ <strong>不一致连续</strong>——尽管每一点都连续！差别只在"全区间统一的 δ"是否存在。`;
      st.className=boxOk?'status-box status-success':'status-box status-danger';
      st.innerHTML=(boxOk?`✅ <strong>盒子完好</strong>：曲线没有从宽 2δ、高 2ε 的盒子上下边框穿出。`:`❌ <strong>曲线从盒子的上下边框捅出</strong>（红点）——这个 δ 在 x₀ 处太大，点"自动收缩"试试。`)+`<br>`+certTxt;
      document.getElementById('ucNote').textContent=p.note+(p.win?' 拖动"观察区间右端 b"，看通行证随窗口变大而缩小。':'');
    }
    function applyUcPreset(){ const p=getUC(); const sl=document.getElementById('ucX0Slider'); sl.min=p.x0min; sl.max=p.x0max; sl.value=p.x0; sl.step=0.01;
      document.getElementById('ucWinWrap').style.display=p.win?'block':'none'; ucCert=null; drawUnifcont(); }
    document.getElementById('ucPreset').addEventListener('change',()=>{ ucPreset=document.getElementById('ucPreset').value; applyUcPreset(); });
    document.getElementById('ucEpsSlider').addEventListener('input',drawUnifcont);
    document.getElementById('ucX0Slider').addEventListener('input',drawUnifcont);
    document.getElementById('ucDeltaSlider').addEventListener('input',drawUnifcont);
    document.getElementById('ucBSlider').addEventListener('input',()=>{ document.getElementById('ucBVal').textContent=parseFloat(document.getElementById('ucBSlider').value).toFixed(1); ucCert=null; drawUnifcont(); });
    document.getElementById('btnUcMaxDelta').addEventListener('click',()=>{ const p=ucEff(), eps=parseFloat(document.getElementById('ucEpsSlider').value), x0=parseFloat(document.getElementById('ucX0Slider').value);
      document.getElementById('ucDeltaSlider').value=Math.max(0.002,ucDeltaStarAt(p,x0,eps)).toFixed(3); drawUnifcont(); });
    applyUcPreset();


    // ===== 22. Taylor 公式与余项 =====
    const tayFact=n=>{ let r=1; for(let i=2;i<=n;i++) r*=i; return r; };
    const TAYLOR_PRESETS={
      exp:{f:x=>Math.exp(x),coef:(k,x0)=>Math.exp(x0)/tayFact(k),xMin:-4,xMax:3,yMin:-2,yMax:14,x0def:0,x0min:-2,x0max:1.8,xe:1.2,xemin:-4,xemax:3,radius:null,
        status:(x0,xe)=>`收敛半径 ∞：无论 x 多远，n 足够大后 Pₙ 总能追上 eˣ。拖动展开点 x₀ 看多项式"绕着它"重排。`},
      sin:{f:x=>Math.sin(x),coef:(k,x0)=>Math.sin(x0+k*Math.PI/2)/tayFact(k),xMin:-7,xMax:7,yMin:-2.4,yMax:2.4,x0def:0,x0min:-2.5,x0max:2.5,xe:2.5,xemin:-7,xemax:7,radius:null,
        status:(x0,xe)=>`sin 的偶数阶泰勒系数为 0：n 每加 2，多项式才多"长出"一段波——观察 n=1,3,5,7 的跳跃。`},
      ln:{f:x=>Math.log(1+x),coef:(k,x0)=>k===0?Math.log(1+x0):((k%2===1?1:-1)/(k*Math.pow(1+x0,k))),xMin:-1.8,xMax:3,yMin:-3,yMax:2,x0def:0,x0min:-0.85,x0max:2.4,xe:1.5,xemin:-1.7,xemax:3,radius:1,
        status:(x0,xe)=>Math.abs(xe-x0)>1?`x=${xe.toFixed(2)} 落在收敛域 (x₀−1, x₀+1) 之外：n 越大 Pₙ 反而炸得越高——收敛半径被奇点 x=−1 钉死为 1（奇点到 x₀ 的距离）。`:`|x−x₀| < 1 内 Pₙ 随 n 收敛到 ln(1+x)；两条红虚线是收敛边界，外面永远到不了。`},
      rat:{f:x=>1/(1+x*x),coef:k=>k%2===0?Math.pow(-1,k/2):0,xMin:-3,xMax:3,yMin:-1.6,yMax:2.4,x0def:0,x0min:0,x0max:0,xe:1.8,xemin:-3,xemax:3,radius:1,
        status:(x0,xe)=>Math.abs(xe-x0)>1?`x=${xe.toFixed(2)} 在收敛域外：n 越大越发散。实数轴上 f 处处无限光滑，"病灶"藏在复平面——奇点 x=±i 到 x₀ 的距离是 1，半径只能是 1（复分析伏笔）。`:`|x|<1 内 Pₙ 逼近 1/(1+x²)；两条红虚线就是收敛边界。`},
      flat:{f:x=>Math.abs(x)<1e-6?0:Math.exp(-1/(x*x)),coef:()=>0,xMin:-2.2,xMax:2.2,yMin:-0.35,yMax:1.3,x0def:0,x0min:0,x0max:0,xe:0.8,xemin:-2.2,xemax:2.2,radius:0,
        status:(x0,xe)=>`f 在 x₀=0 的各阶导数全为 0 → 泰勒级数恒为 0（橙色线与 x 轴重合），但 f 本身处处 >0：存在光滑而非解析的函数——余项不随 n 消失。`}
    };
    let tayPreset='exp', tayAnimId=null;
    function tayPoly(p,coefs,x0,x){ let s=0, pk=1, dx=x-x0; for(let k=0;k<coefs.length;k++){ s+=coefs[k]*pk; pk*=dx; } return s; }
    function drawTaylor(){
      const c=document.getElementById('canvasTaylor'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), p=TAYLOR_PRESETS[tayPreset];
      const n=parseInt(document.getElementById('tayNSlider').value,10), x0=parseFloat(document.getElementById('tayX0Slider').value), xe=parseFloat(document.getElementById('tayXeSlider').value), showErr=document.getElementById('chkTaylorErr').checked;
      document.getElementById('tayNVal').textContent=n; document.getElementById('tayX0Val').textContent=x0.toFixed(2); document.getElementById('tayXeVal').textContent=xe.toFixed(2);
      ctx.clearRect(0,0,w,h); const pad={l:52,r:24,t:28,b:40};
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,p.xMin,p.xMax,p.yMin,p.yMax,(p.xMax-p.xMin)/8,(p.yMax-p.yMin)/5);
      const coefs=[]; for(let k=0;k<=n;k++) coefs.push(p.coef(k,x0));
      if(p.radius&&p.radius>0){ [x0-p.radius,x0+p.radius].forEach(bv=>{ if(bv>p.xMin&&bv<p.xMax){ ctx.strokeStyle='#dc2626'; ctx.setLineDash([6,4]); ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(toX(bv),pad.t); ctx.lineTo(toX(bv),h-pad.b); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='#dc2626'; ctx.font='bold 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(`收敛边界 x = ${bv.toFixed(2)}`,toX(bv)+4,pad.t+14); } }); }
      strokeSafeCurve(ctx,p.f,p.xMin,p.xMax,p.yMin,p.yMax,toX,toY,'#1e40af',3,700);
      strokeSafeCurve(ctx,x=>tayPoly(p,coefs,x0,x),p.xMin,p.xMax,p.yMin,p.yMax,toX,toY,'#f59e0b',2.8,900);
      if(showErr) strokeSafeCurve(ctx,x=>p.f(x)-tayPoly(p,coefs,x0,x),p.xMin,p.xMax,p.yMin,p.yMax,toX,toY,'#059669',1.8,700);
      ctx.strokeStyle='#64748b'; ctx.setLineDash([3,3]); ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(toX(xe),pad.t); ctx.lineTo(toX(xe),h-pad.b); ctx.stroke(); ctx.setLineDash([]);
      const fy=p.f(xe), pv=tayPoly(p,coefs,x0,xe), rem=Math.abs(fy-pv), inV=pv>=p.yMin&&pv<=p.yMax;
      ctx.beginPath(); ctx.arc(toX(xe),toY(fy),5.5,0,Math.PI*2); ctx.fillStyle='#1e40af'; ctx.fill();
      ctx.beginPath(); ctx.arc(toX(xe),inV?toY(pv):(pv>p.yMax?pad.t+8:h-pad.b-8),5.5,0,Math.PI*2); ctx.fillStyle='#f59e0b'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke();
      const fmt=v=>Math.abs(v)>=1e5?v.toExponential(2):String(Number(v.toPrecision(5)));
      document.getElementById('tayF').textContent=fmt(fy); document.getElementById('tayP').textContent=inV?fmt(pv):(pv>p.yMax?'↑ 炸出画面':'↓ 炸出画面');
      document.getElementById('tayR').textContent=fmt(rem);
      const st=document.getElementById('tayStatus');
      st.className='status-box '+(p.radius===0?'status-warn':(p.radius&&Math.abs(xe-x0)>p.radius?'status-danger':'status-success'));
      st.innerHTML=`<strong>n = ${n}</strong>：`+p.status(x0,xe);
    }
    function applyTayPreset(){ const p=TAYLOR_PRESETS[tayPreset];
      const sl=document.getElementById('tayX0Slider'); sl.min=p.x0min; sl.max=p.x0max; sl.value=p.x0def; sl.disabled=p.x0min===p.x0max;
      const se=document.getElementById('tayXeSlider'); se.min=p.xemin; se.max=p.xemax; se.value=p.xe;
      drawTaylor(); }
    document.getElementById('tayPreset').addEventListener('change',()=>{ tayPreset=document.getElementById('tayPreset').value; if(tayAnimId){cancelAnimationFrame(tayAnimId);tayAnimId=null;document.getElementById('btnTaylorPlay').textContent='▶ 动画 n：0 → 24';} applyTayPreset(); });
    document.getElementById('tayNSlider').addEventListener('input',()=>{ if(tayAnimId){cancelAnimationFrame(tayAnimId);tayAnimId=null;document.getElementById('btnTaylorPlay').textContent='▶ 动画 n：0 → 24';} drawTaylor(); });
    document.getElementById('tayX0Slider').addEventListener('input',drawTaylor);
    document.getElementById('tayXeSlider').addEventListener('input',drawTaylor);
    document.getElementById('chkTaylorErr').addEventListener('change',drawTaylor);
    document.getElementById('btnTaylorPlay').addEventListener('click',()=>{
      if(tayAnimId){ cancelAnimationFrame(tayAnimId); tayAnimId=null; document.getElementById('btnTaylorPlay').textContent='▶ 动画 n：0 → 24'; return; }
      const sl=document.getElementById('tayNSlider'); sl.value=0; document.getElementById('btnTaylorPlay').textContent='⏸ 暂停'; let lt=0;
      (function step(t){ if(t-lt>80){ lt=t; const v=parseInt(sl.value,10)+1; if(v>24){ sl.value=24; drawTaylor(); tayAnimId=null; document.getElementById('btnTaylorPlay').textContent='▶ 动画 n：0 → 24'; return; } sl.value=v; drawTaylor(); } tayAnimId=requestAnimationFrame(step); })(0);
    });
    applyTayPreset();

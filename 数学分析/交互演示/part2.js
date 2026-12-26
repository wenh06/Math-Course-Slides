// 数学分析交互演示 —— part2.js：积分（15–20）+ 级数与一致收敛（23–25）
    // 15. 不定积分（斜率场）
    const INDEF_PRESETS = { lin:x=>x, cos:x=>Math.cos(1.5*x), quad:x=>0.4*x*x-0.8 };
    let indefFn=INDEF_PRESETS.lin, indefTable=null;
    function rebuildIndef(){ indefTable=buildIntegralTable(indefFn,-3,3,500); drawIndef(); }
    function applyCustomIndef(){ const e=document.getElementById('indefErrMsg'); e.style.display='none'; try{indefFn=compileMathExpr(document.getElementById('indefExprInput').value);rebuildIndef();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawIndef() {
      const c=document.getElementById('canvasIndef'); if(!c||c.clientWidth===0||!indefTable) return;
      const {ctx,w,h}=setupCanvas(c), C=parseFloat(document.getElementById('indefCSlider').value), x0=parseFloat(document.getElementById('indefX0Slider').value);
      document.getElementById('indefCVal').textContent=(C>=0?'+':'')+C.toFixed(2); document.getElementById('indefX0Val').textContent=x0.toFixed(2);
      const xMin=-2.8, xMax=2.8, yMin=-4.2, yMax=4.2, pad={l:48,r:24,t:28,b:38}; ctx.clearRect(0,0,w,h);
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,1,1);
      ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1.4;
      for(let gx=-2.5;gx<=2.51;gx+=0.35){const slp=indefFn(gx);if(!Number.isFinite(slp))continue;const a=Math.atan(slp),dx=0.11*Math.cos(a),dy=0.11*Math.sin(a);for(let gy=-3.6;gy<=3.61;gy+=0.6){ctx.beginPath();ctx.moveTo(toX(gx-dx),toY(gy-dy));ctx.lineTo(toX(gx+dx),toY(gy+dy));ctx.stroke();}}
      const bz=indefTable.evalF(0);
      [-2,-1,0,1,2].forEach(Ck=>strokeSafeCurve(ctx,x=>indefTable.evalF(x)-bz+Ck,xMin,xMax,yMin,yMax,toX,toY,'rgba(37,99,235,0.28)',1.8,200));
      strokeSafeCurve(ctx,x=>indefTable.evalF(x)-bz+C,xMin,xMax,yMin,yMax,toX,toY,'#2563eb',3.4,240);
      ctx.strokeStyle='#059669'; ctx.setLineDash([4,4]); ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(toX(x0),pad.t); ctx.lineTo(toX(x0),h-pad.b); ctx.stroke(); ctx.setLineDash([]);
      const slp=indefFn(x0); document.getElementById('indefSlopeTag').textContent=Number.isFinite(slp)?slp.toFixed(2):'-';
      if(Number.isFinite(slp))[-2,-1,0,1,2,C].forEach((Ck,ix)=>{const yv=indefTable.evalF(x0)-bz+Ck;if(yv<yMin||yv>yMax)return;ctx.strokeStyle=ix===5?'#f59e0b':'#059669';ctx.lineWidth=ix===5?3:1.8;ctx.beginPath();ctx.moveTo(toX(x0-0.45),toY(yv-0.45*slp));ctx.lineTo(toX(x0+0.45),toY(yv+0.45*slp));ctx.stroke();});
    }
    bindModeTabs('indefModeTabs','indefPresetBox','indefCustomBox',m=>{if(m==='preset'){indefFn=INDEF_PRESETS[document.getElementById('indefPreset').value];rebuildIndef();}else applyCustomIndef();});
    document.getElementById('indefPreset').addEventListener('change',e=>{indefFn=INDEF_PRESETS[e.target.value];rebuildIndef();});
    document.getElementById('btnIndefApply').addEventListener('click',applyCustomIndef); document.getElementById('indefCSlider').addEventListener('input',drawIndef); document.getElementById('indefX0Slider').addEventListener('input',drawIndef);

    // 16. 定积分概念
    const DEF_PRESETS = { para:{f:x=>0.3*x*x+0.4,a:0,b:3}, sin:{f:x=>Math.sin(x)+1.4,a:0,b:3.5}, circle:{f:x=>Math.sqrt(Math.max(0,9-x*x)),a:0,b:3} };
    let defState = {...DEF_PRESETS.para}, defAnimId=null;
    function applyCustomDef(){ const e=document.getElementById('defErrMsg'); e.style.display='none'; try{const fn=compileMathExpr(document.getElementById('defExprInput').value),a=parseFloat(document.getElementById('defAInput').value),b=parseFloat(document.getElementById('defBInput').value);if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a+0.2)throw new Error('需 b>a+0.2');defState={f:fn,a,b};drawDefint();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawDefint() {
      const c=document.getElementById('canvasDefint'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), {f,a,b}=defState, n=parseInt(document.getElementById('defNSlider').value,10), m=document.getElementById('defMethod').value;
      document.getElementById('defNVal').textContent=n;
      const xMin=a-0.4, xMax=b+0.4, [yMin,yMax]=computeSafeYRange(f,a,b,2.2).range, pad={l:50,r:24,t:28,b:40}; ctx.clearRect(0,0,w,h);
      const {toX,toY,axisY}=drawAxesGrid(ctx,w,h,pad,xMin,xMax,yMin,yMax,1,1);
      const dx=(b-a)/n; let sn=0, su=0;
      const both=document.getElementById('chkDefBoth').checked;
      for(let i=0;i<n;i++){
        const x0=a+i*dx, x1=x0+dx; let hv=0;
        if(both){ // 达布上、下和同屏
          let lo=Infinity, hi=-Infinity; for(let k=0;k<=24;k++){const v=f(x0+(dx*k)/24); if(Number.isFinite(v)){ if(v<lo)lo=v; if(v>hi)hi=v; } }
          hv=Number.isFinite(lo)?lo:0; const hvU=Number.isFinite(hi)?hi:hv; sn+=hv*dx; su+=hvU*dx;
          ctx.lineWidth=n>50?0.6:1.2;
          const pu=toY(hvU); ctx.fillStyle='rgba(220,38,38,0.14)'; ctx.strokeStyle='rgba(220,38,38,0.65)'; ctx.fillRect(toX(x0),Math.min(axisY,pu),toX(x1)-toX(x0),Math.abs(pu-axisY)); ctx.strokeRect(toX(x0),Math.min(axisY,pu),toX(x1)-toX(x0),Math.abs(pu-axisY));
          const pl=toY(hv); ctx.fillStyle='rgba(37,99,235,0.30)'; ctx.strokeStyle='rgba(37,99,235,0.8)'; ctx.fillRect(toX(x0),Math.min(axisY,pl),toX(x1)-toX(x0),Math.abs(pl-axisY)); ctx.strokeRect(toX(x0),Math.min(axisY,pl),toX(x1)-toX(x0),Math.abs(pl-axisY));
          continue;
        }
        if(m==='left')hv=f(x0); else if(m==='right')hv=f(x1); else if(m==='mid')hv=f((x0+x1)/2);
        else { let bst=m==='upper'?-Infinity:Infinity; for(let k=0;k<=20;k++){const v=f(x0+(dx*k)/20);if(Number.isFinite(v))bst=m==='upper'?Math.max(bst,v):Math.min(bst,v);} hv=Number.isFinite(bst)?bst:0; }
        if(!Number.isFinite(hv))hv=0; sn+=hv*dx;
        ctx.fillStyle=hv>=0?'rgba(37,99,235,0.28)':'rgba(239,68,68,0.28)'; ctx.strokeStyle='rgba(37,99,235,0.75)'; ctx.lineWidth=n>50?0.6:1.2;
        const py=toY(hv); ctx.fillRect(toX(x0),Math.min(axisY,py),toX(x1)-toX(x0),Math.abs(py-axisY)); ctx.strokeRect(toX(x0),Math.min(axisY,py),toX(x1)-toX(x0),Math.abs(py-axisY));
      }
      strokeSafeCurve(ctx,f,xMin,xMax,yMin,yMax,toX,toY,'#1e40af',3,340);
      let ex=0; const exN=400, edx=(b-a)/exN; for(let i=0;i<exN;i++){const y1=f(a+i*edx),y2=f(a+(i+1)*edx);if(Number.isFinite(y1)&&Number.isFinite(y2))ex+=0.5*(y1+y2)*edx;}
      const t1=document.getElementById('defT1'), t2=document.getElementById('defT2'), t3=document.getElementById('defT3');
      if(both){ t1.textContent='达布下和 Lₙ'; t2.textContent='达布上和 Uₙ'; t3.textContent='Uₙ − Lₙ（→0 ⇔ 可积）';
        document.getElementById('defSn').textContent=sn.toFixed(4); document.getElementById('defExact').textContent=su.toFixed(4); document.getElementById('defErr').textContent=(su-sn).toFixed(4); }
      else { t1.textContent='黎曼和 Sₙ'; t2.textContent='数值积分 I（梯形近似）'; t3.textContent='误差 |Sₙ − I|';
        document.getElementById('defSn').textContent=sn.toFixed(4); document.getElementById('defExact').textContent=ex.toFixed(4); document.getElementById('defErr').textContent=Math.abs(sn-ex).toFixed(4); }
    }
    bindModeTabs('defModeTabs','defPresetBox','defCustomBox',m=>{if(m==='preset'){defState={...DEF_PRESETS[document.getElementById('defPreset').value]};drawDefint();}else applyCustomDef();});
    document.getElementById('defPreset').addEventListener('change',e=>{defState={...DEF_PRESETS[e.target.value]};drawDefint();});
    document.getElementById('btnDefApply').addEventListener('click',applyCustomDef); document.getElementById('defMethod').addEventListener('change',drawDefint); document.getElementById('chkDefBoth').addEventListener('change',drawDefint);
    document.getElementById('defNSlider').addEventListener('input',()=>{if(defAnimId){cancelAnimationFrame(defAnimId);defAnimId=null;}drawDefint();});
    document.getElementById('btnDefPlay').addEventListener('click',()=>{
      if(defAnimId){cancelAnimationFrame(defAnimId);defAnimId=null;document.getElementById('btnDefPlay').textContent='▶ n 加密逼近';return;}
      const sl=document.getElementById('defNSlider'); sl.value=2; document.getElementById('btnDefPlay').textContent='⏸ 暂停'; let lt=0;
      (function step(t){if(t-lt>55){lt=t;let v=parseInt(sl.value,10)+1;sl.value=v;drawDefint();if(v>=80){defAnimId=null;document.getElementById('btnDefPlay').textContent='▶ n 加密逼近';return;}}defAnimId=requestAnimationFrame(step);})();
    });

    // 17. 变上限积分
    const FTC_PRESETS = { sinShift:{f:t=>Math.sin(t)+1.2,a:-1,xMin:-2.6,xMax:4.6,kink:null}, cosSign:{f:t=>Math.cos(1.5*t),a:-1,xMin:-2.6,xMax:4.6,kink:null}, para:{f:t=>0.25*t*t,a:-1,xMin:-2.6,xMax:4.6,kink:null}, gauss:{f:t=>2*Math.exp(-0.5*t*t),a:-1,xMin:-2.6,xMax:4.6,kink:null}, jump:{f:t=>t<1?0.15:1.15,a:-1,xMin:-2.6,xMax:4.6,kink:1} };
    let ftcState={f:FTC_PRESETS.sinShift.f,a:-1,xMin:-2.6,xMax:4.6,yTop:[-0.5,3],yBot:[-3.5,7.5],table:null}, ftcAnimId=null;
    function rebuildFtcState(){ const s=ftcState; s.table=buildIntegralTable(s.f,s.xMin,s.xMax); s.yTop=computeSafeYRange(s.f,s.xMin,s.xMax,2.2).range; const Fa=s.table.evalF(s.a); let b0=0,b1=0; for(let i=0;i<s.table.F0.length;i++){const v=s.table.F0[i]-Fa;b0=Math.min(b0,v);b1=Math.max(b1,v);} const p=Math.max(0.8,(b1-b0)*0.16); s.yBot=[b0-p,b1+p]; const sl=document.getElementById('ftcXSlider'); sl.min=(s.xMin+0.1).toFixed(2); sl.max=(s.xMax-0.1).toFixed(2); if(parseFloat(sl.value)<parseFloat(sl.min)||parseFloat(sl.value)>parseFloat(sl.max))sl.value=Math.min(parseFloat(sl.max),s.a+1.5).toFixed(2); drawFTC(); }
    function applyCustomFTC(){ const e=document.getElementById('ftcErrMsg'),w=document.getElementById('ftcWarnMsg'); e.style.display='none'; w.style.display='none'; try{const fn=compileMathExpr(document.getElementById('ftcExprInput').value),a=parseFloat(document.getElementById('ftcAInput').value),xM=parseFloat(document.getElementById('ftcMaxInput').value);if(!Number.isFinite(a)||!Number.isFinite(xM)||xM<=a+0.5)throw new Error('区间无效');const x0=Math.min(a-1.2,xM-2);if(computeSafeYRange(fn,x0,xM).empty)throw new Error('无实数定义');ftcState.f=fn;ftcState.a=a;ftcState.xMin=x0;ftcState.xMax=xM;rebuildFtcState();if(ftcState.table.hasNaN){w.textContent='⚠️ 存在奇点已隔离';w.style.display='block';}}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawFTC() {
      const cT=document.getElementById('canvasFtcTop'), cB=document.getElementById('canvasFtcBottom'); if(!cT||cT.clientWidth===0||!ftcState.table) return;
      const top=setupCanvas(cT), bot=setupCanvas(cB), s=ftcState, curX=parseFloat(document.getElementById('ftcXSlider').value), showM=document.getElementById('chkFtcMicro').checked;
      document.getElementById('ftcXVal').textContent=curX.toFixed(2); const pad={l:52,r:28,t:30,b:28}, toX=x=>pad.l+((x-s.xMin)/(s.xMax-s.xMin))*(top.w-pad.l-pad.r);
      const Fa=s.table.evalF(s.a), curF=s.table.evalF(curX)-Fa, curS=s.f(curX), dxM=(s.xMax-s.xMin)*0.038;
      { const {ctx,w,h}=top,[yMin,yMax]=s.yTop,toY=y=>pad.t+(1-(y-yMin)/(yMax-yMin))*(h-pad.t-pad.b); ctx.clearRect(0,0,w,h); const aY=Math.min(Math.max(toY(0),pad.t),h-pad.b),xS=Math.min(s.a,curX),xE=Math.max(s.a,curX),fl=curX<s.a?-1:1; for(let i=0;i<220;i++){const t1=xS+((xE-xS)*i)/220,t2=xS+((xE-xS)*(i+1))/220,fv=s.f((t1+t2)/2);if(!Number.isFinite(fv))continue;ctx.fillStyle=fv*fl>=0?'rgba(37,99,235,0.24)':'rgba(239,68,68,0.24)';const py=toY(Math.max(yMin,Math.min(yMax,fv)));ctx.fillRect(toX(t1),Math.min(aY,py),toX(t2)-toX(t1)+0.6,Math.abs(py-aY));} if(showM&&Number.isFinite(curS)&&curX+dxM<=s.xMax){const py=toY(Math.max(yMin,Math.min(yMax,curS)));ctx.fillStyle='rgba(245,158,11,0.45)';ctx.fillRect(toX(curX),Math.min(aY,py),toX(curX+dxM)-toX(curX),Math.abs(py-aY));} ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(pad.l,aY);ctx.lineTo(w-pad.r,aY);ctx.moveTo(toX(0),pad.t);ctx.lineTo(toX(0),h-pad.b);ctx.stroke(); strokeSafeCurve(ctx,s.f,s.xMin,s.xMax,yMin,yMax,toX,toY,'#1e40af',3); ctx.strokeStyle='#059669';ctx.setLineDash([4,4]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(toX(curX),pad.t);ctx.lineTo(toX(curX),h);ctx.stroke();ctx.setLineDash([]); if(Number.isFinite(curS)){ctx.beginPath();ctx.strokeStyle='#2563eb';ctx.lineWidth=4;ctx.moveTo(toX(curX),aY);ctx.lineTo(toX(curX),toY(curS));ctx.stroke();} }
      { const {ctx,w,h}=bot,[yMin,yMax]=s.yBot,toY=y=>pad.t+(1-(y-yMin)/(yMax-yMin))*(h-pad.t-pad.b); ctx.clearRect(0,0,w,h); const aY=Math.min(Math.max(toY(0),pad.t),h-pad.b); ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(pad.l,aY);ctx.lineTo(w-pad.r,aY);ctx.moveTo(toX(0),pad.t);ctx.lineTo(toX(0),h-pad.b);ctx.stroke(); const phi=x=>s.table.evalF(x)-Fa; ctx.setLineDash([5,4]); strokeSafeCurve(ctx,phi,s.xMin,s.xMax,yMin,yMax,toX,toY,'#cbd5e1',2,220); ctx.setLineDash([]); const s0=Math.min(s.a,curX),s1=Math.max(s.a,curX); if(s1>s0+1e-4)strokeSafeCurve(ctx,phi,s0,s1,yMin,yMax,toX,toY,'#059669',3.2,180); ctx.strokeStyle='#059669';ctx.setLineDash([4,4]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(toX(curX),0);ctx.lineTo(toX(curX),h-pad.b);ctx.stroke();ctx.setLineDash([]); if(Number.isFinite(curS)){const sp=(s.xMax-s.xMin)*0.12;ctx.beginPath();ctx.strokeStyle='#f59e0b';ctx.lineWidth=3;ctx.moveTo(toX(curX-sp),toY(curF-curS*sp));ctx.lineTo(toX(curX+sp),toY(curF+curS*sp));ctx.stroke();ctx.beginPath();ctx.arc(toX(curX),toY(curF),6,0,Math.PI*2);ctx.fillStyle='#059669';ctx.fill();}
        if(s.kink){ const kxv=s.kink, kyv=phi(kxv); ctx.strokeStyle='#dc2626'; ctx.setLineDash([5,4]); ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(toX(kxv),0); ctx.lineTo(toX(kxv),h-pad.b); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(toX(kxv),toY(kyv),6,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle='#dc2626'; ctx.stroke(); ctx.fillStyle='#dc2626'; ctx.font='bold 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('折点：Φ 连续但不可导',toX(kxv)+8,toY(kyv)-10); } }
      { const kn=document.getElementById('ftcKinkNote'); if(kn){ if(s.kink){ kn.style.display='block'; kn.innerHTML='⚠️ <strong>f 在 t=1 跳跃</strong>：Φ(x) 连续，但在 x=1 处出现<strong>折点</strong>（左导数 0、右导数 1）→ Φ 在折点不可导。定理结论 Φ′=f 只在 f 的连续点处成立。'; } else kn.style.display='none'; } }
      document.getElementById('mFx').textContent=Number.isFinite(curS)?curS.toFixed(3):'-'; document.getElementById('mFp').textContent=Number.isFinite(curS)?curS.toFixed(3):'-'; document.getElementById('mArea').textContent=curF.toFixed(3);
    }
    bindModeTabs('ftcModeTabs','ftcPresetBox','ftcCustomBox',m=>{if(m==='preset'){const p=FTC_PRESETS[document.getElementById('ftcPreset').value];ftcState={...ftcState,...p};rebuildFtcState();}else applyCustomFTC();});
    document.getElementById('ftcPreset').addEventListener('change',()=>{const p=FTC_PRESETS[document.getElementById('ftcPreset').value];ftcState={...ftcState,...p};rebuildFtcState();});
    document.getElementById('btnFtcApply').addEventListener('click',applyCustomFTC); document.getElementById('ftcXSlider').addEventListener('input',()=>{if(ftcAnimId){cancelAnimationFrame(ftcAnimId);ftcAnimId=null;}drawFTC();});
    document.getElementById('chkFtcMicro').addEventListener('change',drawFTC); document.getElementById('btnFtcReset').addEventListener('click',()=>{if(ftcAnimId){cancelAnimationFrame(ftcAnimId);ftcAnimId=null;}document.getElementById('ftcXSlider').value=ftcState.a;drawFTC();});
    document.getElementById('btnFtcPlay').addEventListener('click',()=>{ const btn=document.getElementById('btnFtcPlay'); if(ftcAnimId){cancelAnimationFrame(ftcAnimId);ftcAnimId=null;btn.textContent='▶ 动态扫描';return;} const sl=document.getElementById('ftcXSlider'),mx=parseFloat(sl.max); if(parseFloat(sl.value)>=mx-0.1)sl.value=ftcState.a; btn.textContent='⏸ 暂停'; (function step(){let v=parseFloat(sl.value)+(ftcState.xMax-ftcState.xMin)*0.004;if(v>=mx){sl.value=mx;drawFTC();ftcAnimId=null;btn.textContent='▶ 动态扫描';return;}sl.value=v;drawFTC();ftcAnimId=requestAnimationFrame(step);})(); });

    // 18. 牛顿-莱布尼茨公式
    const NL_PRESETS = { cubic:{f:x=>0.25*x*x+0.5,xMin:-1,xMax:4.5,defA:0.5,defB:3.2}, wave:{f:x=>Math.sin(1.5*x)+0.6,xMin:-1,xMax:4.5,defA:0.2,defB:3.5}, exp:{f:x=>2*Math.exp(-0.5*x),xMin:-0.5,xMax:4.5,defA:0,defB:2.8}, inv:{f:x=>1.5/x,xMin:0.4,xMax:4.5,defA:0.8,defB:3.5} };
    let nlState={f:NL_PRESETS.cubic.f,xMin:-1,xMax:4.5,yTop:[-0.5,5],yBot:[-4,9],table:null};
    function rebuildNlState(dA,dB){ const s=nlState; s.table=buildIntegralTable(s.f,s.xMin,s.xMax); s.yTop=computeSafeYRange(s.f,s.xMin,s.xMax,2).range; let f0=Infinity,f1=-Infinity; for(let i=0;i<s.table.F0.length;i++){f0=Math.min(f0,s.table.F0[i]);f1=Math.max(f1,s.table.F0[i]);} s.yBot=[f0-3.8,f1+3.8]; const sA=document.getElementById('nlASlider'),sB=document.getElementById('nlBSlider'); sA.min=sB.min=s.xMin.toFixed(2); sA.max=sB.max=s.xMax.toFixed(2); if(dA!==undefined)sA.value=dA; if(dB!==undefined)sB.value=dB; drawNL(); }
    function applyCustomNL(){ const e=document.getElementById('nlErrMsg'),w=document.getElementById('nlWarnMsg'); e.style.display='none'; w.style.display='none'; try{const fn=compileMathExpr(document.getElementById('nlExprInput').value),x0=parseFloat(document.getElementById('nlMinInput').value),x1=parseFloat(document.getElementById('nlMaxInput').value);if(!Number.isFinite(x0)||!Number.isFinite(x1)||x1<=x0+0.5)throw new Error('区间无效');if(computeSafeYRange(fn,x0,x1).empty)throw new Error('无实数定义');nlState.f=fn;nlState.xMin=x0;nlState.xMax=x1;rebuildNlState((x0+(x1-x0)*0.2).toFixed(2),(x0+(x1-x0)*0.78).toFixed(2));if(nlState.table.hasNaN){w.textContent='⚠️ 存在奇点已隔离';w.style.display='block';}}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function drawNL() {
      const cT=document.getElementById('canvasNlTop'), cB=document.getElementById('canvasNlBottom'); if(!cT||cT.clientWidth===0||!nlState.table) return;
      const top=setupCanvas(cT), bot=setupCanvas(cB), s=nlState, a=parseFloat(document.getElementById('nlASlider').value), b=parseFloat(document.getElementById('nlBSlider').value), C=parseFloat(document.getElementById('nlCSlider').value);
      document.getElementById('nlAVal').textContent=a.toFixed(2); document.getElementById('nlBVal').textContent=b.toFixed(2); document.getElementById('nlCVal').textContent=(C>=0?'+':'')+C.toFixed(2);
      const pad={l:52,r:95,t:30,b:28}, toX=x=>pad.l+((x-s.xMin)/(s.xMax-s.xMin))*(top.w-pad.l-pad.r), Fa=s.table.evalF(a)+C, Fb=s.table.evalF(b)+C, diff=Fb-Fa;
      { const {ctx,w,h}=top,[yMin,yMax]=s.yTop,toY=y=>pad.t+(1-(y-yMin)/(yMax-yMin))*(h-pad.t-pad.b); ctx.clearRect(0,0,w,h); const aY=Math.min(Math.max(toY(0),pad.t),h-pad.b),xL=Math.min(a,b),xR=Math.max(a,b),dir=b>=a?1:-1; for(let i=0;i<220;i++){const t1=xL+((xR-xL)*i)/220,t2=xL+((xR-xL)*(i+1))/220,fv=s.f((t1+t2)/2);if(!Number.isFinite(fv))continue;ctx.fillStyle=fv*dir>=0?'rgba(37,99,235,0.28)':'rgba(239,68,68,0.28)';const py=toY(Math.max(yMin,Math.min(yMax,fv)));ctx.fillRect(toX(t1),Math.min(aY,py),toX(t2)-toX(t1)+0.6,Math.abs(py-aY));} ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(pad.l,aY);ctx.lineTo(w-pad.r+20,aY);ctx.moveTo(toX(0),pad.t);ctx.lineTo(toX(0),h-pad.b);ctx.stroke(); strokeSafeCurve(ctx,s.f,s.xMin,s.xMax,yMin,yMax,toX,toY,'#1e40af',3); [[a,'#64748b','a'],[b,'#2563eb','b']].forEach(([xv,col,lbl])=>{ctx.strokeStyle=col;ctx.setLineDash([4,4]);ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(toX(xv),pad.t);ctx.lineTo(toX(xv),h);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle=col;ctx.font='bold 12px sans-serif';ctx.fillText(`${lbl}=${xv.toFixed(2)}`,toX(xv)+4,pad.t+14);}); }
      { const {ctx,w,h}=bot,[yMin,yMax]=s.yBot,toY=y=>pad.t+(1-(y-yMin)/(yMax-yMin))*(h-pad.t-pad.b); ctx.clearRect(0,0,w,h); const aY=Math.min(Math.max(toY(0),pad.t),h-pad.b); ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(pad.l,aY);ctx.lineTo(w-pad.r+20,aY);ctx.moveTo(toX(0),pad.t);ctx.lineTo(toX(0),h-pad.b);ctx.stroke(); ctx.setLineDash([4,4]); strokeSafeCurve(ctx,x=>s.table.evalF(x),s.xMin,s.xMax,yMin,yMax,toX,toY,'#cbd5e1',1.8,200); ctx.setLineDash([]); strokeSafeCurve(ctx,x=>s.table.evalF(x)+C,s.xMin,s.xMax,yMin,yMax,toX,toY,'#d97706',3.2,240); const rX=w-pad.r+18, ya=toY(Fa), yb=toY(Fb); ctx.setLineDash([4,4]); ctx.lineWidth=1.5; ctx.strokeStyle='#64748b'; ctx.beginPath(); ctx.moveTo(toX(a),0); ctx.lineTo(toX(a),ya); ctx.lineTo(rX+6,ya); ctx.stroke(); ctx.strokeStyle='#2563eb'; ctx.beginPath(); ctx.moveTo(toX(b),0); ctx.lineTo(toX(b),yb); ctx.lineTo(rX+6,yb); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle='#059669'; ctx.lineWidth=3.5; ctx.beginPath(); ctx.moveTo(rX,ya); ctx.lineTo(rX,yb); ctx.moveTo(rX-5,ya); ctx.lineTo(rX+5,ya); ctx.moveTo(rX-5,yb); ctx.lineTo(rX+5,yb); ctx.stroke(); ctx.fillStyle='#059669'; ctx.font='bold 12px Consolas,sans-serif'; ctx.textAlign='left'; ctx.fillText(`Δ=${diff.toFixed(2)}`,rX+8,(ya+yb)/2+4); [[a,Fa,'#64748b'],[b,Fb,'#2563eb']].forEach(([xv,yv,col])=>{ctx.beginPath();ctx.arc(toX(xv),toY(yv),6,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}); }
      document.getElementById('nlFa').textContent=Fa.toFixed(3); document.getElementById('nlFb').textContent=Fb.toFixed(3); document.getElementById('nlDiff').textContent=diff.toFixed(3); document.getElementById('nlArea').textContent=diff.toFixed(3);
    }
    bindModeTabs('nlModeTabs','nlPresetBox','nlCustomBox',m=>{if(m==='preset'){const p=NL_PRESETS[document.getElementById('nlPreset').value];nlState={...nlState,f:p.f,xMin:p.xMin,xMax:p.xMax};rebuildNlState(p.defA,p.defB);}else applyCustomNL();});
    document.getElementById('nlPreset').addEventListener('change',()=>{const p=NL_PRESETS[document.getElementById('nlPreset').value];nlState={...nlState,f:p.f,xMin:p.xMin,xMax:p.xMax};rebuildNlState(p.defA,p.defB);});
    document.getElementById('btnNlApply').addEventListener('click',applyCustomNL); document.getElementById('nlASlider').addEventListener('input',drawNL); document.getElementById('nlBSlider').addEventListener('input',drawNL); document.getElementById('nlCSlider').addEventListener('input',drawNL);

    // 19. 3D 旋转体（attachOrbit / createBasicThreeScene 已移至 core.js）

    const VOL_PRESETS = { sqrt:{f:x=>Math.sqrt(Math.max(0,x)),a:0,b:3.5}, vase:{f:x=>0.45*Math.sin(1.8*x)+1.1,a:0,b:3.5}, cone:{f:x=>0.4*x+0.4,a:0,b:3.5}, horn:{f:x=>1.6/(x+0.7),a:0,b:3.5} };
    let volState={f:VOL_PRESETS.sqrt.f,a:0,b:3.5}, three1=null, cam1={th:0.65,ph:1.1,dist:7.5}, volAnimId=null;
    const safeR = (fn,x) => { const y=fn(x); return Number.isFinite(y)?Math.min(6,Math.abs(y)):0; };
    function updateCam1(){ if(!three1)return; const t=new THREE.Vector3((volState.a+volState.b)/2,0,0); three1.cam.position.set(t.x+cam1.dist*Math.sin(cam1.ph)*Math.sin(cam1.th),t.y+cam1.dist*Math.cos(cam1.ph),t.z+cam1.dist*Math.sin(cam1.ph)*Math.cos(cam1.th)); three1.cam.lookAt(t); }
    function resizeThree(){
      const c=document.getElementById('threeContainer');
      if(!three1&&typeof THREE!=='undefined'){ three1=createBasicThreeScene(c,cam1,1.75); attachOrbit(three1.ren.domElement,()=>cam1,updateCam1); updateCam1(); rebuildVolumeMesh(); (function lp(){requestAnimationFrame(lp);if(activeModule==='vol3d')three1.ren.render(three1.sc,three1.cam);})(); }
      else if(three1&&c.clientWidth>0){ three1.cam.aspect=c.clientWidth/c.clientHeight; three1.cam.updateProjectionMatrix(); three1.ren.setSize(c.clientWidth,c.clientHeight); }
    }
    function applyCustomVol(){ const e=document.getElementById('volErrMsg'); e.style.display='none'; try{const fn=compileMathExpr(document.getElementById('volExprInput').value),a=parseFloat(document.getElementById('volAInput').value),b=parseFloat(document.getElementById('volBInput').value);if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a+0.2)throw new Error('需 b>a+0.2');if(computeSafeYRange(fn,a,b).empty)throw new Error('无实数定义');volState={f:fn,a,b};const sl=document.getElementById('diskXSlider');sl.min=(a+0.05).toFixed(2);sl.max=(b-0.05).toFixed(2);sl.value=((a+b)/2).toFixed(2);updateCam1();rebuildVolumeMesh();}catch(err){e.textContent='❌ '+err.message;e.style.display='block';} }
    function rebuildVolumeMesh() {
      if(!three1) return; const grp=three1.grp; while(grp.children.length>0){const o=grp.children[0];if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();grp.remove(o);}
      const {f,a,b}=volState, deg=parseInt(document.getElementById('thetaSlider').value,10), maxT=(deg*Math.PI)/180;
      const showD=document.getElementById('chkShowDisk').checked, diskX=parseFloat(document.getElementById('diskXSlider').value), showR=document.getElementById('chkShowRiemann').checked, rN=parseInt(document.getElementById('riemannNSlider').value,10);
      document.getElementById('thetaVal').textContent=deg+'°'; document.getElementById('diskXVal').textContent=diskX.toFixed(2); document.getElementById('riemannNVal').textContent=rN;
      const xS=52, rS=Math.max(8,Math.round((deg/360)*52)), pos=[], idx=[];
      for(let i=0;i<=xS;i++){const x=a+((b-a)*i)/xS,r=safeR(f,x);for(let j=0;j<=rS;j++){const t=(maxT*j)/rS;pos.push(x,r*Math.cos(t),r*Math.sin(t));}}
      for(let i=0;i<xS;i++)for(let j=0;j<rS;j++){const p0=i*(rS+1)+j,p1=(i+1)*(rS+1)+j,p2=(i+1)*(rS+1)+(j+1),p3=i*(rS+1)+(j+1);idx.push(p0,p1,p3,p1,p2,p3);}
      const sG=new THREE.BufferGeometry(); sG.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); sG.setIndex(idx); sG.computeVertexNormals();
      grp.add(new THREE.Mesh(sG,new THREE.MeshPhongMaterial({color:0x3b82f6,transparent:true,opacity:showR?0.25:0.62,side:THREE.DoubleSide,shininess:70})));
      grp.add(new THREE.Mesh(sG,new THREE.MeshBasicMaterial({color:0x93c5fd,wireframe:true,transparent:true,opacity:0.16})));
      if(deg<358){[0,maxT].forEach((ang,ix)=>{const pP=[],pI=[];for(let i=0;i<=xS;i++){const x=a+((b-a)*i)/xS,r=safeR(f,x);pP.push(x,0,0,x,r*Math.cos(ang),r*Math.sin(ang));}for(let i=0;i<xS;i++){const k=i*2;pI.push(k,k+2,k+1,k+2,k+3,k+1);}const dG=new THREE.BufferGeometry();dG.setAttribute('position',new THREE.Float32BufferAttribute(pP,3));dG.setIndex(pI);dG.computeVertexNormals();grp.add(new THREE.Mesh(dG,new THREE.MeshPhongMaterial({color:ix===0?0x10b981:0xf59e0b,transparent:true,opacity:0.45,side:THREE.DoubleSide})));});}
      const rD=safeR(f,diskX);
      if(showD){const dg=new THREE.CylinderGeometry(rD,rD,Math.max(0.05,(b-a)*0.03),44);dg.rotateZ(Math.PI/2);const dm=new THREE.Mesh(dg,new THREE.MeshPhongMaterial({color:0xf59e0b,transparent:true,opacity:0.88,shininess:90}));dm.position.set(diskX,0,0);grp.add(dm);}
      if(showR){const dx=(b-a)/rN;for(let i=0;i<rN;i++){const xm=a+(i+0.5)*dx,rm=safeR(f,xm),g=new THREE.CylinderGeometry(rm,rm,dx*0.94,32);g.rotateZ(Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:0x60a5fa,transparent:true,opacity:0.68}));m.position.set(xm,0,0);grp.add(m);}}
      let vSum=0; const vn=220,vdx=(b-a)/vn; for(let i=0;i<vn;i++){const r1=safeR(f,a+i*vdx),r2=safeR(f,a+(i+1)*vdx);vSum+=0.5*(r1*r1+r2*r2)*vdx;}
      document.getElementById('mRadius').textContent=rD.toFixed(2); document.getElementById('mVolume').textContent=(Math.PI*vSum).toFixed(2);
    }
    bindModeTabs('volModeTabs','volPresetBox','volCustomBox',m=>{if(m==='preset'){volState={...VOL_PRESETS[document.getElementById('volPreset').value]};updateCam1();rebuildVolumeMesh();}else applyCustomVol();});
    document.getElementById('volPreset').addEventListener('change',e=>{volState={...VOL_PRESETS[e.target.value]};updateCam1();rebuildVolumeMesh();});
    document.getElementById('btnVolApply').addEventListener('click',applyCustomVol); document.getElementById('thetaSlider').addEventListener('input',rebuildVolumeMesh);
    document.getElementById('diskXSlider').addEventListener('input',rebuildVolumeMesh); document.getElementById('riemannNSlider').addEventListener('input',rebuildVolumeMesh);
    document.getElementById('chkShowDisk').addEventListener('change',e=>{document.getElementById('diskSliderWrap').style.display=e.target.checked?'block':'none';rebuildVolumeMesh();});
    document.getElementById('chkShowRiemann').addEventListener('change',e=>{document.getElementById('riemannSliderWrap').style.display=e.target.checked?'block':'none';rebuildVolumeMesh();});
    document.getElementById('btnVolPlay').addEventListener('click',()=>{ const btn=document.getElementById('btnVolPlay'); if(volAnimId){cancelAnimationFrame(volAnimId);volAnimId=null;btn.textContent='▶ 动画 0°→360°';return;} const sl=document.getElementById('thetaSlider'); if(parseInt(sl.value,10)>=355)sl.value=1; btn.textContent='⏸ 暂停'; (function step(){let v=parseInt(sl.value,10)+3;if(v>=360){sl.value=360;rebuildVolumeMesh();volAnimId=null;btn.textContent='▶ 动画 0°→360°';return;}sl.value=v;rebuildVolumeMesh();volAnimId=requestAnimationFrame(step);})(); });

    // 20. 反常积分 & 3D 托里拆利小号
    let impTab='inf', impAnimId=null, threeHorn=null, camHorn={th:0.55,ph:1.15,dist:10.5};
    function setImpP(v){ document.getElementById('impPSlider').value=v; updateImpView(); }
    function setUnbP(v){ document.getElementById('impUnbPSlider').value=v; updateImpView(); }
    function updateCamHorn(){ if(!threeHorn)return; const b=parseFloat(document.getElementById('hornBSlider').value), t=new THREE.Vector3((1+b)/2,0,0); threeHorn.cam.position.set(t.x+camHorn.dist*Math.sin(camHorn.ph)*Math.sin(camHorn.th),t.y+camHorn.dist*Math.cos(camHorn.ph),t.z+camHorn.dist*Math.sin(camHorn.ph)*Math.cos(camHorn.th)); threeHorn.cam.lookAt(t); }
    function rebuildHornMesh() {
      const c=document.getElementById('hornContainer'); if(!threeHorn&&typeof THREE!=='undefined'){ threeHorn=createBasicThreeScene(c,camHorn,3.5); attachOrbit(threeHorn.ren.domElement,()=>camHorn,updateCamHorn); (function lp(){requestAnimationFrame(lp);if(activeModule==='improper'&&impTab==='horn')threeHorn.ren.render(threeHorn.sc,threeHorn.cam);})(); }
      if(!threeHorn) return; if(c.clientWidth>0){ threeHorn.cam.aspect=c.clientWidth/c.clientHeight; threeHorn.cam.updateProjectionMatrix(); threeHorn.ren.setSize(c.clientWidth,c.clientHeight); }
      updateCamHorn();
      const grp=threeHorn.grp; while(grp.children.length>0){const o=grp.children[0];if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();grp.remove(o);}
      const b=parseFloat(document.getElementById('hornBSlider').value); document.getElementById('hornBVal').textContent=b.toFixed(1);
      const xS=70, rS=44, pos=[], idx=[];
      for(let i=0;i<=xS;i++){const x=1+((b-1)*i)/xS, r=1/x; for(let j=0;j<=rS;j++){const t=(2*Math.PI*j)/rS; pos.push(x,r*Math.cos(t),r*Math.sin(t));}}
      for(let i=0;i<xS;i++)for(let j=0;j<rS;j++){const p0=i*(rS+1)+j,p1=(i+1)*(rS+1)+j,p2=(i+1)*(rS+1)+(j+1),p3=i*(rS+1)+(j+1);idx.push(p0,p1,p3,p1,p2,p3);}
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
      grp.add(new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:0xf59e0b,transparent:true,opacity:0.7,side:THREE.DoubleSide,shininess:80})));
      grp.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xfef3c7,wireframe:true,transparent:true,opacity:0.18})));
      const vol=Math.PI*(1-1/b); let area=0; const an=200, adx=(b-1)/an; for(let i=0;i<an;i++){const xm=1+(i+0.5)*adx; area+=2*Math.PI*(1/xm)*Math.sqrt(1+Math.pow(xm,-4))*adx;}
      document.getElementById('impM1Title').textContent=`体积 V(1→${b.toFixed(1)})`; document.getElementById('impVal1').textContent=vol.toFixed(4)+' (→π)';
      document.getElementById('impM2Title').textContent=`表面积 S(1→${b.toFixed(1)})`; document.getElementById('impVal2').textContent=area.toFixed(2)+' (→∞)';
      document.getElementById('impStatus').className='status-box status-warn'; document.getElementById('impStatus').innerHTML=`🎺 体积被严格封顶在 <strong>π ≈ 3.1416</strong>，而表面积随 b 增大无限发散！`;
    }
    function updateImpView() {
      const c=document.getElementById('canvasImp'), hc=document.getElementById('hornContainer');
      if(impTab==='horn'){ c.style.display='none'; hc.style.display='block'; document.getElementById('impBadge').textContent='3D 托里拆利小号：y = 1/x (x ∈ [1, b]) 绕 X 轴旋转'; rebuildHornMesh(); return; }
      c.style.display='block'; hc.style.display='none'; if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), pad={l:52,r:24,t:30,b:40}; ctx.clearRect(0,0,w,h);
      if(impTab==='inf'){
        const p=parseFloat(document.getElementById('impPSlider').value), b=parseFloat(document.getElementById('impBSlider').value);
        document.getElementById('impPVal').textContent=p.toFixed(2); document.getElementById('impBVal').textContent=b.toFixed(1);
        document.getElementById('impBadge').textContent=`无穷限反常积分 ∫₁ᵇ x⁻ᵖ dx（b=${b.toFixed(1)}, p=${p.toFixed(2)}）`;
        const {toX,toY,axisY}=drawAxesGrid(ctx,w,h,pad,0.2,Math.max(12,b+1),0,1.6,Math.max(1,Math.round(b/10)),0.4);
        const fn=x=>Math.pow(x,-p), conv=p>1;
        for(let i=0;i<280;i++){const x1=1+((b-1)*i)/280,x2=1+((b-1)*(i+1))/280,py=toY(fn((x1+x2)/2));ctx.fillStyle=conv?'rgba(5,150,105,0.26)':'rgba(220,38,38,0.24)';ctx.fillRect(toX(x1),py,toX(x2)-toX(x1)+0.6,axisY-py);}
        strokeSafeCurve(ctx,fn,0.4,Math.max(12,b+1),0,1.6,toX,toY,conv?'#059669':'#dc2626',3,350);
        const val=Math.abs(p-1)<1e-4?Math.log(b):(Math.pow(b,1-p)-1)/(1-p);
        document.getElementById('impM1Title').textContent=`有限区间 ∫₁^${b.toFixed(0)} x⁻ᵖdx`; document.getElementById('impVal1').textContent=val.toFixed(4);
        document.getElementById('impM2Title').textContent='无穷极限 (b→+∞)'; document.getElementById('impVal2').textContent=conv?(1/(p-1)).toFixed(4):'+∞ (发散)';
        const st=document.getElementById('impStatus'); st.className=conv?'status-box status-success':'status-box status-danger';
        st.innerHTML=conv?`✅ <strong>收敛（p = ${p.toFixed(2)} &gt; 1）</strong>：尾巴衰减足够快，总面积收敛于 1/(p-1) = ${(1/(p-1)).toFixed(4)}。`:`❌ <strong>发散（p = ${p.toFixed(2)} ≤ 1）</strong>：虽然曲线贴近 X 轴，但面积无限累加趋向 +∞！`;
      } else {
        const p=parseFloat(document.getElementById('impUnbPSlider').value), a=parseFloat(document.getElementById('impASlider').value);
        document.getElementById('impUnbPVal').textContent=p.toFixed(2); document.getElementById('impAVal').textContent=a.toFixed(2);
        document.getElementById('impBadge').textContent=`瑕积分 ∫ₐ¹ x⁻ᵖ dx（瑕点 x=0, a=${a.toFixed(2)}, p=${p.toFixed(2)}）`;
        const {toX,toY,axisY}=drawAxesGrid(ctx,w,h,pad,-0.05,1.15,0,8,0.2,2);
        const fn=x=>x<=0?NaN:Math.pow(x,-p), conv=p<1;
        for(let i=0;i<240;i++){const x1=a+((1-a)*i)/240,x2=a+((1-a)*(i+1))/240,py=toY(Math.min(8,fn((x1+x2)/2)));ctx.fillStyle=conv?'rgba(5,150,105,0.26)':'rgba(220,38,38,0.24)';ctx.fillRect(toX(x1),py,toX(x2)-toX(x1)+0.6,axisY-py);}
        strokeSafeCurve(ctx,fn,0.005,1.15,0,8,toX,toY,conv?'#059669':'#dc2626',3,350);
        const val=Math.abs(p-1)<1e-4?-Math.log(a):(1-Math.pow(a,1-p))/(1-p);
        document.getElementById('impM1Title').textContent=`积分 ∫_${a.toFixed(2)}^1 x⁻ᵖdx`; document.getElementById('impVal1').textContent=val.toFixed(4);
        document.getElementById('impM2Title').textContent='瑕积分极限 (a→0⁺)'; document.getElementById('impVal2').textContent=conv?(1/(1-p)).toFixed(4):'+∞ (发散)';
        const st=document.getElementById('impStatus'); st.className=conv?'status-box status-success':'status-box status-danger';
        st.innerHTML=conv?`✅ <strong>收敛（p = ${p.toFixed(2)} &lt; 1）</strong>：纵向上冲速度温和，面积收敛于 1/(1-p) = ${(1/(1-p)).toFixed(4)}。`:`❌ <strong>发散（p = ${p.toFixed(2)} ≥ 1）</strong>：靠近 Y 轴的竖直缝隙面积无穷大！`;
      }
    }
    document.querySelectorAll('#impTabs .mode-tab').forEach(tab=>tab.addEventListener('click',()=>{
      document.querySelectorAll('#impTabs .mode-tab').forEach(t=>t.classList.remove('active')); tab.classList.add('active'); impTab=tab.dataset.tab;
      document.getElementById('impCtrlInf').style.display=impTab==='inf'?'block':'none';
      document.getElementById('impCtrlUnb').style.display=impTab==='unb'?'block':'none';
      document.getElementById('impCtrlHorn').style.display=impTab==='horn'?'block':'none';
      updateImpView();
    }));
    ['impPSlider','impBSlider','impUnbPSlider','impASlider','hornBSlider'].forEach(id=>document.getElementById(id).addEventListener('input',updateImpView));
    document.getElementById('btnImpInfPlay').addEventListener('click',()=>{
      const btn=document.getElementById('btnImpInfPlay'); if(impAnimId){cancelAnimationFrame(impAnimId);impAnimId=null;btn.textContent='▶ 动画延伸 b → 50';return;}
      const sl=document.getElementById('impBSlider'); sl.value=2; btn.textContent='⏸ 暂停';
      (function step(){let v=parseFloat(sl.value)+0.4;if(v>=50){sl.value=50;updateImpView();impAnimId=null;btn.textContent='▶ 动画延伸 b → 50';return;}sl.value=v;updateImpView();impAnimId=requestAnimationFrame(step);})();
    });


    // ===== 23. Riemann 重排定理 =====
    const RR_STEPS=2400;
    const RR_PRESETS={
      harm:{pos:i=>1/(2*i+1),neg:i=>-1/(2*(i+1)),Smin:-0.8,Smax:2.4,Sstep:0.05,Sdef:2,dyMin:-1.5,dyMax:3,base:Math.LN2,baseLabel:'原顺序和 = ln 2',ratio:S=>Math.exp(2*(S-Math.LN2))},
      root:{pos:i=>1/Math.sqrt(2*i+1),neg:i=>-1/Math.sqrt(2*(i+1)),Smin:-3,Smax:3,Sstep:0.1,Sdef:2.5,dyMin:-3.9,dyMax:3.9,base:0.6049,baseLabel:'原顺序和 ≈ 0.6049',ratio:null}
    };
    let rrPreset='harm', rrData=null, rrAnimId=null;
    function rrRebuild(){ const p=RR_PRESETS[rrPreset], S=parseFloat(document.getElementById('rrSSlider').value);
      const sums=new Float64Array(RR_STEPS+1), pc=new Int32Array(RR_STEPS+1), qc=new Int32Array(RR_STEPS+1);
      let s=0, pi=0, qi=0;
      for(let k=1;k<=RR_STEPS;k++){ if(s<=S){ s+=p.pos(pi++); } else { s+=p.neg(qi++); } sums[k]=s; pc[k]=pi; qc[k]=qi; }
      rrData={p,S,sums,pc,qc};
    }
    function drawRearrange(){
      const c=document.getElementById('canvasRr'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c);
      const k=parseInt(document.getElementById('rrKSlider').value,10);
      document.getElementById('rrKVal').textContent=k; document.getElementById('rrSVal').textContent=rrData.S.toFixed(2);
      ctx.clearRect(0,0,w,h); const pad={l:56,r:26,t:30,b:42};
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,0,RR_STEPS,rrData.p.dyMin,rrData.p.dyMax,400,(rrData.p.dyMax-rrData.p.dyMin)/5);
      const yS=toY(rrData.S);
      ctx.strokeStyle='#dc2626'; ctx.setLineDash([7,4]); ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(pad.l,yS); ctx.lineTo(w-pad.r,yS); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#dc2626'; ctx.font='bold 12.5px sans-serif'; ctx.textAlign='left'; ctx.fillText(`目标 S = ${rrData.S.toFixed(2)}`,pad.l+8,yS-7);
      const yB=toY(rrData.p.base);
      if(yB>pad.t&&yB<h-pad.b){ ctx.strokeStyle='#94a3b8'; ctx.setLineDash([5,4]); ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(pad.l,yB); ctx.lineTo(w-pad.r,yB); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle='#64748b'; ctx.fillText(rrData.p.baseLabel,pad.l+8,Math.min(yB+16,h-pad.b-6)); }
      ctx.beginPath(); ctx.strokeStyle='#2563eb'; ctx.lineWidth=2;
      for(let i=0;i<=k;i++){ const yy=toY(rrData.sums[i]); if(i===0)ctx.moveTo(toX(i),yy); else ctx.lineTo(toX(i),yy); }
      ctx.stroke();
      ctx.beginPath(); ctx.arc(toX(k),toY(rrData.sums[k]),6,0,Math.PI*2); ctx.fillStyle='#f59e0b'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke();
      const p=rrData.pc[k], q=rrData.qc[k];
      document.getElementById('rrP').textContent=p; document.getElementById('rrQ').textContent=q;
      document.getElementById('rrRatio').textContent=(p/q).toFixed(1)+' : 1';
      document.getElementById('rrSum').textContent=rrData.sums[k].toFixed(4);
      const st=document.getElementById('rrStatus'); st.className='status-box status-info';
      st.innerHTML=(rrData.p.ratio?`已取 p=${p} 个正项、q=${q} 个负项，实测比 ${(p/q).toFixed(1)} : 1，理论渐近比 e^(2(S−ln 2)) = ${rrData.p.ratio(rrData.S).toFixed(1)} : 1。`:`p=${p}, q=${q}：√n 级数每项都大，几十步就能绕目标一圈。`)+`部分和缠绕着收敛到 S —— 这就是重排。`;
      document.getElementById('rrNote').innerHTML='• 把正项、负项想成两个都取之不尽的"水库"：条件收敛时 Σ正 = Σ负 = +∞，可以按任意比例打水、逼出任何目标 S。绝对收敛时两个水库总量有限 → 无论怎么排都是同一个和——重排定理只属于条件收敛。';
    }
    function rrOnPreset(){ const p=RR_PRESETS[rrPreset]; const sl=document.getElementById('rrSSlider'); sl.min=p.Smin; sl.max=p.Smax; sl.step=p.Sstep; sl.value=p.Sdef; rrRebuild(); drawRearrange(); }
    document.getElementById('rrPreset').addEventListener('change',()=>{ rrPreset=document.getElementById('rrPreset').value; if(rrAnimId){cancelAnimationFrame(rrAnimId);rrAnimId=null;document.getElementById('btnRrPlay').textContent='▶ 动画重排';} rrOnPreset(); });
    document.getElementById('rrSSlider').addEventListener('input',()=>{ if(rrAnimId){cancelAnimationFrame(rrAnimId);rrAnimId=null;document.getElementById('btnRrPlay').textContent='▶ 动画重排';} rrRebuild(); drawRearrange(); });
    document.getElementById('rrKSlider').addEventListener('input',()=>{ if(rrAnimId){cancelAnimationFrame(rrAnimId);rrAnimId=null;document.getElementById('btnRrPlay').textContent='▶ 动画重排';} drawRearrange(); });
    document.getElementById('btnRrReset').addEventListener('click',()=>{ if(rrAnimId){cancelAnimationFrame(rrAnimId);rrAnimId=null;document.getElementById('btnRrPlay').textContent='▶ 动画重排';} document.getElementById('rrKSlider').value=0; drawRearrange(); });
    document.getElementById('btnRrPlay').addEventListener('click',()=>{
      if(rrAnimId){ cancelAnimationFrame(rrAnimId); rrAnimId=null; document.getElementById('btnRrPlay').textContent='▶ 动画重排'; return; }
      if(parseInt(document.getElementById('rrKSlider').value,10)>=RR_STEPS) document.getElementById('rrKSlider').value=0;
      document.getElementById('btnRrPlay').textContent='⏸ 暂停';
      (function step(){ const v=parseInt(document.getElementById('rrKSlider').value,10)+9; if(v>=RR_STEPS){ document.getElementById('rrKSlider').value=RR_STEPS; drawRearrange(); rrAnimId=null; document.getElementById('btnRrPlay').textContent='▶ 动画重排'; return; } document.getElementById('rrKSlider').value=v; drawRearrange(); rrAnimId=requestAnimationFrame(step); })();
    });
    rrOnPreset();


    // ===== 24. 一致收敛 vs 逐点收敛 =====
    const UCV_PRESETS={
      seq:{fn:(n,x)=>Math.pow(x,n),lim:x=>x>=1?1:0,xMin:0,xMax:1,yMin:-0.15,yMax:1.3,integ:n=>1/(n+1),tubeFill:false,
        note:'sup‖fₙ−f‖ ≡ 1：靠近 1 的点总要"赖"在高处 → 不一致收敛。每个 fₙ 都连续，而极限函数在 x=1 断开——只有一致收敛才能把连续性传给极限函数。'},
      bump:{fn:(n,x)=>n*n*x*Math.exp(-n*x),lim:()=>0,xMin:0,xMax:1,yMin:-0.6,yMax:12,integ:n=>1-Math.exp(-n)*(1+n),tubeFill:true,
        note:'sup‖fₙ−0‖ = n/e → ∞（非一致），可 ∫₀¹fₙdx → 1 ≠ 0 = ∫₀¹0dx："移动鼓包"面积守恒、越来越窄越来越高——逐点收敛连"极限与积分交换"都保不住。'},
      mtest:{fn:(n,x)=>{let s=0,pw=x;for(let k=1;k<=n;k++){s+=pw/(k*k);pw*=x;}return s;},xMin:0,xMax:1,yMin:-0.2,yMax:2.15,integ:n=>{let s=0;for(let k=1;k<=n;k++)s+=1/(k*k*(k+1));return s;},limTable:true,tubeFill:true,
        note:'Mₖ = 1/k²，且 Σ1/k² < ∞（Weierstrass M-判别）→ 一致收敛。sup 误差 ≈ Σ_{k>n} 1/k² → 0：n 足够大后整条曲线都钻进 ε-管。'}
    };
    let ucvPreset='seq', ucvLimTab=null;
    function ucvLim(p,x){ if(p.limTable){ if(!ucvLimTab){ ucvLimTab=new Float64Array(421); for(let i=0;i<=420;i++){ let x=i/420, s=0, pw=x; for(let k=1;k<=6000;k++){ s+=pw/(k*k); pw*=x; } ucvLimTab[i]=s; } } const t=Math.max(0,Math.min(420,Math.round(x*420))); return ucvLimTab[t]; } return p.lim(x); }
    function drawUcv(){
      const c=document.getElementById('canvasUcv'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), p=UCV_PRESETS[ucvPreset];
      const n=parseInt(document.getElementById('ucvNSlider').value,10), eps=parseFloat(document.getElementById('ucvEpsSlider').value);
      document.getElementById('ucvNVal').textContent=n; document.getElementById('ucvEpsVal').textContent=eps.toFixed(2);
      ctx.clearRect(0,0,w,h); const pad={l:52,r:24,t:28,b:40};
      const pyMax = ucvPreset==='bump' ? Math.max(12, n/Math.E*1.18) : p.yMax; // 鼓包：纵轴随峰高 n/e 自适应
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,p.xMin,p.xMax,p.yMin,pyMax,0.2,(pyMax-p.yMin)/5);
      // ε-管
      ctx.strokeStyle='#059669'; ctx.setLineDash([6,4]); ctx.lineWidth=1.6;
      if(p.tubeFill){ ctx.beginPath();
        for(let i=0;i<=200;i++){ const x=p.xMin+(p.xMax-p.xMin)*i/200; const yv=ucvLim(p,x)+eps; if(i===0)ctx.moveTo(toX(x),toY(yv)); else ctx.lineTo(toX(x),toY(yv)); }
        for(let i=200;i>=0;i--){ const x=p.xMin+(p.xMax-p.xMin)*i/200; ctx.lineTo(toX(x),toY(ucvLim(p,x)-eps)); }
        ctx.closePath(); ctx.fillStyle='rgba(16,185,129,0.10)'; ctx.fill(); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(toX(0),toY(eps)); ctx.lineTo(toX(1),toY(eps)); ctx.moveTo(toX(0),toY(-eps)); ctx.lineTo(toX(1),toY(-eps)); ctx.stroke(); }
      ctx.setLineDash([]);
      // 极限函数
      strokeSafeCurve(ctx,x=>ucvLim(p,x),p.xMin,p.xMax,p.yMin,p.yMax,toX,toY,'#1e40af',3,500);
      if(ucvPreset==='seq'){ ctx.beginPath(); ctx.arc(toX(1),toY(0),5.5,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle='#1e40af'; ctx.stroke();
        ctx.beginPath(); ctx.arc(toX(1),toY(1),5.5,0,Math.PI*2); ctx.fillStyle='#1e40af'; ctx.fill(); }
      // 幽灵曲线与当前曲线
      [[0.35,'rgba(245,158,11,0.3)'],[0.65,'rgba(245,158,11,0.45)']].forEach(([fr,col])=>{ const nn=Math.max(1,Math.round(n*fr)); strokeSafeCurve(ctx,x=>p.fn(nn,x),p.xMin,p.xMax,p.yMin,pyMax,toX,toY,col,1.8,400); });
      strokeSafeCurve(ctx,x=>p.fn(n,x),p.xMin,p.xMax,p.yMin,pyMax,toX,toY,'#f59e0b',2.8,500);
      // 数值 sup 误差与积分
      let sup=0; for(let i=0;i<=700;i++){ const x=p.xMin+(p.xMax-p.xMin)*i/700; const dv=Math.abs(p.fn(n,x)-ucvLim(p,x)); if(dv>sup)sup=dv; }
      document.getElementById('ucvSup').textContent=sup.toFixed(4); document.getElementById('ucvInt').textContent=p.integ(n).toFixed(4);
      const st=document.getElementById('ucvStatus'); const okv=sup<=eps;
      st.className='status-box '+(okv?'status-success':'status-danger');
      st.innerHTML=`ε = ${eps.toFixed(2)}：`+(okv?`✅ sup 误差 = ${sup.toFixed(4)} ≤ ε —— 当前曲线整体已在管内（这个 n 已经"一致"了）。`:`❌ sup 误差 = ${sup.toFixed(4)} > ε —— 曲线仍有部分在管外（不一致收敛）。`)+`<br>`+p.note;
      document.getElementById('ucvNote').textContent='绿管 = 极限函数 ± ε。一致收敛 ⇔ 存在 N 使 n > N 的所有曲线整体入管；逐点收敛只保证"每个固定的 x 各自进入"。';
    }
    document.getElementById('ucvPreset').addEventListener('change',()=>{ ucvPreset=document.getElementById('ucvPreset').value; document.getElementById('ucvNSlider').value=ucvPreset==='mtest'?60:5; drawUcv(); });
    document.getElementById('ucvNSlider').addEventListener('input',drawUcv);
    document.getElementById('ucvEpsSlider').addEventListener('input',drawUcv);
    drawUcv();


    // ===== 25. Fourier 级数与 Gibbs 现象 =====
    const FR_PRESETS={
      square:{terms:'odd',amp:k=>1/k,tsign:()=>1,fref:null,jump:{at:0,lo:-1,hi:1,win:[0.02,0.62]},yMin:-1.55,yMax:1.55},
      saw:{terms:'all',amp:k=>1/k,tsign:k=>(k%2?1:-1),fref:x=>(x>-Math.PI+1e-9&&x<Math.PI-1e-9)?x/Math.PI:NaN,jump:{at:Math.PI,lo:1,hi:-1,win:[Math.PI-0.62,Math.PI-0.02]},yMin:-1.45,yMax:1.45},
      tri:{terms:'odd',amp:k=>1/(k*k),tsign:()=>1,cosine:true,fref:x=>{ let m=((x+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; return Math.abs(m); },jump:null,yMin:-0.3,yMax:1.9}
    };
    let frPreset='square', frAnimId=null, frAudioCtx=null, frAudioSrc=null;
    function frSeries(p,N,x){ let s=0; for(let k=1;k<=N;k++){ if(p.terms==='odd'&&k%2===0) continue; s+=(p.cosine?Math.cos(k*x):Math.sin(k*x)*p.tsign(k))*p.amp(k); } return p.cosine? Math.PI/2-4*s/Math.PI : (p.terms==='odd'?4*s/Math.PI:2*s/Math.PI); }
    function frUsed(N,p){ return p.terms==='odd'?Math.ceil(N/2):N; }
    function frStopSound(){ if(frAudioSrc){ try{frAudioSrc.stop();}catch(e){} frAudioSrc=null; } const b=document.getElementById('btnFrSound'); if(b)b.textContent='🔊 听谐波叠加'; }
    function drawFourier(){
      const c=document.getElementById('canvasFr'); if(!c||c.clientWidth===0) return;
      const {ctx,w,h}=setupCanvas(c), p=FR_PRESETS[frPreset];
      const N=parseInt(document.getElementById('frNSlider').value,10);
      ctx.clearRect(0,0,w,h); const pad={l:46,r:24,t:28,b:40};
      const XMIN=-Math.PI-0.45, XMAX=Math.PI+0.45;
      const {toX,toY}=drawAxesGrid(ctx,w,h,pad,XMIN,XMAX,p.yMin,p.yMax,Math.PI/2,0.5);
      // 原函数（灰虚线）：方波手工分_BRANCH_避免跳变处被连线
      ctx.setLineDash([6,4]); ctx.strokeStyle='#64748b'; ctx.lineWidth=2.2;
      if(frPreset==='square'){ [[XMIN,0,-1],[0,XMAX,1]].forEach(([a,bv,val])=>{ ctx.beginPath(); ctx.moveTo(toX(Math.max(a,XMIN)),toY(val)); ctx.lineTo(toX(Math.min(bv,XMAX)),toY(val)); ctx.stroke(); }); }
      else strokeSafeCurve(ctx,p.fref,XMIN,XMAX,p.yMin,p.yMax,toX,toY,'#64748b',2.2,700);
      ctx.setLineDash([]);
      // 部分和
      strokeSafeCurve(ctx,x=>frSeries(p,N,x),XMIN,XMAX,p.yMin,p.yMax,toX,toY,'#2563eb',2.6,900);
      // 跳变位置虚线
      if(p.jump){ ctx.strokeStyle='#dc2626'; ctx.setLineDash([4,4]); ctx.lineWidth=1.4;
        [p.jump.at,p.jump.at-2*Math.PI,p.jump.at+2*Math.PI].forEach(ax=>{ if(ax>XMIN&&ax<XMAX){ ctx.beginPath(); ctx.moveTo(toX(ax),pad.t); ctx.lineTo(toX(ax),h-pad.b); ctx.stroke(); } }); ctx.setLineDash([]); }
      // 过冲统计
      const used=frUsed(N,p); document.getElementById('frNVal').textContent=N+'（实际 '+used+' 项）';
      let ratio=null, sup=0, mx=0;
      if(p.jump){ const lv=Math.max(p.jump.lo,p.jump.hi); mx=-Infinity;
        for(let i=0;i<=2400;i++){ const x=p.jump.win[0]+(p.jump.win[1]-p.jump.win[0])*i/2400; const sv=frSeries(p,N,x); if(sv>mx){mx=sv;} }
        ratio=(mx-lv)/Math.abs(p.jump.hi-p.jump.lo); }
      else { for(let i=0;i<=800;i++){ const x=XMIN+(XMAX-XMIN)*i/800; const dv=Math.abs(frSeries(p,N,x)-p.fref(x)); if(dv>sup)sup=dv; } }
      document.getElementById('frOver').textContent=p.jump?`${(ratio*100).toFixed(2)}%`:sup.toFixed(4);
      // 跳变右侧放大镜
      if(p.jump){ const bw=Math.min(340,Math.max(260,w*0.24)), bh=172, ox=w-pad.r-bw-10, oy=pad.t+8;
        const zx0=p.jump.win[0], zx1=p.jump.win[1], lv=Math.max(p.jump.lo,p.jump.hi), jh=Math.abs(p.jump.hi-p.jump.lo);
        const zy0=lv-0.05, zy1=lv+0.30;
        ctx.save(); ctx.fillStyle='rgba(255,255,255,0.96)'; ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.rect(ox,oy,bw,bh); ctx.fill(); ctx.stroke();
        const zx=v=>ox+8+(v-zx0)/(zx1-zx0)*(bw-16), zy=v=>oy+22+(1-(v-zy0)/(zy1-zy0))*(bh-30);
        ctx.beginPath(); ctx.rect(ox+2,oy+2,bw-4,bh-4); ctx.clip();
        ctx.strokeStyle='#64748b'; ctx.setLineDash([4,3]); ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(ox+2,zy(lv)); ctx.lineTo(ox+bw-2,zy(lv)); ctx.stroke();
        const gv=lv+0.0895*jh; ctx.strokeStyle='#dc2626'; ctx.beginPath(); ctx.moveTo(ox+2,zy(gv)); ctx.lineTo(ox+bw-2,zy(gv)); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.strokeStyle='#2563eb'; ctx.lineWidth=2;
        mx=-Infinity; let xmAt=zx0;
        for(let i=0;i<=500;i++){ const x=zx0+(zx1-zx0)*i/500, sv=frSeries(p,N,x); if(sv>mx){mx=sv;xmAt=x;} if(i===0)ctx.moveTo(zx(x),zy(sv)); else ctx.lineTo(zx(x),zy(sv)); }
        ctx.stroke();
        ctx.beginPath(); ctx.arc(zx(xmAt),zy(mx),4.5,0,Math.PI*2); ctx.fillStyle='#f59e0b'; ctx.fill();
        ctx.restore();
        ctx.fillStyle='#0f172a'; ctx.font='bold 12px sans-serif'; ctx.textAlign='left';
        ctx.fillText(`跳变右侧放大：峰值 ≈ ${mx.toFixed(3)}，理论 Gibbs 峰 ${(lv+0.0895*jh).toFixed(3)}`,ox+8,oy+16);
      }
      const st=document.getElementById('frStatus');
      if(p.jump){ st.className='status-box status-warn';
        st.innerHTML=`N = ${used} 个谐波：实测过冲 ${(ratio*100).toFixed(2)}% × 跳高，理论极限 <strong>8.95%</strong>。峰随 N 变窄变陡，但峰高永远 ≈ 跳变高水平 + 跳高×8.95% —— 不随 N 消失（Gibbs 现象）。`; }
      else { st.className='status-box status-success';
        st.innerHTML=`N = ${used} 个谐波：最大偏差 ${sup.toFixed(4)} → 0。函数连续 ⇒ 部分和一致收敛，没有 Gibbs 过冲——切到方波对比。`; }
    }
    document.getElementById('frNSlider').addEventListener('input',()=>{ if(frAnimId){cancelAnimationFrame(frAnimId);frAnimId=null;document.getElementById('btnFrPlay').textContent='▶ 动画 N：1 → 49';} drawFourier(); });
    document.getElementById('frPreset').addEventListener('change',()=>{ frPreset=document.getElementById('frPreset').value; frStopSound(); drawFourier(); });
    document.getElementById('btnFrPlay').addEventListener('click',()=>{
      if(frAnimId){ cancelAnimationFrame(frAnimId); frAnimId=null; document.getElementById('btnFrPlay').textContent='▶ 动画 N：1 → 49'; return; }
      const sl=document.getElementById('frNSlider'); if(parseInt(sl.value,10)>=49)sl.value=1;
      document.getElementById('btnFrPlay').textContent='⏸ 暂停';
      (function step(){ const v=parseInt(sl.value,10)+2; if(v>49){ sl.value=49; drawFourier(); frAnimId=null; document.getElementById('btnFrPlay').textContent='▶ 动画 N：1 → 49'; return; } sl.value=v; drawFourier(); frAnimId=requestAnimationFrame(step); })();
    });
    document.getElementById('btnFrSound').addEventListener('click',()=>{
      if(frAudioSrc){ frStopSound(); return; }
      try{
        frAudioCtx=frAudioCtx||new (window.AudioContext||window.webkitAudioContext)();
        const p=FR_PRESETS[frPreset], N=parseInt(document.getElementById('frNSlider').value,10);
        const sr=frAudioCtx.sampleRate, dur=2, f0=220;
        const buf=frAudioCtx.createBuffer(1,Math.round(sr*dur),sr), ch=buf.getChannelData(0);
        let norm=0; for(let k=1;k<=N;k++){ if(p.terms==='odd'&&k%2===0)continue; norm+=p.amp(k); }
        for(let i=0;i<ch.length;i++){ const t=i/sr, wv=2*Math.PI*f0*t; let s=0;
          for(let k=1;k<=N;k++){ if(p.terms==='odd'&&k%2===0)continue; s+=(p.cosine?Math.cos(wv*k):Math.sin(wv*k)*p.tsign(k))*p.amp(k); }
          ch[i]=0.22*s/norm; }
        const src=frAudioCtx.createBufferSource(); src.buffer=buf; src.connect(frAudioCtx.destination);
        src.onended=()=>{ frAudioSrc=null; const b=document.getElementById('btnFrSound'); if(b)b.textContent='🔊 听谐波叠加'; };
        src.start(); frAudioSrc=null; // headless/自动结束场景下不持有引用也行
        frAudioSrc=src;
        document.getElementById('btnFrSound').textContent='⏹ 停止';
      }catch(e){ const st=document.getElementById('frStatus'); st.className='status-box status-warn'; st.innerHTML='⚠️ 当前环境不支持 Web Audio（不影响图形演示）。'; }
    });
    drawFourier();

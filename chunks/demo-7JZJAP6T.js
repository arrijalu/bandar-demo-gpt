import"./chunk-L72EZ7PG.js";var $=[[1,"KOL Rental","+40% capacity now",800,.4,0],[2,"Promo Blast","+60% capacity now",1200,.6,0],[3,"Buzzer Army","+30% capacity now",600,.3,0],[4,"Rumor Wire","+50% capacity next round",1e3,0,.5],[5,"Research Desk","+20% capacity, compounding",900,.2,.2],[6,"Market Theatre","+20% now, +30% next",1600,.2,.3]],n=g=>Math.round(g).toLocaleString("en-US");function O(g){document.getElementById("bandar-demo")?.remove();let R=(Math.random()-.42)*.035,s=[100];for(let t=0;t<8;t++)s.push(+(s[t]*(1+R+(Math.random()-.5)*.11)).toFixed(2));let d=1,l=2e5,m=0,w=0,E=0,z=0,h=2e5,k=90,M=null,r=new Set,f=[],p=document.createElement("div");p.id="bandar-demo",p.setAttribute("role","dialog"),p.setAttribute("aria-modal","true"),p.setAttribute("aria-label","Be a Whale demo \u2014 no wallet needed"),p.innerHTML=`
  <style>
    #bandar-demo{position:fixed;inset:0;z-index:95;overflow-y:auto;
      background:linear-gradient(180deg,#7fd4e8,#17506a 55%,#0e3446);padding:14px}
    .dm-shell{max-width:860px;margin:auto;background:#fdf6e3;border:4px solid #0d2f42;
      border-radius:24px;box-shadow:0 10px 0 #0a2738;padding:18px;color:#172014}
    .dm-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
    .dm-badge{background:#e8590c;color:#fff;font-weight:950;letter-spacing:1.5px;
      border-radius:999px;padding:5px 14px;font-size:12px}
    .dm-close{border:3px solid #0d2f42;background:#fff;border-radius:12px;
      font-weight:900;padding:7px 14px;cursor:pointer}
    .dm-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}
    .dm-stat{background:#fff;border:3px solid #0d2f42;border-radius:14px;padding:8px 10px}
    .dm-stat span{display:block;font-size:10px;font-weight:850;letter-spacing:1px;color:#3d5a48}
    .dm-stat b{font-size:19px;font-variant-numeric:tabular-nums}
    .dm-tools{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}
    .dm-tool{border:3px solid #0d2f42;border-radius:14px;background:#fff;padding:8px;
      text-align:left;cursor:pointer;font:inherit}
    .dm-tool img{height:40px;display:block;margin:auto}
    .dm-tool strong{font-size:12px;display:block;text-align:center}
    .dm-tool small{display:block;text-align:center;color:#3d5a48;font-size:10.5px}
    .dm-tool[aria-pressed="true"]{background:#ceef78;box-shadow:0 4px 0 #0d2f42}
    .dm-act{width:100%;border:0;border-radius:16px;background:#51cf66;color:#0d2f42;
      font-size:19px;font-weight:950;padding:16px;cursor:pointer;box-shadow:0 6px 0 #2b8a3e}
    .dm-bell{width:100%;margin-top:8px;border:3px solid #0d2f42;border-radius:16px;
      background:#ffd166;font-size:16px;font-weight:950;padding:13px;cursor:pointer}
    .dm-log{font-size:12.5px;background:#0d2f4212;border-radius:12px;padding:10px 12px;
      max-height:130px;overflow-y:auto;margin-top:10px;line-height:1.55}
    .dm-dial{width:100%;height:40px;accent-color:#e8590c}
    @media(max-width:640px){.dm-stats{grid-template-columns:1fr 1fr}
      .dm-tools{grid-template-columns:1fr 1fr}.dm-shell{padding:12px}}
  </style>
  <div class="dm-shell">
    <div class="dm-head">
      <span class="dm-badge">\u{1F3AE} DEMO \u2014 NO WALLET \xB7 SIMULATED</span>
      <strong id="dm-round">Round 1 / 8</strong>
      <span id="dm-timer" style="font-weight:950"></span>
      <button class="dm-close" type="button" id="dm-close">\u2715 Exit demo</button>
    </div>
    <p style="margin:8px 0 0;font-size:13.5px">Same rules, fake money: 200,000 start,
      sealed simulated tape, tools raise your <b>exit capacity</b> (never the price),
      leftover inventory settles at <b>75%</b>. Nothing here is on-chain.</p>
    <svg id="dm-chart" viewBox="0 0 800 190" style="width:100%;background:#0d2f42;border-radius:16px;margin-top:10px" role="img" aria-label="Demo chart"></svg>
    <div class="dm-stats">
      <div class="dm-stat"><span>CASH</span><b id="dm-cash"></b></div>
      <div class="dm-stat"><span>INVENTORY</span><b id="dm-inv"></b></div>
      <div class="dm-stat"><span>EQUITY @ CLOSE</span><b id="dm-eq"></b></div>
      <div class="dm-stat"><span>SIM RIVAL</span><b id="dm-rival"></b></div>
    </div>
    <label style="font-weight:900;font-size:13px">Trade dial \u2014 <output id="dm-dial-out"></output></label>
    <input class="dm-dial" id="dm-dial" type="range" min="0" max="2000" step="25" value="1000"
      aria-label="Demo trade dial: 0 full sell, 1000 hold, 2000 full buy">
    <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:900">
      <span>SELL</span><span>HOLD</span><span>BUY</span></div>
    <div class="dm-tools" id="dm-tools"></div>
    <button class="dm-act" type="button" id="dm-act">ACT \u2192</button>
    <button class="dm-bell" type="button" id="dm-bell">\u{1F514} Ring the bell \u2014 close round</button>
    <div class="dm-log" id="dm-log" aria-live="polite"></div>
    <div id="dm-final"></div>
  </div>`,document.body.append(p),document.body.style.overflow="hidden";let a=t=>p.querySelector(`#${t}`),S=()=>{clearInterval(M),p.remove(),document.body.style.overflow=""};a("dm-close").onclick=S;let T=a("dm-tools");for(let[t,o,i,x]of $){let e=document.createElement("button");e.className="dm-tool",e.type="button",e.setAttribute("aria-pressed","false"),e.innerHTML=`<img src="assets3d/tool-${t}.webp" alt="" loading="lazy">
      <strong>${o}</strong><small>${i} \xB7 fee ${n(x)}</small>`,e.onclick=()=>{r.has(t)?r.delete(t):r.add(t),e.setAttribute("aria-pressed",String(r.has(t)))},T.append(e)}function y(){let t=E+z;for(let o of r)t+=$[o-1][4];return Math.round(400*(1+t))}function u(){let t=s[d-1];a("dm-round").textContent=d>8?"Mirror \u2014 tape open":`Round ${d} / 8 \xB7 close ${t}`,a("dm-cash").textContent=n(l),a("dm-inv").textContent=`${n(m)} u`,a("dm-eq").textContent=n(l+m*t),a("dm-rival").textContent=n(h),a("dm-timer").textContent=d<=8?`\u23F1 ${k}s`:"";let o=s.slice(0,Math.min(d,9)),i=Math.min(...s)*.97,x=Math.max(...s)*1.03,e=c=>40+c*(720/8),b=c=>165-(c-i)/(x-i)*140;a("dm-chart").innerHTML=`<polyline fill="none" stroke="#ceef78" stroke-width="4" stroke-linejoin="round"
         points="${o.map((c,v)=>`${e(v)},${b(c)}`).join(" ")}"/>`+o.map((c,v)=>`<circle cx="${e(v)}" cy="${b(c)}" r="6" fill="#ffd166"/>
        <text x="${e(v)}" y="${b(c)-12}" fill="#fff" font-size="13" font-weight="800"
          text-anchor="middle">${c}</text>`).join("")+(d<=8?`<text x="${e(d)}" y="100" fill="#a6b6a8" font-size="14"
        font-weight="800" text-anchor="middle">SEALED \u2192</text>`:""),a("dm-log").innerHTML=f.slice(-8).join("<br>")||"Buy low, stack tools, distribute into retail before the bell. Sell capacity now: "+y()+"u.";let L=Number(a("dm-dial").value)-1e3;a("dm-dial-out").textContent=`${L<0?"SELL":L>0?"BUY":"HOLD"} ${n(Math.abs(L))}u @ ${t} \xB7 exit capacity ${y()}u`}a("dm-dial").oninput=u,a("dm-act").onclick=()=>{if(d>8)return;let t=s[d-1],o=[...r].reduce((e,b)=>e+$[b-1][3],0);if(o>l){f.push("\u26A0\uFE0F Not enough cash for those tool fees."),u();return}l-=o,w+=r.size*40;let i=Number(a("dm-dial").value)-1e3;if(i>0){let e=Math.min(i,Math.floor(l/t));l-=e*t,m+=e,f.push(`R${d}: BUY ${n(e)}u @ ${t}${o?` \xB7 tool fees ${n(o)}`:""}`)}else if(i<0){let e=Math.min(-i,m,y());l+=e*t,m-=e,f.push(`R${d}: SELL ${n(e)}u @ ${t} (capacity ${y()}u)${o?` \xB7 fees ${n(o)}`:""}`+(e<-i?" \u2014 capacity capped your exit!":""))}else f.push(`R${d}: HOLD${o?` \xB7 tool fees ${n(o)}`:""}`);let x=0;for(let e of r)x+=$[e-1][5],e===5&&(z+=.1);E=x,r.clear(),T.querySelectorAll(".dm-tool").forEach(e=>e.setAttribute("aria-pressed","false")),u()};function A(){if(d>8)return;let t=s[d-1],o=s[d];if(h=Math.round(h*(1+(o/t-1)*.6+(Math.random()-.52)*.02)),f.push(`\u{1F514} Round ${d} close: ${t} \u2192 <b>${o}</b> (${o>=t?"+":""}${((o/t-1)*100).toFixed(1)}%)`),d+=1,k=90,w=Math.max(0,w-60),d>8)return C();u()}a("dm-bell").onclick=A,M=setInterval(()=>{d<=8&&--k<=0?A():u()},1e3);function C(){clearInterval(M);let t=s[8],o=Math.round(l+m*t*.75),i=o-2e5;a("dm-act").disabled=a("dm-bell").disabled=!0,a("dm-final").innerHTML=`
      <div style="text-align:center;background:#0d2f42;color:#fff;border-radius:18px;padding:18px;margin-top:12px">
        <div style="letter-spacing:2px;font-size:11px;font-weight:900">DEMO SETTLEMENT \xB7 TAPE OPEN</div>
        <div style="font-size:42px;font-weight:950">${n(o)}</div>
        <div style="color:${i>=0?"#51cf66":"#ff8787"};font-weight:900">
          ${i>=0?"+":""}${n(i)} vs 200,000 \xB7 sim rival ${n(h)}</div>
        <div style="font-size:12.5px;opacity:.85;margin:6px 0">Cash ${n(l)} + inventory
          ${n(m)}u \xD7 final close ${t} \xD7 75% (anti-hoarding haircut)<br>
          Tape: ${s.join(" \u2192 ")}</div>
        <button class="dm-bell" type="button" id="dm-again">\u21BB Play demo again</button>
        <button class="dm-act" type="button" id="dm-real" style="margin-top:8px">
          Connect wallet \u2014 play ranked for real \u2192</button>
      </div>`,a("dm-again").onclick=()=>O(g),a("dm-real").onclick=()=>{S(),g?.()},u()}u()}export{O as openDemo};

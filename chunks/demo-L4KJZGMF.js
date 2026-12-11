import"./chunk-L72EZ7PG.js";var w=[[1,"KOL Rental","+40% capacity now",800,.4,0],[2,"Promo Blast","+60% capacity now",1200,.6,0],[3,"Buzzer Army","+30% capacity now",600,.3,0],[4,"Rumor Wire","+50% capacity next round",1e3,0,.5],[5,"Research Desk","+20% capacity, compounding",900,.2,.2],[6,"Market Theatre","+20% now, +30% next",1600,.2,.3]],n=k=>Math.round(k).toLocaleString("en-US");function P(k){document.getElementById("bandar-demo")?.remove();let j=(Math.random()-.42)*.035,r=[100];for(let t=0;t<8;t++)r.push(+(r[t]*(1+j+(Math.random()-.5)*.11)).toFixed(2));let i=1,l=2e5,c=0,A=0,R=0,B=0,v=0,L=0,O=t=>t===5?180:120,M=2e5,E=O(1),C=null,D=null,u=new Set,h=[],f=document.createElement("div");f.id="bandar-demo",f.setAttribute("role","dialog"),f.setAttribute("aria-modal","true"),f.setAttribute("aria-label","Be a Whale demo \u2014 no wallet needed"),f.innerHTML=`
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
    .dm-stats{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}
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
    .dm-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%) translateY(16px);
      z-index:99;background:#0d2f42;color:#fff;border:3px solid #ceef78;border-radius:16px;
      padding:13px 20px;font-weight:900;font-size:14.5px;opacity:0;pointer-events:none;
      transition:opacity .25s,transform .25s;box-shadow:0 14px 40px #000a;max-width:92vw;text-align:center}
    .dm-toast.show{opacity:1;transform:translateX(-50%)}
    .dm-warn{font-weight:900;font-size:13px;color:#b23a1d;min-height:18px;margin:4px 0}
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
      leftover inventory settles at <b>75%</b> this season (95% next season).
      Rounds run <b>120s</b> (round 5 nerve: <b>180s</b>). Nothing here is on-chain.</p>
    <svg id="dm-chart" viewBox="0 0 800 190" style="width:100%;background:#0d2f42;border-radius:16px;margin-top:10px" role="img" aria-label="Demo chart"></svg>
    <div class="dm-stats">
      <div class="dm-stat"><span>CASH</span><b id="dm-cash"></b></div>
      <div class="dm-stat"><span>INVENTORY</span><b id="dm-inv"></b></div>
      <div class="dm-stat"><span>EQUITY @ CLOSE (GROSS)</span><b id="dm-eq"></b></div>
      <div class="dm-stat"><span>SETTLEMENT EQUITY \xB7 75% MARK</span><b id="dm-eq-settle"></b></div>
      <div class="dm-stat"><span>SIM RIVAL</span><b id="dm-rival"></b></div>
    </div>
    <label style="font-weight:900;font-size:13px">Trade dial \u2014 <output id="dm-dial-out"></output></label>
    <input class="dm-dial" id="dm-dial" type="range" min="0" max="2000" step="25" value="1000"
      aria-label="Demo trade dial: 0 full sell, 1000 hold, 2000 full buy">
    <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:900">
      <span>SELL</span><span>HOLD</span><span>BUY</span></div>
    <div class="dm-warn" id="dm-warn" role="alert"></div>
    <div class="dm-tools" id="dm-tools"></div>
    <button class="dm-act" type="button" id="dm-act">ACT \u2192</button>
    <button class="dm-bell" type="button" id="dm-bell">\u{1F514} Ring the bell \u2014 close round</button>
    <div class="dm-log" id="dm-log" aria-live="polite"></div>
    <div id="dm-final"></div>
  </div>`,document.body.append(f),document.body.style.overflow="hidden";let a=t=>f.querySelector(`#${t}`),H=()=>{clearInterval(C),f.remove(),document.body.style.overflow=""};a("dm-close").onclick=H;let I=a("dm-tools");for(let[t,e,d,x]of w){let s=document.createElement("button");s.className="dm-tool",s.type="button",s.setAttribute("aria-pressed","false"),s.innerHTML=`<img src="assets3d/tool-${t}.webp" alt="" loading="lazy">
      <strong>${e}</strong><small>${d} \xB7 fee ${n(x)}</small>`,s.onclick=()=>{u.has(t)?u.delete(t):u.add(t),s.setAttribute("aria-pressed",String(u.has(t))),p()},I.append(s)}function q(){let t=R+B+L;for(let e of u)t+=w[e-1][4];return Math.round(400*(1+t))}let S=()=>Math.max(0,q()-v),N=()=>[...u].reduce((t,e)=>t+w[e-1][3],0);function Y(){let t=r[i-1],e=Number(a("dm-dial").value)-1e3;return e>0?Math.min(e,Math.max(0,Math.floor((l-N())/t))):e<0?Math.min(-e,c,S()):0}function g(t){let e=T;e.textContent=t,e.classList.add("show"),clearTimeout(D),D=setTimeout(()=>e.classList.remove("show"),5200)}let T=document.createElement("div");T.className="dm-toast",T.setAttribute("role","status"),f.append(T);function p(){let t=r[i-1];a("dm-round").textContent=i>8?"Mirror \u2014 tape open":`Round ${i} / 8 \xB7 close ${t}`,a("dm-cash").textContent=n(l),a("dm-inv").textContent=`${n(c)} u`,a("dm-eq").textContent=n(l+c*t),a("dm-eq-settle").textContent=n(l+c*t*.75),a("dm-rival").textContent=n(M),a("dm-timer").textContent=i<=8?`\u23F1 ${Math.floor(E/60)}:${String(E%60).padStart(2,"0")}`:"";let e=r.slice(0,Math.min(i,9)),d=Math.min(...r)*.97,x=Math.max(...r)*1.03,s=m=>40+m*(720/8),y=m=>165-(m-d)/(x-d)*140;a("dm-chart").innerHTML=`<polyline fill="none" stroke="#ceef78" stroke-width="4" stroke-linejoin="round"
         points="${e.map((m,z)=>`${s(z)},${y(m)}`).join(" ")}"/>`+e.map((m,z)=>`<circle cx="${s(z)}" cy="${y(m)}" r="6" fill="#ffd166"/>
        <text x="${s(z)}" y="${y(m)-12}" fill="#fff" font-size="13" font-weight="800"
          text-anchor="middle">${m}</text>`).join("")+(i<=8?`<text x="${s(i)}" y="100" fill="#a6b6a8" font-size="14"
        font-weight="800" text-anchor="middle">SEALED \u2192</text>`:""),a("dm-log").innerHTML=h.slice(-8).join("<br>")||"Buy low, stack tools, distribute into retail before the bell. Sell capacity left this round: "+S()+"u.",a("dm-log").scrollTop=a("dm-log").scrollHeight;let o=Number(a("dm-dial").value)-1e3,b=Y(),$=N();a("dm-dial-out").textContent=o===0?`HOLD @ ${t} \xB7 sell capacity left ${n(S())}u this round`:`${o<0?"SELL":"BUY"} ${n(Math.abs(o))}u @ ${t} \xB7 expected fill ${n(b)}u`+(o<0?` (capacity left ${n(S())}u \xB7 sold ${n(v)}u this round \xB7 inv ${n(c)}u)`:b<o?" (cash caps the fill)":""),a("dm-warn").textContent=o>0&&b===0?"\u26A0\uFE0F No cash to buy \u2014 this BUY would fill 0u. Sell first or dial to HOLD.":o<0&&c===0?"\u26A0\uFE0F No inventory to sell \u2014 this SELL would fill 0u. Buy first.":o<0&&b===0?"\u26A0\uFE0F Round sell capacity spent \u2014 boost it with a tool or wait for next round.":o<0&&$>l?`Tool fees ${n($)} come out of your sell proceeds (cash ${n(l)}).`:o!==0&&b<Math.abs(o)?`\u26A0\uFE0F Only ${n(b)}u of ${n(Math.abs(o))}u will fill.`:""}a("dm-dial").oninput=p,a("dm-act").onclick=()=>{if(i>8)return;let t=r[i-1],e=N(),d=Number(a("dm-dial").value)-1e3,x=Y();if(d>0&&x===0){g("\u26A0\uFE0F BUY blocked \u2014 no cash, it would fill 0u. Sell first."),h.push("\u26A0\uFE0F BUY blocked: cash too low, fill would be 0u."),p();return}if(d<0&&c===0){g("\u26A0\uFE0F SELL blocked \u2014 no inventory, it would fill 0u."),h.push("\u26A0\uFE0F SELL blocked: no inventory."),p();return}if(d<0&&x===0){g("\u26A0\uFE0F SELL blocked \u2014 round sell capacity spent. Add a tool or wait."),h.push("\u26A0\uFE0F SELL blocked: round capacity spent."),p();return}if(d>=0&&e>l){g("\u26A0\uFE0F Not enough cash for those tool fees."),h.push("\u26A0\uFE0F Not enough cash for those tool fees."),p();return}A+=u.size*40;for(let o of u)L+=w[o-1][4];let s;if(d>0){l-=e;let o=x;l-=o*t,c+=o,s=`R${i}: BUY ${n(o)}u @ ${t}${e?` \xB7 tool fees ${n(e)}`:""}`+(o<d?` \u2014 cash capped your fill (wanted ${n(d)}u)`:"")}else if(d<0){let o=x,b=l,$=o*t;l+=$-Math.min(e,l+$),c-=o,v+=o;let m=Math.max(0,Math.round(400*(1+R+B+L))-v);s=`R${i}: SELL ${n(o)}u @ ${t} (capacity left ${n(m)}u)${e?` \xB7 fees ${n(e)}${e>b?" from proceeds":""}`:""}`+(o<-d?" \u2014 capacity/inventory capped your exit!":"")}else l-=e,s=`R${i}: HOLD${e?` \xB7 tool fees ${n(e)}`:""}`;h.push(s),g(`\u2705 ${s} \xB7 cash ${n(l)} \xB7 inv ${n(c)}u`);let y=0;for(let o of u)y+=w[o-1][5],o===5&&(B+=.1);R=y,u.clear(),I.querySelectorAll(".dm-tool").forEach(o=>o.setAttribute("aria-pressed","false")),p()};function U(){if(i>8)return;let t=r[i-1],e=r[i];if(M=Math.round(M*(1+(e/t-1)*.6+(Math.random()-.52)*.02)),h.push(`\u{1F514} Round ${i} close: ${t} \u2192 <b>${e}</b> (${e>=t?"+":""}${((e/t-1)*100).toFixed(1)}%)`),g(`\u{1F514} Round ${i} close ${t} \u2192 ${e}`),i+=1,E=O(Math.min(i,8)),v=0,L=0,A=Math.max(0,A-60),i>8)return F();p()}a("dm-bell").onclick=U,C=setInterval(()=>{i<=8&&--E<=0?U():p()},1e3);function F(){clearInterval(C);let t=r[8],e=Math.round(l+c*t*.75),d=e-2e5;a("dm-act").disabled=a("dm-bell").disabled=!0,a("dm-final").innerHTML=`
      <div style="text-align:center;background:#0d2f42;color:#fff;border-radius:18px;padding:18px;margin-top:12px">
        <div style="letter-spacing:2px;font-size:11px;font-weight:900">DEMO SETTLEMENT \xB7 TAPE OPEN</div>
        <div style="font-size:42px;font-weight:950">${n(e)}</div>
        <div style="color:${d>=0?"#51cf66":"#ff8787"};font-weight:900">
          ${d>=0?"+":""}${n(d)} vs 200,000 \xB7 sim rival ${n(M)}</div>
        <div style="font-size:12.5px;opacity:.85;margin:6px 0">Cash ${n(l)} + inventory
          ${n(c)}u \xD7 final close ${t} \xD7 75% (anti-hoarding haircut)<br>
          Tape: ${r.join(" \u2192 ")}</div>
        <button class="dm-bell" type="button" id="dm-again">\u21BB Play demo again</button>
        <button class="dm-act" type="button" id="dm-real" style="margin-top:8px">
          Connect wallet \u2014 play ranked for real \u2192</button>
      </div>`,a("dm-final").scrollIntoView({behavior:"smooth",block:"center"}),a("dm-again").onclick=()=>P(k),a("dm-real").onclick=()=>{H(),k?.()},p()}p()}export{P as openDemo};

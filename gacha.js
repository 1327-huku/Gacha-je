/* ---------- サウンド ---------- */
let AC=null;
function tone(f,t,d,type,v){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type||"square";o.frequency.value=f;g.gain.setValueAtTime(v||.06,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t+d);o.connect(g);g.connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+d+.02)}catch(e){}}
function sfx(k){if(!S.snd)return;const sc={buy:[660,880],shake:[110,90,110],N:[440],R:[523,659],SR:[523,659,784],SSR:[523,659,784,1047],UR:[392,523,659,784,1047,1319]}[k]||[440];sc.forEach((f,i)=>tone(f,i*(k==="shake"?.18:.09),.16,k==="shake"?"triangle":"square",k==="shake"?.12:.05))}
/* ---------- バナー ---------- */
const BANNERS=[
 {n:"歴代ミーム殿堂",d:"全"+ITEMS.length+"種が出る。UR「ミーム神」の出現率UP。",f:()=>true,c:["#ffe14a","#ff9f1c"],feat:"ミーム神（The Meme God）",tag:"ピックアップ"},
 {n:"令和ブレインロット",d:"2019年以降の新しいミームだけが出る。",f:i=>i.year>=2019,c:["#3de1ff","#7cf29a"],feat:"Italian Brainrot",tag:"新作"},
 {n:"平成ネット黎明",d:"2015年までの懐かしい定番ミーム。",f:i=>i.year<=2015,c:["#ff8bd1","#b57bff"],feat:"Nyan Cat",tag:"懐かし"},
 {n:"猫ミーム大集合",d:"出てくるのは猫だけ。猫は強い。",f:i=>i.cat==="猫",c:["#ffb347","#ff5470"],feat:"Cat Vibing",tag:"猫"},
 {n:"ギリギリ・グレー",d:"炎上、黒歴史、ネットの闇。ギリギリ攻めるネタだけ。",f:i=>i.cat==="グレー",c:["#7a7f99","#ff5470"],feat:"闇鍋ミーム",tag:"グレー"},
 {n:"日本発ミーム",d:"2ちゃんからSNSまで、日本のネタ。",f:i=>i.cat==="日本",c:["#ff5470","#ffe14a"],feat:"全人類の「草」",tag:"国内"}
];
const bPool=(b,r)=>ITEMS.filter(i=>i.r===r&&b.f(i));
function renderBanners(){
  $("#banners").innerHTML=BANNERS.map((b,k)=>{const ft=ITEMS.find(i=>i.name===b.feat)||ITEMS[0];return`<button class="banner" aria-pressed="${S.bn===k}" data-k="${k}" style="background:linear-gradient(135deg,${b.c[0]},${b.c[1]})"><span class="tag">${b.tag}</span><h3>${b.n}<br>ガチャ</h3><p>${b.d}</p><span class="art">${memeArt(ft.raw,ft.id)}</span></button>`}).join("");
  renderPity();
}
$("#banners").addEventListener("click",e=>{const b=e.target.closest(".banner");if(b){S.bn=+b.dataset.k;save();document.querySelectorAll(".banner").forEach(x=>x.setAttribute("aria-pressed",x.dataset.k==b.dataset.k));renderPity()}});
function renderPity(){
  const b=BANNERS[S.bn],n=ITEMS.filter(b.f).length,have=ITEMS.filter(i=>b.f(i)&&S.own[i.id]).length;
  $("#pity").innerHTML=`<div class="row"><span>UR確定まで あと <b>${80-S.pUR}</b> 回</span><span>SSR以上確定まで あと <b>${30-S.pSSR}</b> 回</span></div><div class="bar"><i style="width:${S.pUR/80*100}%"></i></div>`;
  $("#rates").innerHTML=RK.map(r=>`<span style="color:var(--r${r})">${r} ${RATE[r]}%</span>`).join("");
  $("#bhint").textContent=`このガチャの収集: ${have} / ${n}種　累計${fmt(S.pulls)}回`;
}
/* ---------- 抽選 ---------- */
function rollRarity(){let x=Math.random()*100,a=0;for(const r of ["UR","SSR","SR","R","N"]){a+=RATE[r];if(x<a)return r}return "N"}
function pick(b,r){
  let k=RK.indexOf(r);
  while(k>=0&&!bPool(b,RK[k]).length)k--;
  if(k<0){k=RK.indexOf(r);while(!bPool(b,RK[k]).length)k++}
  const pool=bPool(b,RK[k]),ft=pool.find(i=>i.name===b.feat);
  return(ft&&Math.random()<.5)?ft:pool[Math.floor(Math.random()*pool.length)];
}
function onePull(b,forceSR){
  let r=rollRarity();
  if(S.pUR>=79)r="UR";else if(S.pSSR>=29&&RK.indexOf(r)<3)r="SSR";else if(forceSR&&RK.indexOf(r)<2)r="SR";
  const it=pick(b,r);
  S.pulls++;S.pSSR++;S.pUR++;
  if(it.r==="SSR"||it.r==="UR")S.pSSR=0;
  if(it.r==="UR")S.pUR=0;
  const isNew=!S.own[it.id];S.own[it.id]=(S.own[it.id]||0)+1;
  const refund=isNew?0:REFUND[it.r];S.coins+=refund;
  return{it,isNew,refund};
}
function runPull(n){
  if(busy)return;
  const cost=n===1?160:1600;if(S.coins<cost){toast("コインが足りません");go("shop");return}
  busy=true;const b=BANNERS[S.bn];S.coins-=cost;
  const res=[];for(let i=0;i<n;i++){const hasHi=res.some(x=>RK.indexOf(x.it.r)>=2);res.push(onePull(b,n===10&&i===9&&!hasHi))}
  save();setCoins();renderPity();
  const best=res.reduce((m,x)=>Math.max(m,RK.indexOf(x.it.r)),0);
  try{intro(res,RK[best])}catch(err){closeFx()}
}
/* ---------- 演出 ---------- */
const CAPC={N:"#e8e6f5",R:"#3de1ff",SR:"#b57bff",SSR:"#ffc933",UR:"url(#urg)"};
function capsuleSVG(top){return`<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="urg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5470"/><stop offset=".35" stop-color="#ffe14a"/><stop offset=".65" stop-color="#3de1ff"/><stop offset="1" stop-color="#b57bff"/></linearGradient></defs><circle cx="60" cy="60" r="52" fill="#f6f2e8" stroke="#1b1630" stroke-width="5"/><path d="M8 60a52 52 0 0 1 104 0z" fill="${top}" stroke="#1b1630" stroke-width="5" stroke-linejoin="round"/><rect x="8" y="55" width="104" height="10" fill="#1b1630"/><ellipse cx="36" cy="32" rx="14" ry="7" fill="#fff" opacity=".6" transform="rotate(-30 36 32)"/><text x="60" y="94" font-size="26" font-weight="900" text-anchor="middle" fill="#1b1630" font-family="Dela Gothic One,sans-serif">?</text></svg>`}
$("#mcap").innerHTML=capsuleSVG("#ffe14a");
const fx=$("#fx");
let busy=false;
function closeFx(){busy=false;fx.classList.remove("on");fx.innerHTML="";setCoins()}
function intro(res,best){
  fx.className="on";fx.style.setProperty("--rc","var(--r"+best+")");
  fx.innerHTML=`<div class="stage"><div class="burst"></div><div class="capsule shake" style="width:170px;height:170px;position:relative">${capsuleSVG(CAPC[best])}</div><div class="fxhint">ガチャ中…</div><div class="flash" id="fl"></div></div>`;
  sfx("shake");
  setTimeout(()=>{const f=$("#fl");if(f)f.classList.add("go");sfx(best)},1500);
  setTimeout(()=>show(res,0),1750);
}
function confetti(){const e=["✨","🎉","⭐","🌈","💎"];for(let i=0;i<22;i++){const s=document.createElement("span");s.className="confetti";s.textContent=e[i%5];s.style.left=Math.random()*100+"%";s.style.animationDuration=(1.6+Math.random()*1.6)+"s";s.style.animationDelay=Math.random()*.5+"s";fx.appendChild(s)}}
function show(res,k){
  const x=res[k],it=x.it,hi=RK.indexOf(it.r)>=3;
  fx.style.setProperty("--rc","var(--r"+it.r+")");
  const last=k===res.length-1;
  fx.innerHTML=`<div class="stage" id="stg"><div class="burst"></div>${res.length>1?`<button class="chip" id="skip" style="position:absolute;top:14px;right:14px;z-index:3">スキップ</button><div class="hint" style="position:absolute;top:20px;left:16px">${k+1} / ${res.length}</div>`:""}<div class="card r-${it.r} ${it.r==="UR"?"ur":""} ${RK.indexOf(it.r)>=2?"shine":""}"><span class="rbadge">${it.r}</span>${x.isNew?`<span class="newb">NEW!</span>`:`<span class="dupb">ダブり +${x.refund}</span>`}${memeArt(it.raw,it.id)}<div class="info"><b>${it.name}</b><small>${it.cat}・${it.year}年ごろ</small></div></div><p style="max-width:300px;text-align:center;font-size:13px;line-height:1.6;margin:0;color:var(--text)">${it.desc}</p>${res.length===1?btns():`<div class="fxhint">${last?"タップで結果一覧":"タップで次へ"}</div>`}</div>`;
  sfx(it.r);if(hi)confetti();
  if(res.length===1){bindBtns();return}
  const stg=$("#stg");stg.style.cursor="pointer";let done=false;const adv=e=>{if(done)return;done=true;if(e&&e.target&&e.target.id==="skip"){summary(res);return}last?summary(res):show(res,k+1)};stg.addEventListener("click",adv);
}
function btns(){return`<div class="fxbtns"><button class="btn sub" id="bclose">閉じる</button><button class="btn pri" id="bagain">もう1回</button></div>`}
function bindBtns(){const c=$("#bclose"),a=$("#bagain");if(c)c.onclick=closeFx;if(a)a.onclick=()=>{closeFx();runPull(1)}}
function summary(res){
  const sorted=res.slice().sort((a,b)=>RK.indexOf(b.it.r)-RK.indexOf(a.it.r));
  const newN=res.filter(x=>x.isNew).length,ref=res.reduce((s,x)=>s+x.refund,0);
  fx.style.setProperty("--rc","var(--lemon)");
  fx.innerHTML=`<div class="stage"><h2 class="sec" style="margin:0">結果</h2><div class="res10">${sorted.map(x=>tileHTML(x.it,false,0)).join("")}</div><p class="hint center">NEW ${newN}枚 ・ ダブり返還 ${fmt(ref)}コイン</p><div class="fxbtns"><button class="btn sub" id="bclose">閉じる</button><button class="btn pri" id="bagain">もう10連</button></div></div>`;
  $("#bclose").onclick=closeFx;$("#bagain").onclick=()=>{closeFx();runPull(10)};
  if(res.some(x=>x.it.r==="UR"||x.it.r==="SSR")){sfx("SSR");confetti()}
}
$("#pull1").onclick=()=>runPull(1);
$("#pull10").onclick=()=>runPull(10);
/* ---------- 起動 ---------- */
renderBanners();setCoins();renderShop();renderDex();

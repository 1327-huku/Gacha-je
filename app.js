const RK=["N","R","SR","SSR","UR"];
const RATE={N:50,R:30,SR:14,SSR:5,UR:1};
const REFUND={N:5,R:15,SR:40,SSR:100,UR:300};
const ITEMS=MEMES.map((m,i)=>({id:i,name:m[0],year:m[1],r:m[2],cat:m[3],desc:m[4],raw:m}));
const KEY="memegacha_v1";
const $=s=>document.querySelector(s);
const fmt=n=>Number(n).toLocaleString("ja-JP");
function def(){return{coins:1600,own:{},pulls:0,pSSR:0,pUR:0,fake:0,daily:"",bought:{},snd:true,bn:0}}
let S=load();
function load(){try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&typeof j==="object")return Object.assign(def(),j)}catch(e){}return def()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let toastT;
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),1800)}
function setCoins(){$("#coins").textContent=fmt(S.coins);$("#pull1").classList.toggle("poor",S.coins<160);$("#pull10").classList.toggle("poor",S.coins<1600)}
/* ---------- シート ---------- */
function openSheet(h){$("#sheet").innerHTML=h;$("#ov").classList.add("on")}
function closeSheet(){$("#ov").classList.remove("on")}
$("#ov").addEventListener("click",e=>{if(e.target.id==="ov")closeSheet()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet()});
/* ---------- タブ ---------- */
function go(v){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));document.querySelectorAll("nav.tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===v));$("main").scrollTop=0;if(v==="dex")renderDex();if(v==="shop")renderShop()}
document.querySelectorAll("nav.tabs button").forEach(b=>b.addEventListener("click",()=>go(b.dataset.v)));
$("#plus").addEventListener("click",()=>go("shop"));
/* ---------- ショップ ---------- */
const PACKS=[
 {id:"p1",yen:120,c:160,b:0,ic:"🪙",t:"お試し"},
 {id:"p2",yen:480,c:640,b:60,ic:"💰",t:"人気"},
 {id:"p3",yen:1200,c:1600,b:240,ic:"💎",t:"10連分+α",best:1},
 {id:"p4",yen:3000,c:4000,b:800,ic:"👑",t:"ミーム好き"},
 {id:"p5",yen:6000,c:8400,b:2000,ic:"🏆",t:"大人買い"},
 {id:"p6",yen:10000,c:14400,b:4800,ic:"🌈",t:"ミーム王の財宝",wide:1}
];
const RANKS=[[0,"無課金の民","🌱"],[1,"微課金勢","🧋"],[1000,"中課金勢","💳"],[5000,"重課金勢","🔥"],[20000,"廃課金勢","🧨"],[60000,"石油王","🛢️"]];
function rankOf(){let r=RANKS[0];for(const x of RANKS)if(S.fake>=x[0]&&!(x[0]===1&&S.fake<1))r=x;return r}
function today(){const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function renderShop(){
  const r=rankOf();
  $("#rank").innerHTML=`<div class="badge">${r[2]}</div><div><b>${r[1]}</b><small>ウソ課金の累計 ¥${fmt(S.fake)}（本当は0円）</small></div>`;
  const dd=$("#daily"),got=S.daily===today();
  dd.disabled=got;dd.innerHTML=got?`<b>ログボ受取済み</b>また明日`:`<b>ログインボーナス +300</b>1日1回もらえる`;
  $("#packs").innerHTML=PACKS.map(p=>{const first=!S.bought[p.id];return`<button class="pack${p.best?" best":""}${p.wide?" wide":""}" data-p="${p.id}">${first?`<span class="ribbon">初回ボーナス2倍</span>`:p.best?`<span class="ribbon">おすすめ</span>`:""}<span class="gem">${p.ic}</span><span><span class="amt">${fmt(p.c)}</span><br><span class="bonus">+${fmt(first?p.b+p.c:p.b)} ボーナス</span></span><span class="price">¥${fmt(p.yen)}</span></button>`}).join("");
}
$("#packs").addEventListener("click",e=>{const b=e.target.closest(".pack");if(b)buySheet(PACKS.find(p=>p.id===b.dataset.p))});
function packTotal(p){return p.c+p.b+(S.bought[p.id]?0:p.c)}
function buySheet(p){
  openSheet(`<h3>購入の確認</h3>
  <div class="line"><span>${p.ic} ミームコイン ${fmt(p.c)}</span><span>¥${fmt(p.yen)}</span></div>
  <div class="line"><span>ボーナス</span><span>+${fmt(packTotal(p)-p.c)}</span></div>
  <div class="line"><span>支払い方法</span><span>おこづかい（ウソ）</span></div>
  <div class="line tot"><span>受け取る合計</span><span>${fmt(packTotal(p))}</span></div>
  <p class="hint">ジョークです。実際には請求されません。</p>
  <button class="btn pri" id="dobuy">購入する（ウソ）</button><button class="btn sub" id="cancel">やめる</button>`);
  $("#cancel").onclick=closeSheet;
  $("#dobuy").onclick=()=>{
    openSheet(`<div class="center"><h3>決済しているフリ中…</h3><div class="spin"></div><p class="hint">通信しません。ただの演出です。</p></div>`);
    setTimeout(()=>{const g=packTotal(p);S.coins+=g;S.fake+=p.yen;S.bought[p.id]=1;save();setCoins();renderShop();sfx("buy");
      openSheet(`<div class="center"><div style="font-size:56px">${p.ic}</div><h3>購入ありがとう（タダ）</h3><p style="font-size:22px;font-weight:900;margin:4px 0">+${fmt(g)} コイン</p><p class="hint">受付番号 MEME-${String(Math.floor(Math.random()*90000)+10000)}<br>称号: ${rankOf()[2]} ${rankOf()[1]}</p><button class="btn pri" id="tog">ガチャへ行く</button><button class="btn sub" id="stay">続けて買う</button></div>`);
      $("#tog").onclick=()=>{closeSheet();go("gacha")};$("#stay").onclick=closeSheet},1300)};
}
$("#daily").onclick=()=>{if(S.daily===today())return;S.daily=today();S.coins+=300;save();setCoins();renderShop();sfx("buy");toast("+300 コインゲット")};
$("#ad").onclick=()=>{
  let n=3;openSheet(`<div class="center"><h3>ウソ広告</h3><p style="font-size:44px;margin:4px">📺</p><p><b>あなたのミーム力を測定中!</b><br><span class="hint">本物の広告ではありません</span></p><button class="btn sub" id="adb" disabled>あと ${n} 秒</button></div>`);
  const t=setInterval(()=>{n--;const b=$("#adb");if(!b){clearInterval(t);return}if(n>0){b.textContent="あと "+n+" 秒"}else{clearInterval(t);b.disabled=false;b.className="btn pri";b.textContent="+50 コインを受け取る";b.onclick=()=>{S.coins+=50;save();setCoins();closeSheet();sfx("buy");toast("+50 コイン")}}},1000)};
/* ---------- 図鑑 ---------- */
let filter="all";
const CATS=["日本","海外","猫","ゲーム","SNS","動画","グレー"];
function tileHTML(it,locked,count){
  const art=locked?`<span class="im">?</span>`:`<span class="im">${memeArt(it.raw,it.id)}</span>`;
  return `<button class="tile r-${it.r}${locked?" lock":""}" data-id="${it.id}">${art}<span class="rt">${it.r}</span>${count>1?`<span class="ct">×${count}</span>`:""}<span class="nm">${locked?"？？？":it.name}</span></button>`;
}
function titleFor(p){return p>=100?"ミーム王":p>=70?"ネットの生き字引":p>=45?"ミームソムリエ":p>=25?"ネタ好き":p>=10?"見習いネラー":"ミーム初心者"}
function renderDex(){
  const have=ITEMS.filter(i=>S.own[i.id]).length,total=ITEMS.length,pc=Math.round(have/total*100);
  const by=RK.map(r=>`<span style="color:var(--r${r})">${r} ${ITEMS.filter(i=>i.r===r&&S.own[i.id]).length}/${ITEMS.filter(i=>i.r===r).length}</span>`).join(" ・ ");
  $("#prog").innerHTML=`<div class="stats"><span>称号: ${titleFor(pc)}</span><span>${have} / ${total}（${pc}%）</span></div><div class="bar"><i style="width:${pc}%"></i></div><div class="hint" style="margin-top:8px;font-weight:800">${by}</div>`;
  const fl=[["all","すべて"],...RK.map(r=>["r"+r,r]),...CATS.map(c=>["c"+c,c]),["own","もっている"],["new","まだ"]];
  $("#filters").innerHTML=fl.map(f=>`<button class="chip" data-f="${f[0]}" aria-pressed="${filter===f[0]}">${f[1]}</button>`).join("");
  let list=ITEMS.filter(i=>filter==="all"||(filter==="own"&&S.own[i.id])||(filter==="new"&&!S.own[i.id])||(filter[0]==="r"&&filter.slice(1)===i.r)||(filter[0]==="c"&&filter.slice(1)===i.cat));
  $("#grid").innerHTML=list.map(i=>tileHTML(i,!S.own[i.id],S.own[i.id]||0)).join("")||`<p class="hint">該当なし</p>`;
  $("#snd").textContent="サウンド: "+(S.snd?"オン":"オフ");
}
$("#filters").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b){filter=b.dataset.f;renderDex()}});
$("#grid").addEventListener("click",e=>{const t=e.target.closest(".tile");if(t)detail(+t.dataset.id)});
function detail(id){
  const it=ITEMS[id],own=S.own[id]||0;
  if(!own){openSheet(`<div class="detail r-${it.r}"><h3>？？？</h3><div class="meta"><span class="rar">${it.r}</span><span>${it.cat}</span></div><p>まだ出会っていないミーム。ガチャで引くと詳細が見られる。</p><button class="btn sub" id="cl">閉じる</button></div>`);$("#cl").onclick=closeSheet;return}
  openSheet(`<div class="detail r-${it.r}"><div class="big">${memeArt(it.raw,it.id)}</div><h3>${it.name}</h3><div class="meta"><span class="rar">${it.r}</span><span>${it.cat}</span><span>${it.year}年ごろ</span><span>所持 ×${own}</span></div><p>${it.desc}</p><button class="btn sub" id="cl">閉じる</button></div>`);$("#cl").onclick=closeSheet;
}
$("#snd").onclick=()=>{S.snd=!S.snd;save();renderDex()};
$("#copy").onclick=()=>{const have=ITEMS.filter(i=>S.own[i.id]);const t=`ミームガチャ ${have.length}/${ITEMS.length}種ゲット\n`+ITEMS.filter(i=>S.own[i.id]&&(i.r==="UR"||i.r==="SSR")).map(i=>`[${i.r}] ${i.name}`).join("\n");try{navigator.clipboard.writeText(t).then(()=>toast("コピーしました"),()=>toast("コピーできませんでした"))}catch(e){toast("コピーできませんでした")}};
$("#reset").onclick=()=>{openSheet(`<h3>最初からやり直す？</h3><p class="hint">集めたミームもコインも消えます。</p><button class="btn pri" id="yes">消して最初から</button><button class="btn sub" id="no">やめる</button>`);$("#no").onclick=closeSheet;$("#yes").onclick=()=>{S=def();save();closeSheet();setCoins();renderDex();renderBanners();toast("リセットしました")}};

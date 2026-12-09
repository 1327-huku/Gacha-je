import React, { useState, useEffect, useRef } from 'react';
import { Home, ShoppingCart, Sparkles, BookOpen, Coins, ChevronRight, X, Loader2, Star, Zap } from 'lucide-react';

// --- ミームデータ (全30種) ---
const MEME_DATA = [
  // UR (2%)
  { id: 'ur_1', rarity: 'UR', name: '5000兆円欲しい！', emoji: '💸', desc: '圧倒的欲望。これさえあれば大抵の悩みは解決する。' },
  { id: 'ur_2', rarity: 'UR', name: '働いたら負けかなと思ってる', emoji: '🛌', desc: '伝説のニート。現代社会への強烈なアンチテーゼ。' },
  { id: 'ur_3', rarity: 'UR', name: '嘘は嘘であると見抜ける人でないと(難しい)', emoji: '👁️', desc: 'インターネットの真理。掲示板創設者の名言。' },
  // SSR (8%)
  { id: 'ssr_1', rarity: 'SSR', name: 'それってあなたの感想ですよね', emoji: '🗣️', desc: '無敵の論破呪文。使い所を間違えるとただの嫌な奴になる。' },
  { id: 'ssr_2', rarity: 'SSR', name: '現場猫(ヨシ！)', emoji: '👷', desc: '何もヨシではない。安全確認を怠った際に現れる。' },
  { id: 'ssr_3', rarity: 'SSR', name: '宇宙猫(スペースキャット)', emoji: '🌌', desc: '理解不能な事態に直面し、思考が宇宙へ旅立った猫。' },
  { id: 'ssr_4', rarity: 'SSR', name: 'チャリで来た', emoji: '🚲', desc: 'ヤンキーたちのプリクラ。彼らは自転車でやってきたのだ。' },
  { id: 'ssr_5', rarity: 'SSR', name: '止まるんじゃねぇぞ…', emoji: '🩸', desc: '希望の華。決して立ち止まってはいけない。' },
  // SR (20%)
  { id: 'sr_1', rarity: 'SR', name: 'お前を消す方法', emoji: '🐬', desc: 'オフィスソフトに住み着いたイルカへの悲痛な叫び。' },
  { id: 'sr_2', rarity: 'SR', name: 'なんでや！阪神関係ないやろ！', emoji: '🐯', desc: '33-4。無関係な話題でもなぜか飛び火する球団。' },
  { id: 'sr_3', rarity: 'SR', name: '丁寧なインターネット生活', emoji: '☕', desc: '荒んだネットの海で、心に余裕を持つためのスタンス。' },
  { id: 'sr_4', rarity: 'SR', name: '薩摩ホグワーツ', emoji: '⚔️', desc: 'チェスト魔法使い。杖よりも太刀を振るう方が早い。' },
  { id: 'sr_5', rarity: 'SR', name: 'マツケンサンバ', emoji: '🕺', desc: 'オレ！どんな悲しみも陽気なリズムで吹き飛ばす。' },
  { id: 'sr_6', rarity: 'SR', name: 'ワァ…', emoji: '🐭', desc: '小さくてかわいいやつが発する声。時に不条理を前に泣く。' },
  { id: 'sr_7', rarity: 'SR', name: 'きのこたけのこ戦争', emoji: '🍄', desc: '終わらぬ争い。人類がきのこ派とたけのこ派に分かれた聖戦。' },
  // R (30%)
  { id: 'r_1', rarity: 'R', name: 'ぴえん🥺', emoji: '🥺', desc: '悲しいけど可愛い。さらに上には「ぱおん」が存在する。' },
  { id: 'r_2', rarity: 'R', name: 'おじさん構文', emoji: '👴', desc: 'ナンチャッテ💦 絵文字を多用する特有の文体。' },
  { id: 'r_3', rarity: 'R', name: 'ぬるぽ/ガッ', emoji: '🔨', desc: '古典的レスポンス。条件反射で叩いてしまう。' },
  { id: 'r_4', rarity: 'R', name: 'いつやるか？今でしょ！', emoji: '👨‍🏫', desc: '予備校の神。先延ばしにする自分への戒め。' },
  { id: 'r_5', rarity: 'R', name: '激おこぷんぷん丸', emoji: '💢', desc: '怒りの6段活用のひとつ。ムカ着火ファイヤー。' },
  { id: 'r_6', rarity: 'R', name: 'チー牛', emoji: '🧀', desc: '三色チーズ牛丼特盛温玉付き。' },
  { id: 'r_7', rarity: 'R', name: 'マカンコウサッポウ', emoji: '💥', desc: '女子高生の遊び。吹っ飛ぶ写真を撮るのが流行った。' },
  { id: 'r_8', rarity: 'R', name: 'ドーモ、ニンジャスレイヤーです', emoji: '🥷', desc: 'アイサツは絶対。古事記にもそう書かれている。' },
  // N (40%)
  { id: 'n_1', rarity: 'N', name: '草', emoji: '🌿', desc: '大草原不可避。wが草に見えることから。' },
  { id: 'n_2', rarity: 'N', name: '壁ドン', emoji: '🧱', desc: 'トキメキと威圧。隣人からの苦情ではない方。' },
  { id: 'n_3', rarity: 'N', name: '( ᐛ ) パァ', emoji: '👐', desc: '脳内お花畑。考えるのをやめた時に。' },
  { id: 'n_4', rarity: 'N', name: '無理ゲー', emoji: '🎮', desc: '難易度MAX。人生というクソゲーにありがち。' },
  { id: 'n_5', rarity: 'N', name: 'バカッター', emoji: '📱', desc: '承認欲求の末路。炎上は突然に。' },
  { id: 'n_6', rarity: 'N', name: 'ぐぬぬ', emoji: '😖', desc: '悔しい時。言葉にできないもどかしさ。' },
  { id: 'n_7', rarity: 'N', name: '詳細キボンヌ', emoji: '🙏', desc: '死語の世界。希望するという意味。' },
];

const RARITY_PROBS = { UR: 0.02, SSR: 0.08, SR: 0.20, R: 0.30, N: 0.40 };
const GACHA_COST_SINGLE = 100;
const GACHA_COST_MULTI = 1000;

const drawGacha = () => {
  const rand = Math.random();
  let cumulativeProb = 0;
  let selectedRarity = 'N';

  for (const [rarity, prob] of Object.entries(RARITY_PROBS)) {
    cumulativeProb += prob;
    if (rand <= cumulativeProb) {
      selectedRarity = rarity;
      break;
    }
  }

  const pool = MEME_DATA.filter(meme => meme.rarity === selectedRarity);
  return pool[Math.floor(Math.random() * pool.length)];
};


export default function MemeGachaApp() {
  const [currentTab, setCurrentTab] = useState('home');
  const [mc, setMc] = useState(3000); // 初期資金
  const [inventory, setInventory] = useState([]); // 所持しているID (重複あり)
  
  // UI State
  const [gachaResult, setGachaResult] = useState(null);
  const [isGachaAnimating, setIsGachaAnimating] = useState(false);
  const [shopLoading, setShopLoading] = useState(false);
  const [shopSuccess, setShopSuccess] = useState(false);
  const [purchasedAmount, setPurchasedAmount] = useState(0);

  const uniqueCollection = [...new Set(inventory)];
  const collectionRate = Math.floor((uniqueCollection.length / MEME_DATA.length) * 100);
  const playerLevel = Math.floor(uniqueCollection.length / 3) + 1;

  // --- Handlers ---
  const handlePurchase = (amount) => {
    setShopLoading(true);
    setTimeout(() => {
      setShopLoading(false);
      setMc(prev => prev + amount);
      setPurchasedAmount(amount);
      setShopSuccess(true);
    }, 1500); // Fake API delay
  };

  const handleDrawGacha = (times) => {
    const cost = times === 1 ? GACHA_COST_SINGLE : GACHA_COST_MULTI;
    if (mc < cost) {
      alert("ミームコイン(MC)が足りません！ショップで補充してください。");
      return;
    }
    
    setMc(prev => prev - cost);
    setIsGachaAnimating(true);
    
    // Simulate Gacha Animation delay
    setTimeout(() => {
      const results = Array.from({ length: times }, () => drawGacha());
      setInventory(prev => [...prev, ...results.map(r => r.id)]);
      setGachaResult(results);
      setIsGachaAnimating(false);
    }, 2000);
  };

  const closeGachaResult = () => setGachaResult(null);

  // --- Sub Components ---
  const RarityColor = {
    UR: 'from-fuchsia-600 via-red-500 to-yellow-500', // Animated later
    SSR: 'from-yellow-400 to-amber-600',
    SR: 'from-purple-500 to-indigo-600',
    R: 'from-blue-400 to-cyan-600',
    N: 'from-slate-400 to-gray-500'
  };

  const MemeCard = ({ meme, isSilhouetted = false, animate = false }) => {
    if (!meme) return null;
    const bgClass = RarityColor[meme.rarity];
    
    return (
      <div className={`relative group perspective-1000 ${animate ? 'animate-card-flip' : ''}`}>
        <div className={`relative w-full aspect-[2.5/3.5] rounded-xl overflow-hidden shadow-2xl border-4 ${meme.rarity === 'UR' ? 'border-transparent' : 'border-black/50'}`}>
          
          {/* UR Animated Border via pseudo-element if we could easily, but let's use a wrapper */}
          {meme.rarity === 'UR' && (
            <div className="absolute inset-[-10px] bg-gradient-to-r from-red-500 via-yellow-500 to-purple-500 animate-spin-slow opacity-75 z-0" />
          )}

          <div className={`absolute inset-0 bg-gradient-to-br ${bgClass} z-10 flex flex-col items-center justify-between p-2 text-white`}>
             {/* Holographic overlay */}
             <div className="absolute inset-0 bg-holo-pattern opacity-30 mix-blend-overlay pointer-events-none" />
             
             {/* Rarity Badge */}
             <div className="self-start px-2 py-1 bg-black/60 rounded backdrop-blur-sm text-sm font-black italic shadow-inner border border-white/20 z-20">
               {meme.rarity}
             </div>

             {/* Emoji Art */}
             <div className={`text-6xl md:text-8xl drop-shadow-xl z-20 transition-transform group-hover:scale-110 ${isSilhouetted ? 'brightness-0 opacity-20' : ''}`}>
               {meme.emoji}
             </div>

             {/* Text Area */}
             <div className="w-full bg-black/80 rounded p-2 text-center z-20 backdrop-blur-md border-t border-white/20">
               <h3 className={`font-bold text-xs sm:text-sm leading-tight mb-1 ${isSilhouetted ? 'text-gray-500 blur-sm' : 'text-white'}`}>
                 {isSilhouetted ? '???' : meme.name}
               </h3>
               {!isSilhouetted && (
                  <p className="text-[10px] text-gray-300 line-clamp-2 leading-tight">
                    {meme.desc}
                  </p>
               )}
             </div>
          </div>
        </div>
      </div>
    );
  };

  // --- Views ---
  const HomeView = () => (
    <div className="flex flex-col items-center justify-center h-full p-4 space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 filter drop-shadow-lg mb-2 tracking-tighter">
          MEME<br/>GACHA
        </h1>
        <p className="text-cyan-200 font-mono text-sm">INTERNET HISTORY ARCHIVE</p>
      </div>

      <div className="bg-slate-800/80 p-6 rounded-2xl border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.3)] w-full max-w-sm backdrop-blur-md">
        <div className="flex justify-between items-center mb-4">
          <span className="text-gray-400 font-bold">Player Lvl</span>
          <span className="text-3xl font-black text-yellow-400">{playerLevel}</span>
        </div>
        <div className="w-full bg-slate-900 rounded-full h-3 mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-3 rounded-full" style={{ width: `${collectionRate}%` }}></div>
        </div>
        
        <div className="flex flex-col gap-3">
          <button onClick={() => setCurrentTab('gacha')} className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg transform transition hover:scale-105 flex items-center justify-between">
            <span className="flex items-center gap-2"><Sparkles size={20}/> ガチャを引く</span>
            <ChevronRight size={20} />
          </button>
          <button onClick={() => setCurrentTab('collection')} className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg transform transition hover:scale-105 flex items-center justify-between">
            <span className="flex items-center gap-2"><BookOpen size={20}/> 図鑑を見る ({collectionRate}%)</span>
            <ChevronRight size={20} />
          </button>
          <button onClick={() => setCurrentTab('shop')} className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg transform transition hover:scale-105 flex items-center justify-between">
            <span className="flex items-center gap-2"><ShoppingCart size={20}/> ショップへ</span>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );

  const ShopView = () => (
    <div className="flex flex-col h-full p-4 overflow-y-auto pb-24 animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2 border-b border-slate-700 pb-2">
        <ShoppingCart className="text-cyan-400" /> MEME COIN SHOP
      </h2>
      
      <div className="bg-red-900/30 border border-red-500/50 p-4 rounded-lg mb-6 text-red-200 text-sm">
        ※これはシミュレーターです。実際に料金が請求されることはありません。いくらでも課金（無料）して遊んでください。
      </div>

      <div className="space-y-4 max-w-md mx-auto w-full">
        {/* Pack 1 */}
        <div className="bg-slate-800 border border-slate-600 rounded-xl p-4 flex justify-between items-center shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-br-lg">お試し</div>
          <div>
            <h3 className="text-lg font-bold text-white mt-2">1,000 MC</h3>
            <p className="text-gray-400 text-xs">10連ガチャ1回分</p>
          </div>
          <button onClick={() => handlePurchase(1000)} className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-6 rounded-full shadow-md transition-colors active:scale-95">
            ¥0
          </button>
        </div>

        {/* Pack 2 */}
        <div className="bg-slate-800 border border-yellow-500/50 rounded-xl p-4 flex justify-between items-center shadow-[0_0_15px_rgba(234,179,8,0.2)] relative overflow-hidden">
          <div className="absolute top-0 left-0 bg-yellow-500 text-black text-[10px] font-bold px-2 py-1 rounded-br-lg">一番人気!!</div>
          <div>
            <h3 className="text-xl font-bold text-yellow-400 mt-2">5,000 MC</h3>
            <p className="text-gray-400 text-xs">たっぷり遊べるお得パック</p>
          </div>
          <button onClick={() => handlePurchase(5000)} className="bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 px-6 rounded-full shadow-md transition-colors active:scale-95">
            ¥0
          </button>
        </div>

        {/* Pack 3 */}
        <div className="bg-gradient-to-r from-slate-900 to-purple-900 border border-purple-500/80 rounded-xl p-4 flex justify-between items-center shadow-[0_0_20px_rgba(168,85,247,0.4)] relative overflow-hidden group">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')] opacity-50 mix-blend-overlay pointer-events-none"></div>
          <div className="absolute top-0 left-0 bg-purple-600 text-white text-[10px] font-bold px-2 py-1 rounded-br-lg">廃課金用</div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-purple-400 mt-2">50,000 MC</h3>
            <p className="text-purple-200 text-xs flex items-center gap-1"><Star size={12}/> 全ミームコンプリートを目指せ！</p>
          </div>
          <button onClick={() => handlePurchase(50000)} className="relative z-10 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold py-3 px-6 rounded-full shadow-[0_0_15px_rgba(236,72,153,0.5)] transition-transform active:scale-95">
            ¥0
          </button>
        </div>
      </div>

      {/* Loading Overlay */}
      {shopLoading && (
        <div className="absolute inset-0 z-50 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
          <p className="text-cyan-400 font-bold tracking-widest animate-pulse">通信中...</p>
        </div>
      )}

      {/* Success Dialog */}
      {shopSuccess && (
        <div className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-800 border-2 border-cyan-400 rounded-2xl p-6 max-w-sm w-full text-center shadow-[0_0_30px_rgba(6,182,212,0.5)] animate-bounce-in">
            <div className="w-16 h-16 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Coins className="w-10 h-10 text-cyan-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">決済完了</h3>
            <p className="text-gray-300 mb-6">
              <span className="text-cyan-400 font-bold">{purchasedAmount.toLocaleString()} MC</span><br/>
              を購入しました！<br/>
              <span className="text-xs text-gray-500">※実際には請求されていません</span>
            </p>
            <button onClick={() => setShopSuccess(false)} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-xl transition-colors">
              確認
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const GachaView = () => (
    <div className="flex flex-col h-full animate-fade-in relative">
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-slate-950 -z-10"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>

        {!gachaResult && !isGachaAnimating && (
          <div className="text-center w-full max-w-md">
            <div className="mb-8">
              <h2 className="text-3xl font-black text-white italic drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] mb-2 tracking-widest">
                MEME COLLECTION<br/>PICK UP!
              </h2>
              <p className="text-cyan-400 text-sm font-mono bg-cyan-900/30 py-1 px-4 rounded-full inline-block border border-cyan-500/50">
                最高レア[UR]排出率UP中!?
              </p>
            </div>
            
            {/* Banner Image Fake */}
            <div className="w-full h-48 bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl mb-8 border border-white/10 shadow-2xl flex items-center justify-center relative overflow-hidden group">
               <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxwYXRoIGQ9Ik0wIDBMODggTTAgOEw4IDAiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiLz48L3N2Zz4=')] opacity-50"></div>
               <div className="text-6xl absolute -left-4 bottom-0 opacity-50 group-hover:scale-110 transition-transform">👁️</div>
               <div className="text-6xl absolute -right-4 top-4 opacity-50 group-hover:scale-110 transition-transform">💸</div>
               <div className="text-8xl relative z-10 drop-shadow-2xl animate-pulse-slow">🐱</div>
               <div className="absolute bottom-2 right-2 text-xs font-bold text-white/50 bg-black/50 px-2 py-1 rounded">※画像はイメージです</div>
            </div>

            <div className="flex gap-4 justify-center">
              <button onClick={() => handleDrawGacha(1)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-2 rounded-xl shadow-lg transition-transform active:scale-95 flex flex-col items-center justify-center border-b-4 border-slate-900">
                <span className="text-lg mb-1">1回引く</span>
                <span className="text-sm text-cyan-300 flex items-center gap-1"><Coins size={14}/> {GACHA_COST_SINGLE}</span>
              </button>
              <button onClick={() => handleDrawGacha(10)} className="flex-1 bg-gradient-to-b from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold py-4 px-2 rounded-xl shadow-[0_0_20px_rgba(236,72,153,0.4)] transition-transform active:scale-95 flex flex-col items-center justify-center border-b-4 border-purple-900 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-yellow-400 text-black text-[10px] font-black px-2 py-0.5 rounded-bl">SR以上1枠確定!(嘘)</div>
                <span className="text-xl mb-1 mt-2">10回引く</span>
                <span className="text-sm text-cyan-100 flex items-center gap-1"><Coins size={14}/> {GACHA_COST_MULTI}</span>
              </button>
            </div>
          </div>
        )}

        {/* Gacha Animation Overlay */}
        {isGachaAnimating && (
          <div className="absolute inset-0 z-40 bg-black flex flex-col items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/50 via-black to-black animate-pulse-fast"></div>
            <Zap className="w-32 h-32 text-yellow-400 animate-spin-fast mb-8 filter drop-shadow-[0_0_20px_rgba(250,204,21,1)]" />
            <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500 tracking-[0.5em] animate-bounce">
              DOWNLOADING...
            </h2>
            {/* Speed lines */}
            <div className="absolute inset-0 opacity-30 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxsaW5lIHgxPSI1MCUiIHkxPSI1MCUiIHgyPSIwJSIgeTI9IjAlIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMSIvPjxsaW5lIHgxPSI1MCUiIHkxPSI1MCUiIHgyPSIxMDAlIiB5Mj0iMTAwJSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjEiLz48L3N2Zz4=')] bg-center bg-cover animate-spin-slow pointer-events-none"></div>
          </div>
        )}

        {/* Result Screen */}
        {gachaResult && !isGachaAnimating && (
          <div className="absolute inset-0 z-50 bg-slate-900/95 flex flex-col p-4 animate-fade-in backdrop-blur-md overflow-y-auto">
             <div className="flex justify-between items-center mb-6 pt-4 sticky top-0 z-20">
               <h2 className="text-2xl font-black text-white drop-shadow-md">GACHA RESULT</h2>
               <button onClick={closeGachaResult} className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-full transition-colors">
                 <X size={24} />
               </button>
             </div>

             <div className={`grid gap-4 mx-auto w-full max-w-4xl pb-24 ${gachaResult.length === 1 ? 'grid-cols-1 max-w-xs' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'}`}>
                {gachaResult.map((meme, idx) => (
                  <div key={idx} style={{ animationDelay: `${idx * 150}ms` }} className="opacity-0 animate-fade-in-up fill-mode-forwards">
                     <MemeCard meme={meme} animate={true} />
                  </div>
                ))}
             </div>
             
             <div className="fixed bottom-20 left-0 right-0 p-4 flex justify-center z-20 pointer-events-none">
                <button onClick={closeGachaResult} className="pointer-events-auto bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-12 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-transform active:scale-95 text-lg">
                  OK
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );

  const CollectionView = () => (
    <div className="flex flex-col h-full p-4 overflow-y-auto pb-24 animate-fade-in">
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-md pt-2 pb-4 mb-4 border-b border-slate-800">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
          <BookOpen className="text-purple-400" /> COLLECTION
        </h2>
        <div className="flex justify-between items-end">
          <div className="text-sm text-gray-400">
            取得状況: <span className="text-white font-bold">{uniqueCollection.length}</span> / {MEME_DATA.length}
          </div>
          <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            {collectionRate}%
          </div>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-1000" style={{ width: `${collectionRate}%` }}></div>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
        {MEME_DATA.map((meme) => {
          const isOwned = inventory.includes(meme.id);
          return (
            <div key={meme.id} className="cursor-pointer transition-transform hover:scale-105 active:scale-95">
              <MemeCard meme={meme} isSilhouetted={!isOwned} />
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-md mx-auto h-screen sm:h-[850px] bg-slate-950 text-slate-100 overflow-hidden flex flex-col font-sans sm:rounded-[2rem] sm:border-[8px] sm:border-slate-800 relative shadow-2xl">
      
      {/* Header Info (Always visible) */}
      <div className="bg-slate-900 px-4 py-3 flex justify-between items-center border-b border-slate-800 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center font-bold text-white border border-white/20">
            Lv{playerLevel}
          </div>
          <span className="font-bold text-sm hidden sm:inline">GUEST PLAYER</span>
        </div>
        <div className="bg-black/50 px-3 py-1.5 rounded-full flex items-center gap-2 border border-slate-700">
          <Coins size={16} className="text-yellow-400" />
          <span className="font-mono font-bold text-cyan-300">{mc.toLocaleString()}</span>
          <button onClick={() => setCurrentTab('shop')} className="ml-2 bg-yellow-500 hover:bg-yellow-400 text-black rounded-full w-5 h-5 flex items-center justify-center font-black text-xs leading-none">
            +
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {currentTab === 'home' && <HomeView />}
        {currentTab === 'shop' && <ShopView />}
        {currentTab === 'gacha' && <GachaView />}
        {currentTab === 'collection' && <CollectionView />}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-slate-900 border-t border-slate-800 pb-safe z-30">
        <div className="flex justify-around items-center p-2">
          <NavButton icon={<Home />} label="HOME" id="home" current={currentTab} set={setCurrentTab} />
          <NavButton icon={<Sparkles />} label="GACHA" id="gacha" current={currentTab} set={setCurrentTab} />
          <NavButton icon={<BookOpen />} label="COLLECT" id="collection" current={currentTab} set={setCurrentTab} />
          <NavButton icon={<ShoppingCart />} label="SHOP" id="shop" current={currentTab} set={setCurrentTab} />
        </div>
      </div>

      {/* Global Styles for Animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fade-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounce-in { 0% { transform: scale(0.8); opacity: 0; } 60% { transform: scale(1.05); opacity: 1; } 100% { transform: scale(1); } }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes spin-fast { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse-fast { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes card-flip {
          0% { transform: perspective(400px) rotateY(180deg) scale(0.9); opacity: 0; }
          100% { transform: perspective(400px) rotateY(0deg) scale(1); opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animate-fade-in-up { animation: fade-in-up 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .animate-bounce-in { animation: bounce-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
        .animate-spin-fast { animation: spin-slow 0.5s linear infinite; }
        .animate-pulse-fast { animation: pulse-fast 0.5s ease-in-out infinite; }
        .animate-card-flip { animation: card-flip 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; transform-style: preserve-3d; }
        .fill-mode-forwards { animation-fill-mode: forwards; }
        .perspective-1000 { perspective: 1000px; }
        .bg-holo-pattern {
          background-image: repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px);
        }
        /* Safe area for mobile devices */
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      `}} />
    </div>
  );
}

function NavButton({ icon, label, id, current, set }) {
  const isActive = current === id;
  return (
    <button 
      onClick={() => set(id)} 
      className={`flex flex-col items-center justify-center w-16 h-14 rounded-xl transition-all duration-200 ${
        isActive 
          ? 'text-cyan-400 bg-slate-800 shadow-[0_0_10px_rgba(6,182,212,0.2)] transform -translate-y-1' 
          : 'text-gray-500 hover:text-gray-300 hover:bg-slate-800/50'
      }`}
    >
      <div className={`${isActive ? 'animate-bounce' : ''}`}>
        {React.cloneElement(icon, { size: 22 })}
      </div>
      <span className="text-[9px] font-bold mt-1 tracking-wider">{label}</span>
    </button>
  );
}
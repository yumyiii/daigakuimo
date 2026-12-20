/* =========================================================
   目指せ！大学いも - メインゲームエンジン (main.js)
   ・全25種図鑑（通常13＋レア12）＆特別4体演出
   ・1問10秒タイマー / Web Audio効果音 / 紙吹雪 / セーブ機能
   ========================================================= */
(function () {
  'use strict';

  const TIME_LIMIT = 10.0;
  const SAVE_KEY = 'daigakuimo_save_v10';
  const LEGACY_KEYS = ['daigakuimo_save_v9', 'daigakuimo_save_v8', 'daigakuimo_save_v7', 'daigakuimo_save'];

  // ---------------------------------------------------------
  // 全25体マスターデータ（通常進化13＋レアいも12）
  // ---------------------------------------------------------
  const NORMAL_IMOS = [
    { id: 'imo',      lv: 0,  name: 'いも',             cond: '初期状態',           desc: '畑から掘り出されたばかりの素朴なさつまいも。これからお勉強がはじまる。' },
    { id: 'akachan',  lv: 1,  name: '赤ちゃんいも',     cond: '1問連続正解',        desc: 'おしゃぶりをくわえながら、世の中のことを少しずつ覚えはじめた。' },
    { id: 'nyuji',    lv: 2,  name: '乳児いも',         cond: '2問連続正解',        desc: 'ミルクと好奇心をぐんぐん吸収中。言葉や色にも興味しんしん。' },
    { id: 'yoji',     lv: 3,  name: '幼児いも',         cond: '3問連続正解',        desc: '黄色い通園帽と水色バッグがお気に入り。元気いっぱいに学びへ出発！' },
    { id: 'shogaku',  lv: 4,  name: '小学いも',         cond: '4問連続正解',        desc: '赤いランドセルを背負い、九九や身近な理科をどんどん身につけていく。' },
    { id: 'chugaku',  lv: 5,  name: '中学いも',         cond: '5問連続正解',        desc: '学ランに袖を通し、少し背伸びした知識にも挑戦するようになった。' },
    { id: 'koko',     lv: 6,  name: '高校いも',         cond: '6問連続正解',        desc: 'ブレザーに赤本を携え、いよいよ憧れの「大学いも」へ王手をかける。' },
    { id: 'daigaku',  lv: 7,  name: '大学いも',         cond: '7問連続正解',        desc: 'つやつやの飴と黒ごまをまとった憧れの姿！ここがひとつの大目標。' },
    { id: 'shushi',   lv: 8,  name: '修士いも',         cond: '8問連続正解',        desc: '大学いもで満足せず研究の道へ。より専門的な知識を掘り下げる。' },
    { id: 'hakase',   lv: 9,  name: '博士いも',         cond: '9問連続正解',        desc: '白衣とフラスコを操る知の探究者。学会でも一目置かれる存在。' },
    { id: 'einstein', lv: 10, name: 'アインシュタインいも', cond: '10問連続正解',   desc: 'ひらめきが爆発した天才いも。相対性理論もホクホクに解き明かす。' },
    { id: 'kami',     lv: 11, name: '神いも',           cond: '11問連続正解',       desc: '金と白の光をまとい、あらゆる知識を見通す気高き存在。', special: 'kami' },
    { id: 'mugen',    lv: 12, name: '無限いも',         cond: '12問連続正解〜',     desc: '虹色の星雲を宿し、終わりのない知の宇宙へ踏み出した超越体。', special: 'mugen' }
  ];

  const RARE_IMOS = [
    {
      id: 'jagaimo',
      name: 'じゃがいも',
      cond: 'ゲーム開始時にごくまれに突然変異する',
      hint: 'ゲームを始めた瞬間、たまにさつまいも以外の芋が生まれることがあるらしい…',
      desc: 'うっかり畑を間違えて混ざってしまった男爵いも。とろけるバターが自慢。'
    },
    {
      id: 'anno',
      name: '安納いも',
      cond: 'ゲーム開始時にごくまれに突然変異する',
      hint: 'ゲームを始めた瞬間、たまに高級ブランドの蜜いもが生まれることがあるらしい…',
      desc: '深い紅色の皮と上品な甘みを持つ贈答品クラスの逸品。ひと粒の金の蜜が輝く。'
    },
    {
      id: 'sweetpotato',
      name: 'スイートポテト',
      cond: '大学いも到達時にごくまれに突然変異する',
      hint: '大学いもになった瞬間、ごくたまに洋風スイーツへ化けることがあるらしい…',
      desc: 'こんがり焼き色とバターの香りがたまらない、おしゃれな洋菓子系いも。'
    },
    {
      id: 'hoshiimo',
      name: '干し芋',
      cond: '大学いも到達時にごくまれに突然変異する',
      hint: '大学いもになった瞬間、ごくたまに素朴な和のおやつへ変化することがあるらしい…',
      desc: '太陽の恵みをたっぷり浴びて旨味がギュッと凝縮された、いぶし銀の一品。'
    },
    {
      id: 'onsoku',
      name: '音速いも',
      cond: '全7問すべて3.0秒以内で正解して大学いもに到達する',
      hint: '迷わず電光石火のスピードで「大学いも」まで駆け抜けると…？',
      desc: '問題文を読み終える前に答えを撃ち抜く最速の知性。赤いマフラーがなびく。'
    },
    {
      id: 'girigiri',
      name: 'ギリギリいも',
      cond: '残り1.5秒以下での正解を1プレイ中に3回達成する',
      hint: '時間切れ寸前のスリルを何度もくぐり抜けた先に現れるらしい…',
      desc: 'いつも締切0.1秒前に本気を出すタイプ。冷や汗が止まらない。'
    },
    {
      id: 'yakiimo',
      name: '焼きいも',
      cond: '時間切れでゲームオーバーになる',
      hint: 'じっくり考えすぎて、うっかり火が通りすぎてしまうと…？',
      desc: '時間いっぱいにじっくり焼かれてホクホクに仕上がった。石焼きの香りが漂う。'
    },
    {
      id: 'ryunen',
      name: '留年いも',
      cond: '大学いも到達直後の問題（8問目）で不正解になる',
      hint: '念願の大学いもになった直後、さっそく単位を落としてしまうと…？',
      desc: '「あと1単位だけだったのに…」角帽を傾けて真っ赤な「不可」を見つめている。'
    },
    {
      id: 'jukuren',
      name: '熟練いも',
      cond: '通算100問正解する',
      hint: (save) => `累計正解数の条件：通算100問正解（あと ${Math.max(0, 100 - save.totalCorrect)} 問）`,
      desc: '百戦錬磨の努力家いも。ねじり鉢巻きと「百」の秘伝巻物が修練の証。'
    },
    {
      id: 'yofukashi',
      name: '夜ふかしいも',
      cond: '深夜0時〜4時の間にプレイする',
      hint: 'みんなが寝静まった真夜中にこっそり勉強していると出会えるかも…',
      desc: 'ホットコーヒーを片手に深夜の追い込み勉強。目の下のクマは勲章。'
    },
    {
      id: 'sennin',
      name: 'いも仙人',
      cond: '通算1000問正解する',
      hint: (save) => `累計正解数の条件：通算1000問正解（あと ${Math.max(0, 1000 - save.totalCorrect)} 問）`,
      desc: '千の問いを極め、東洋の仙境へ至った大賢者。翡翠の宝珠と瑞雲を従える。',
      special: 'sennin'
    },
    {
      id: 'singularity',
      name: 'シンギュラリティいも',
      cond: '17問連続正解する（無限いも到達後さらに5問連続正解）',
      hint: '無限のその先――知能の特異点を超える連続正解の果てに待つものとは…',
      desc: 'すべての知識と演算を統合し、電脳宇宙の特異点へ到達した究極のいも。',
      special: 'singularity'
    }
  ];

  const ALL_BY_ID = {};
  NORMAL_IMOS.forEach(x => { ALL_BY_ID[x.id] = Object.assign({ isRare: false }, x); });
  RARE_IMOS.forEach(x => { ALL_BY_ID[x.id] = Object.assign({ isRare: true }, x); });

  const SPECIAL_IDS = new Set(['kami', 'mugen', 'singularity', 'sennin']);

  // ---------------------------------------------------------
  // セーブデータ読み書き（旧バージョン引き継ぎ対応）
  // ---------------------------------------------------------
  function createDefaultSave() {
    return {
      bestStreak: 0,
      bestRankId: 'imo',
      totalCorrect: 0,
      unlocked: ['imo'],
      soundOn: true
    };
  }

  function loadSave() {
    const def = createDefaultSave();
    const keys = [SAVE_KEY, ...LEGACY_KEYS];
    for (const k of keys) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const data = JSON.parse(raw);
        if (!data || typeof data !== 'object') continue;
        const unlockedSet = new Set(['imo']);
        if (Array.isArray(data.unlocked)) {
          data.unlocked.forEach(id => {
            if (ALL_BY_ID[id]) unlockedSet.add(id);
          });
        }
        const merged = {
          bestStreak: Number(data.bestStreak) || 0,
          bestRankId: ALL_BY_ID[data.bestRankId] ? data.bestRankId : getNormalRankForStreak(Number(data.bestStreak) || 0).id,
          totalCorrect: Number(data.totalCorrect) || 0,
          unlocked: Array.from(unlockedSet),
          soundOn: data.soundOn !== false
        };
        if (k !== SAVE_KEY) saveData(merged);
        return merged;
      } catch (_) {}
    }
    return def;
  }

  function saveData(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  let save = loadSave();

  function getNormalRankForStreak(streak) {
    const idx = Math.min(Math.max(0, streak), NORMAL_IMOS.length - 1);
    return NORMAL_IMOS[idx];
  }

  // ---------------------------------------------------------
  // Web Audio API サウンドエンジン
  // ---------------------------------------------------------
  const Sound = (() => {
    let ctx = null;

    function ensureCtx() {
      if (!save.soundOn) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function tone(freq, startOffset, duration, type, volume, endFreq) {
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime + startOffset;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      unlock() { ensureCtx(); },
      click() { tone(520, 0, 0.06, 'triangle', 0.1); },
      correct() {
        tone(660, 0, 0.11, 'sine', 0.14);
        tone(880, 0.08, 0.18, 'triangle', 0.14);
      },
      wrong() {
        tone(240, 0, 0.18, 'sawtooth', 0.11, 180);
        tone(175, 0.16, 0.28, 'sawtooth', 0.11, 120);
      },
      timeout() {
        tone(330, 0, 0.14, 'square', 0.09);
        tone(260, 0.14, 0.14, 'square', 0.09);
        tone(190, 0.28, 0.32, 'sawtooth', 0.1, 130);
      },
      rareToast() {
        tone(784, 0, 0.1, 'triangle', 0.12);
        tone(1046.5, 0.09, 0.12, 'triangle', 0.12);
        tone(1318.5, 0.18, 0.24, 'sine', 0.14);
      },
      fanfareDaigaku() {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((f, i) => tone(f, i * 0.085, 0.28, 'triangle', 0.15));
        tone(1046.5, 0.45, 0.5, 'sine', 0.13);
      },
      fanfareKami() {
        const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
        notes.forEach((f, i) => tone(f, i * 0.075, 0.42, 'sine', 0.13));
        tone(2093.0, 0.56, 0.7, 'triangle', 0.12);
      },
      fanfareMugen() {
        const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.5, 1760];
        notes.forEach((f, i) => {
          tone(f, i * 0.07, 0.45, 'triangle', 0.12);
          tone(f * 1.5, i * 0.07 + 0.02, 0.38, 'sine', 0.06);
        });
      },
      fanfareSingularity() {
        const notes = [392, 587.33, 783.99, 1174.66, 1567.98, 2349.32];
        notes.forEach((f, i) => tone(f, i * 0.065, 0.34, 'sawtooth', 0.07));
        tone(1567.98, 0.42, 0.65, 'sine', 0.13, 2093);
      },
      // いも仙人：琴＋梵鐘風の和風五音音階（ヨナ抜き音階）ファンファーレ
      fanfareSennin() {
        // 深い梵鐘の響き
        tone(146.83, 0, 1.4, 'sine', 0.16);
        tone(293.66, 0.01, 1.1, 'triangle', 0.08);
        // 琴の撥弦アルペジオ（D, E, F#, A, B, D, E, F#, A）
        const koto = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.5, 1479.98];
        koto.forEach((f, i) => {
          tone(f, 0.08 + i * 0.085, 0.52, 'triangle', 0.13);
        });
      }
    };
  })();

  // ---------------------------------------------------------
  // 紙吹雪パーティクルキャンバス
  // ---------------------------------------------------------
  const Confetti = (() => {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let rafId = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    function burst(colors, count) {
      const n = count || 65;
      const palette = colors || ['#fbbf24', '#f59e0b', '#fef08a', '#fb7185', '#ffffff'];
      for (let i = 0; i < n; i++) {
        particles.push({
          x: canvas.width * (0.15 + Math.random() * 0.7),
          y: -12 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 6,
          vy: 2.5 + Math.random() * 5.2,
          size: 6 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1
        });
      }
      if (!rafId) loop();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter(p => p.y < canvas.height + 30 && p.life > 0.02);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.09;
        p.rot += p.vrot;
        p.life *= 0.992;
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (particles.length > 0) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    return { burst };
  })();

  // ---------------------------------------------------------
  // DOM要素キャッシュ
  // ---------------------------------------------------------
  const el = {
    body: document.body,
    flashOverlay: document.getElementById('flash-overlay'),
    bannerLayer: document.getElementById('banner-layer'),
    toastLayer: document.getElementById('toast-layer'),

    screenTitle: document.getElementById('screen-title'),
    screenPlay: document.getElementById('screen-play'),
    screenResult: document.getElementById('screen-result'),

    btnSoundToggle: document.getElementById('btn-sound-toggle'),
    soundIcon: document.getElementById('sound-icon'),
    soundLabel: document.getElementById('sound-label'),
    btnOpenDexTitle: document.getElementById('btn-open-dex-title'),
    titleDexCount: document.getElementById('title-dex-count'),
    titleMascot: document.getElementById('title-mascot'),
    titleBestStreak: document.getElementById('title-best-streak'),
    titleBestRank: document.getElementById('title-best-rank'),
    titleTotalCorrect: document.getElementById('title-total-correct'),
    btnStartGame: document.getElementById('btn-start-game'),

    evoGauge: document.getElementById('evo-gauge'),
    playStageCard: document.getElementById('play-stage-card'),
    playLevelBadge: document.getElementById('play-level-badge'),
    playRankName: document.getElementById('play-rank-name'),
    playStreak: document.getElementById('play-streak'),
    playMascot: document.getElementById('play-mascot'),
    playCategoryPill: document.getElementById('play-category-pill'),
    playTimerText: document.getElementById('play-timer-text'),
    playTimerBar: document.getElementById('play-timer-bar'),
    playQuestionText: document.getElementById('play-question-text'),
    playChoices: document.getElementById('play-choices'),

    resultReasonBadge: document.getElementById('result-reason-badge'),
    resultRankTitle: document.getElementById('result-rank-title'),
    resultRankSub: document.getElementById('result-rank-sub'),
    resultMascot: document.getElementById('result-mascot'),
    resultNewRares: document.getElementById('result-new-rares'),
    resultStreak: document.getElementById('result-streak'),
    resultLevel: document.getElementById('result-level'),
    resultBest: document.getElementById('result-best'),
    resultReviewQ: document.getElementById('result-review-q'),
    resultReviewA: document.getElementById('result-review-a'),
    resultReviewExp: document.getElementById('result-review-exp'),
    btnRetry: document.getElementById('btn-retry'),
    btnOpenDexResult: document.getElementById('btn-open-dex-result'),
    btnBackTitle: document.getElementById('btn-back-title'),

    modalDex: document.getElementById('modal-dex'),
    dexProgressPill: document.getElementById('dex-progress-pill'),
    btnCloseDex: document.getElementById('btn-close-dex'),
    tabDexNormal: document.getElementById('tab-dex-normal'),
    tabDexRare: document.getElementById('tab-dex-rare'),
    dexHintBar: document.getElementById('dex-hint-bar'),
    toggleRareHints: document.getElementById('toggle-rare-hints'),
    dexGrid: document.getElementById('dex-grid'),

    modalDetail: document.getElementById('modal-detail'),
    btnCloseDetail: document.getElementById('btn-close-detail'),
    detailBadge: document.getElementById('detail-badge'),
    detailName: document.getElementById('detail-name'),
    detailSvg: document.getElementById('detail-svg'),
    detailCondition: document.getElementById('detail-condition'),
    detailDesc: document.getElementById('detail-desc')
  };

  // ---------------------------------------------------------
  // ゲーム状態
  // ---------------------------------------------------------
  const state = {
    playing: false,
    locked: false,
    streak: 0,
    currentQ: null,
    displayImoId: 'imo',
    startMutationId: null,
    daigakuMutationId: null,
    allUnder3Sec: true,
    giriCount: 0,
    sessionNewRares: [],
    timerStart: 0,
    timerRaf: null,
    dexTab: 'normal',
    showHints: false
  };

  // ---------------------------------------------------------
  // 演出ヘルパー（背景テーマ・フラッシュ・バナー・トースト）
  // ---------------------------------------------------------
  function setTheme(themeName) {
    el.body.classList.remove('theme-kami', 'theme-mugen', 'theme-singularity', 'theme-sennin');
    if (themeName) el.body.classList.add(`theme-${themeName}`);
  }

  function triggerFlash(color) {
    el.flashOverlay.style.background = color || '#ffffff';
    el.flashOverlay.classList.remove('animate-flash');
    void el.flashOverlay.offsetWidth;
    el.flashOverlay.classList.add('animate-flash');
  }

  function showCelebrationBanner(text, gradientCss) {
    const div = document.createElement('div');
    div.className = 'celebration-banner fixed top-4 left-1/2 px-5 py-2.5 rounded-full text-white font-black text-sm shadow-xl border-2 border-white/70 whitespace-nowrap text-center';
    div.style.background = gradientCss || 'linear-gradient(90deg, #f59e0b, #d97706)';
    div.textContent = text;
    el.bannerLayer.innerHTML = '';
    el.bannerLayer.appendChild(div);
    setTimeout(() => { if (div.parentNode) div.remove(); }, 2700);
  }

  function showRareToast(imo) {
    const div = document.createElement('div');
    div.className = 'rare-toast fixed top-3 left-1/2 px-4 py-2 rounded-2xl bg-[#5c2544] text-white font-extrabold text-xs shadow-lg border-2 border-[#fde047] flex items-center gap-2 whitespace-nowrap';
    div.innerHTML = `<span>✨</span><span>レアいも発見！「${imo.name}」図鑑に登録！</span>`;
    el.toastLayer.innerHTML = '';
    el.toastLayer.appendChild(div);
    setTimeout(() => { if (div.parentNode) div.remove(); }, 2900);
  }

  // 図鑑解放（新規ならtrueを返す）
  function unlockImo(id, opts) {
    const o = opts || {};
    const imo = ALL_BY_ID[id];
    if (!imo) return false;
    const isNew = !save.unlocked.includes(id);
    if (isNew) {
      save.unlocked.push(id);
      saveData(save);
      if (imo.isRare) {
        state.sessionNewRares.push(imo);
        if (!o.silentToast) {
          showRareToast(imo);
          if (!o.skipSound) Sound.rareToast();
        }
      }
    }
    return isNew;
  }

  // ---------------------------------------------------------
  // 画面切り替え & タイトル更新
  // ---------------------------------------------------------
  function showScreen(name) {
    el.screenTitle.classList.toggle('hidden', name !== 'title');
    if (name === 'play') {
      el.screenPlay.classList.remove('hidden');
      el.screenPlay.classList.add('flex');
    } else {
      el.screenPlay.classList.add('hidden');
      el.screenPlay.classList.remove('flex');
    }
    el.screenResult.classList.toggle('hidden', name !== 'result');
  }

  function renderSoundButton() {
    el.soundIcon.textContent = save.soundOn ? '🔊' : '🔇';
    el.soundLabel.textContent = save.soundOn ? '音ON' : '音OFF';
  }

  function refreshTitleScreen() {
    setTheme(null);
    renderSoundButton();
    const totalCount = NORMAL_IMOS.length + RARE_IMOS.length;
    el.titleDexCount.textContent = `${save.unlocked.length}/${totalCount}`;
    el.titleBestStreak.textContent = `${save.bestStreak}問`;
    const bestImo = ALL_BY_ID[save.bestRankId] || NORMAL_IMOS[0];
    el.titleBestRank.textContent = bestImo.name;
    el.titleTotalCorrect.textContent = `${save.totalCorrect}問`;

    // タイトルマスコット：大学いも解放済みなら大学いも、未解放ならいも
    const mascotId = save.unlocked.includes('daigaku') ? 'daigaku' : 'imo';
    el.titleMascot.innerHTML = window.renderImoSvg(mascotId);
  }

  // ---------------------------------------------------------
  // 進化13分割ドットゲージ描画（文字ラベルなし・大学いも位置のみ金色）
  // ---------------------------------------------------------
  function renderEvoGauge(streak) {
    const filledUpTo = Math.min(streak, 12);
    let html = '';
    for (let i = 0; i < 13; i++) {
      const classes = ['evo-dot'];
      if (i === 7) classes.push('daigaku-mark');
      if (i <= filledUpTo) classes.push('filled');
      if (i === filledUpTo) classes.push('current');
      html += `<div class="${classes.join(' ')}"></div>`;
    }
    el.evoGauge.innerHTML = html;
  }

  function updateStageCharacter(imoId, animateJump) {
    state.displayImoId = imoId;
    const imo = ALL_BY_ID[imoId] || NORMAL_IMOS[0];
    const lvText = state.streak >= 12 ? `Lv.${state.streak}` : `Lv.${state.streak}`;
    el.playLevelBadge.textContent = lvText;
    el.playRankName.textContent = imo.name;
    el.playStreak.textContent = String(state.streak);
    el.playMascot.innerHTML = window.renderImoSvg(imoId);
    if (animateJump) {
      el.playMascot.classList.remove('animate-evo-jump');
      void el.playMascot.offsetWidth;
      el.playMascot.classList.add('animate-evo-jump');
    }
    renderEvoGauge(state.streak);
  }

  // ---------------------------------------------------------
  // タイマー制御（10.0秒カウントダウン）
  // ---------------------------------------------------------
  function stopTimer() {
    if (state.timerRaf) {
      cancelAnimationFrame(state.timerRaf);
      state.timerRaf = null;
    }
  }

  function startTimer() {
    stopTimer();
    state.timerStart = performance.now();

    function tick(now) {
      if (!state.playing || state.locked) return;
      const elapsed = (now - state.timerStart) / 1000;
      const remain = Math.max(0, TIME_LIMIT - elapsed);
      const pct = (remain / TIME_LIMIT) * 100;

      el.playTimerText.textContent = `${remain.toFixed(1)}s`;
      el.playTimerBar.style.width = `${pct}%`;

      if (remain <= 2.5) {
        el.playTimerBar.className = 'h-full rounded-full bg-gradient-to-r from-[#ef4444] to-[#dc2626] transition-[width] duration-75';
        el.playTimerText.classList.add('text-[#dc2626]');
      } else if (remain <= 5.0) {
        el.playTimerBar.className = 'h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#eab308] transition-[width] duration-75';
        el.playTimerText.classList.remove('text-[#dc2626]');
      } else {
        el.playTimerBar.className = 'h-full rounded-full bg-gradient-to-r from-[#22c55e] to-[#16a34a] transition-[width] duration-75';
        el.playTimerText.classList.remove('text-[#dc2626]');
      }

      if (remain <= 0) {
        handleTimeout();
        return;
      }
      state.timerRaf = requestAnimationFrame(tick);
    }

    state.timerRaf = requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------
  // ゲーム開始 & 問題表示
  // ---------------------------------------------------------
  function startGame() {
    Sound.unlock();
    Sound.click();
    stopTimer();
    window.QuizEngine.resetSession();

    state.playing = true;
    state.locked = false;
    state.streak = 0;
    state.currentQ = null;
    state.startMutationId = null;
    state.daigakuMutationId = null;
    state.allUnder3Sec = true;
    state.giriCount = 0;
    state.sessionNewRares = [];

    setTheme(null);
    showScreen('play');

    // 深夜0時〜4時台のプレイ：夜ふかしいも判定
    const hour = new Date().getHours();
    if (hour >= 0 && hour <= 4) {
      unlockImo('yofukashi');
    }

    // 開始時の突然変異判定（じゃがいも1%・安納いも1%＝合計2%）
    let initialId = 'imo';
    const r = Math.random();
    if (r < 0.01) {
      initialId = 'jagaimo';
      state.startMutationId = 'jagaimo';
      unlockImo('jagaimo');
    } else if (r < 0.02) {
      initialId = 'anno';
      state.startMutationId = 'anno';
      unlockImo('anno');
    }

    updateStageCharacter(initialId, false);
    loadNextQuestion();
  }

  function loadNextQuestion() {
    state.locked = false;
    const q = window.QuizEngine.nextQuestion(state.streak);
    state.currentQ = q;

    el.playCategoryPill.textContent = `${q.tierLabel}・${q.subject}`;
    el.playQuestionText.textContent = q.q;

    const labels = ['A', 'B', 'C', 'D'];
    el.playChoices.innerHTML = '';
    q.choices.forEach((choiceText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn w-full rounded-2xl px-4 py-3 text-left font-extrabold text-[15px] flex items-center gap-3';
      btn.innerHTML = `
        <span class="font-num w-7 h-7 rounded-xl bg-[#f7e7ef] text-[#8c3f6b] text-sm font-black flex items-center justify-center shrink-0">${labels[idx]}</span>
        <span class="leading-snug flex-1">${escapeHtml(choiceText)}</span>
      `;
      btn.addEventListener('click', () => handleAnswer(idx, btn));
      el.playChoices.appendChild(btn);
    });

    startTimer();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------------------------------------------------------
  // 回答判定・進化・特別演出
  // ---------------------------------------------------------
  function handleAnswer(selectedIdx, clickedBtn) {
    if (!state.playing || state.locked) return;
    state.locked = true;
    stopTimer();

    const elapsed = (performance.now() - state.timerStart) / 1000;
    const remain = Math.max(0, TIME_LIMIT - elapsed);
    const q = state.currentQ;
    const buttons = Array.from(el.playChoices.querySelectorAll('button'));
    buttons.forEach(b => { b.disabled = true; });

    if (selectedIdx === q.answerIndex) {
      // 正解！
      clickedBtn.classList.add('is-correct');
      buttons.forEach((b, i) => { if (i !== selectedIdx) b.classList.add('is-dim'); });

      state.streak += 1;
      save.totalCorrect += 1;

      // 音速いも用：7問目までのスピード記録
      if (state.streak <= 7 && elapsed > 3.0) {
        state.allUnder3Sec = false;
      }

      // ギリギリいも用：残り1.5秒以下で正解
      if (remain <= 1.5) {
        state.giriCount += 1;
        if (state.giriCount >= 3) {
          unlockImo('girigiri');
        }
      }

      // 累計正解レア（熟練いも100問 / いも仙人1000問）
      if (save.totalCorrect >= 100) {
        unlockImo('jukuren');
      }
      let triggeredSenninNow = false;
      if (save.totalCorrect >= 1000 && !save.unlocked.includes('sennin')) {
        triggeredSenninNow = true;
        unlockImo('sennin', { silentToast: true, skipSound: true });
      }

      // 通常進化ランク確定＆図鑑登録
      const normalRank = getNormalRankForStreak(state.streak);
      unlockImo(normalRank.id, { silentToast: true });

      // 表示するキャラIDと特別演出の決定
      let nextDisplayId = normalRank.id;
      let playedSpecialSound = false;

      // 大学いも到達（7問連続正解）
      if (state.streak === 7) {
        // 大学いも到達時の突然変異（スイートポテト1%・干し芋1%＝計2%）
        const mr = Math.random();
        if (mr < 0.01) {
          nextDisplayId = 'sweetpotato';
          state.daigakuMutationId = 'sweetpotato';
          unlockImo('sweetpotato');
        } else if (mr < 0.02) {
          nextDisplayId = 'hoshiimo';
          state.daigakuMutationId = 'hoshiimo';
          unlockImo('hoshiimo');
        }
        // 音速いも判定
        if (state.allUnder3Sec) {
          unlockImo('onsoku');
        }
        Confetti.burst(['#fbbf24', '#f59e0b', '#fef08a', '#d97706', '#ffffff'], 75);
        showCelebrationBanner('✨ 祝！大学いも到達！ ✨', 'linear-gradient(90deg, #f59e0b, #d97706)');
        Sound.fanfareDaigaku();
        playedSpecialSound = true;
      }

      // 神いも到達（11問連続正解）
      if (state.streak === 11) {
        setTheme('kami');
        triggerFlash('#fef9c3');
        Confetti.burst(['#fef08a', '#facc15', '#ffffff', '#f59e0b'], 85);
        showCelebrationBanner('👑 光臨！神いも到達！ 👑', 'linear-gradient(90deg, #eab308, #b45309)');
        Sound.fanfareKami();
        playedSpecialSound = true;
      }

      // 無限いも到達（12問連続正解）
      if (state.streak === 12) {
        setTheme('mugen');
        triggerFlash('#e879f9');
        Confetti.burst(['#f472b6', '#fbbf24', '#34d399', '#38bdf8', '#a855f7'], 100);
        showCelebrationBanner('♾️ 限界突破！無限いも到達！ ♾️', 'linear-gradient(90deg, #a855f7, #0ea5e9)');
        Sound.fanfareMugen();
        playedSpecialSound = true;
      }

      // シンギュラリティいも到達（17問連続正解＝無限いもからさらに5問）
      if (state.streak >= 17) {
        nextDisplayId = 'singularity';
      }
      if (state.streak === 17) {
        unlockImo('singularity', { silentToast: true, skipSound: true });
        setTheme('singularity');
        triggerFlash('#22d3ee');
        Confetti.burst(['#22d3ee', '#818cf8', '#e879f9', '#ffffff'], 115);
        showCelebrationBanner('⚡ 特異点到達！シンギュラリティいも！ ⚡', 'linear-gradient(90deg, #06b6d4, #9333ea)');
        Sound.fanfareSingularity();
        playedSpecialSound = true;
      }

      // いも仙人解放（通算1000問達成の瞬間）
      if (triggeredSenninNow) {
        setTheme('sennin');
        triggerFlash('#a7f3d0');
        Confetti.burst(['#34d399', '#fde047', '#ffffff', '#059669'], 110);
        showCelebrationBanner('☁️ 通算1000問達成！いも仙人解放！ ☁️', 'linear-gradient(90deg, #059669, #d97706)');
        Sound.fanfareSennin();
        playedSpecialSound = true;
      }

      if (!playedSpecialSound) {
        Sound.correct();
      }

      // 最高記録更新
      if (state.streak > save.bestStreak) {
        save.bestStreak = state.streak;
        save.bestRankId = state.streak >= 17 ? 'singularity' : normalRank.id;
      }
      saveData(save);

      updateStageCharacter(nextDisplayId, true);

      setTimeout(() => {
        if (state.playing) loadNextQuestion();
      }, 540);
    } else {
      // 不正解
      Sound.wrong();
      clickedBtn.classList.add('is-wrong');
      if (buttons[q.answerIndex]) buttons[q.answerIndex].classList.add('is-correct');
      el.playStageCard.classList.remove('animate-shake');
      void el.playStageCard.offsetWidth;
      el.playStageCard.classList.add('animate-shake');

      // 留年いも判定：大学いも到達直後の問題（8問目＝streak 7 の状態）で不正解
      let overrideResultId = null;
      if (state.streak === 7) {
        unlockImo('ryunen');
        overrideResultId = 'ryunen';
      }

      setTimeout(() => {
        finishGame('wrong', overrideResultId);
      }, 720);
    }
  }

  function handleTimeout() {
    if (!state.playing || state.locked) return;
    state.locked = true;
    stopTimer();
    Sound.timeout();

    const q = state.currentQ;
    const buttons = Array.from(el.playChoices.querySelectorAll('button'));
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answerIndex) b.classList.add('is-correct');
      else b.classList.add('is-dim');
    });

    // 焼きいも判定：時間切れでゲームオーバー
    unlockImo('yakiimo');

    setTimeout(() => {
      finishGame('timeout', 'yakiimo');
    }, 760);
  }

  // ---------------------------------------------------------
  // リザルト画面
  // ---------------------------------------------------------
  function finishGame(reason, overrideImoId) {
    state.playing = false;
    stopTimer();

    const finalId = overrideImoId || state.displayImoId || getNormalRankForStreak(state.streak).id;
    const finalImo = ALL_BY_ID[finalId] || NORMAL_IMOS[0];

    // 特別4体でフィニッシュした時はテーマを維持
    if (finalImo.special) {
      setTheme(finalImo.special);
    } else {
      setTheme(null);
    }

    el.resultReasonBadge.textContent = reason === 'timeout' ? '⏰ 時間切れ！ホクホクに焼けた…' : '💥 ざんねん！不正解…';
    el.resultRankTitle.textContent = finalImo.name;
    el.resultRankSub.textContent = `Lv.${state.streak} でフィニッシュ`;
    el.resultMascot.innerHTML = window.renderImoSvg(finalId);

    el.resultStreak.textContent = `${state.streak}問`;
    el.resultLevel.textContent = `Lv.${state.streak}`;
    el.resultBest.textContent = `${save.bestStreak}問`;

    // 今回新たに発見したレアいも表示
    if (state.sessionNewRares.length > 0) {
      el.resultNewRares.classList.remove('hidden');
      el.resultNewRares.innerHTML = state.sessionNewRares
        .map(r => `<span class="px-3 py-1 rounded-full bg-[#fef3c7] border border-[#f59e0b] text-[#92400e] text-xs font-black">✨ 新発見：${r.name}</span>`)
        .join('');
    } else {
      el.resultNewRares.classList.add('hidden');
      el.resultNewRares.innerHTML = '';
    }

    // 振り返り＆解説
    const q = state.currentQ;
    if (q) {
      el.resultReviewQ.textContent = q.q;
      el.resultReviewA.textContent = q.correctText;
      el.resultReviewExp.textContent = q.exp;
    }

    showScreen('result');
  }

  // ---------------------------------------------------------
  // いも図鑑モーダル（通常13 / レア12フラット一覧＋ヒント切替）
  // ---------------------------------------------------------
  function openDex() {
    Sound.unlock();
    Sound.click();
    renderDex();
    el.modalDex.classList.remove('hidden');
  }

  function closeDex() {
    Sound.click();
    el.modalDex.classList.add('hidden');
  }

  function renderDex() {
    const total = NORMAL_IMOS.length + RARE_IMOS.length;
    el.dexProgressPill.textContent = `${save.unlocked.length} / ${total}`;

    const isNormal = state.dexTab === 'normal';
    el.tabDexNormal.className = isNormal
      ? 'py-2 rounded-xl text-sm font-black transition-all bg-white text-[#5c2544] shadow-sm'
      : 'py-2 rounded-xl text-sm font-black transition-all text-[#8c6b5a]';
    el.tabDexRare.className = !isNormal
      ? 'py-2 rounded-xl text-sm font-black transition-all bg-white text-[#5c2544] shadow-sm'
      : 'py-2 rounded-xl text-sm font-black transition-all text-[#8c6b5a]';

    el.dexHintBar.classList.toggle('hidden', isNormal);
    el.toggleRareHints.checked = state.showHints;

    const list = isNormal ? NORMAL_IMOS : RARE_IMOS;
    el.dexGrid.innerHTML = '';

    list.forEach(item => {
      const unlocked = save.unlocked.includes(item.id);
      const card = document.createElement('button');
      card.type = 'button';

      let specialClass = '';
      if (unlocked && item.special) {
        specialClass = `card-special-${item.special}`;
      }

      card.className = `bg-white border-2 border-[#eedbc4] rounded-2xl p-2 flex flex-col items-center text-center shadow-xs active:scale-95 transition-transform ${specialClass}`;

      const svgWrapClass = unlocked ? 'w-20 h-20 flex items-center justify-center' : 'w-20 h-20 flex items-center justify-center silhouette-svg';
      const displayName = unlocked ? item.name : '???';
      const subText = !unlocked && !isNormal && state.showHints
        ? `<div class="text-[9px] leading-tight font-bold text-[#b45309] bg-[#fffbeb] rounded-lg px-1.5 py-1 mt-1 w-full line-clamp-3">${typeof item.hint === 'function' ? item.hint(save) : item.hint}</div>`
        : '';

      card.innerHTML = `
        <div class="${svgWrapClass}">${window.renderImoSvg(item.id)}</div>
        <div class="text-[11px] font-black text-[#5c2544] leading-tight mt-0.5 line-clamp-2">${displayName}</div>
        ${subText}
      `;

      card.addEventListener('click', () => openDetail(item, unlocked));
      el.dexGrid.appendChild(card);
    });
  }

  function openDetail(item, unlocked) {
    Sound.click();
    const isRare = !!ALL_BY_ID[item.id].isRare;
    el.detailBadge.textContent = isRare ? 'レアいも' : `通常進化 Lv.${item.lv}`;
    el.detailName.textContent = unlocked ? item.name : '???';

    el.detailSvg.className = unlocked
      ? 'w-48 h-48 mx-auto my-2 flex items-center justify-center rounded-2xl bg-[#fffaf0] border border-[#f3e3cc]'
      : 'w-48 h-48 mx-auto my-2 flex items-center justify-center rounded-2xl bg-[#f8fafc] border border-[#e2e8f0] silhouette-svg';
    el.detailSvg.innerHTML = window.renderImoSvg(item.id);

    if (unlocked) {
      el.detailCondition.textContent = `解放条件：${item.cond}`;
      el.detailDesc.textContent = item.desc;
    } else if (isRare) {
      if (state.showHints) {
        const hintStr = typeof item.hint === 'function' ? item.hint(save) : item.hint;
        el.detailCondition.textContent = `💡 ヒント：${hintStr}`;
      } else {
        el.detailCondition.textContent = '解放条件：？？？（ヒントスイッチONで確認できます）';
      }
      el.detailDesc.textContent = 'まだ見ぬレアいも。いろいろな遊び方を試して発見しよう！';
    } else {
      el.detailCondition.textContent = `解放条件：${item.cond}`;
      el.detailDesc.textContent = '連続正解を重ねてこの姿へ進化させよう！';
    }

    el.modalDetail.classList.remove('hidden');
  }

  function closeDetail() {
    Sound.click();
    el.modalDetail.classList.add('hidden');
  }

  // ---------------------------------------------------------
  // イベントリスナー登録
  // ---------------------------------------------------------
  el.btnSoundToggle.addEventListener('click', () => {
    save.soundOn = !save.soundOn;
    saveData(save);
    renderSoundButton();
    if (save.soundOn) Sound.click();
  });

  el.btnStartGame.addEventListener('click', startGame);
  el.btnRetry.addEventListener('click', startGame);
  el.btnBackTitle.addEventListener('click', () => {
    Sound.click();
    refreshTitleScreen();
    showScreen('title');
  });

  el.btnOpenDexTitle.addEventListener('click', openDex);
  el.btnOpenDexResult.addEventListener('click', openDex);
  el.btnCloseDex.addEventListener('click', closeDex);
  el.modalDex.addEventListener('click', (e) => {
    if (e.target === el.modalDex) closeDex();
  });

  el.tabDexNormal.addEventListener('click', () => {
    Sound.click();
    state.dexTab = 'normal';
    renderDex();
  });
  el.tabDexRare.addEventListener('click', () => {
    Sound.click();
    state.dexTab = 'rare';
    renderDex();
  });
  el.toggleRareHints.addEventListener('change', (e) => {
    Sound.click();
    state.showHints = e.target.checked;
    renderDex();
  });

  el.btnCloseDetail.addEventListener('click', closeDetail);
  el.modalDetail.addEventListener('click', (e) => {
    if (e.target === el.modalDetail) closeDetail();
  });

  // 初期化
  refreshTitleScreen();
  showScreen('title');
})();
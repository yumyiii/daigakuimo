/* =========================================================
   目指せ！大学いも - 結果画像生成＆Xシェアモジュール (share.js)
   ・1200×675（X最適16:9）リザルトカードPNG自動生成
   ・カード内レイアウト最適化（絵文字バーなし・すっきりカード版）
   ・Web Share API / Xポスト / 長押し保存対応
   ========================================================= */
(function () {
  'use strict';

  const SAVE_KEY = 'daigakuimo_save_v10';
  const TOTAL_DEX = 25;
  const HASHTAG = '#目指せ大学いも';

  // カードの背景テーマ定義
  const CARD_THEMES = {
    default: {
      bg1: '#fff9ee', bg2: '#fcebd0', dot: '#ecd3aa',
      panel: '#ffffff', panelBorder: '#ebd2b4',
      title: '#5c2544', sub: '#8c5a46', accent: '#d97706',
      statBg: '#fff8ec', statBorder: '#f0d9b8', statLabel: '#9a6b56', statVal: '#5c2544',
      pillBg: '#fef3c7', pillText: '#b45309',
      halo: 'rgba(245, 158, 11, 0.16)', footer: '#9a6b56', isDark: false
    },
    daigaku: {
      bg1: '#fffbeb', bg2: '#fde68a', dot: '#f5c249',
      panel: '#ffffff', panelBorder: '#f59e0b',
      title: '#78350f', sub: '#b45309', accent: '#d97706',
      statBg: '#fffbeb', statBorder: '#fcd34d', statLabel: '#b45309', statVal: '#78350f',
      pillBg: '#f59e0b', pillText: '#ffffff',
      halo: 'rgba(245, 158, 11, 0.28)', footer: '#92400e', isDark: false
    },
    kami: {
      bg1: '#fffef5', bg2: '#fef08a', dot: '#eab308',
      panel: '#ffffff', panelBorder: '#eab308',
      title: '#713f12', sub: '#a16207', accent: '#ca8a04',
      statBg: '#fefce8', statBorder: '#fde047', statLabel: '#a16207', statVal: '#713f12',
      pillBg: '#ca8a04', pillText: '#ffffff',
      halo: 'rgba(250, 204, 21, 0.36)', footer: '#854d0e', isDark: false
    },
    mugen: {
      bg1: '#1b133d', bg2: '#0f172a', dot: 'rgba(192, 132, 252, 0.25)',
      panel: 'rgba(30, 27, 75, 0.88)', panelBorder: '#a855f7',
      title: '#ffffff', sub: '#c4b5fd', accent: '#38bdf8',
      statBg: 'rgba(15, 23, 42, 0.72)', statBorder: '#6366f1', statLabel: '#a5b4fc', statVal: '#f8fafc',
      pillBg: '#9333ea', pillText: '#ffffff',
      halo: 'rgba(168, 85, 247, 0.38)', footer: '#cbd5e1', isDark: true
    },
    singularity: {
      bg1: '#060a1a', bg2: '#111827', dot: 'rgba(34, 211, 238, 0.22)',
      panel: 'rgba(15, 23, 42, 0.9)', panelBorder: '#22d3ee',
      title: '#ecfeff', sub: '#67e8f9', accent: '#e879f9',
      statBg: 'rgba(2, 6, 23, 0.78)', statBorder: '#0891b2', statLabel: '#67e8f9', statVal: '#ffffff',
      pillBg: '#0891b2', pillText: '#ffffff',
      halo: 'rgba(34, 211, 238, 0.34)', footer: '#67e8f9', isDark: true
    },
    sennin: {
      bg1: '#ecfdf5', bg2: '#fef9c3', dot: '#86efac',
      panel: '#ffffff', panelBorder: '#10b981',
      title: '#064e3b', sub: '#047857', accent: '#d97706',
      statBg: '#f0fdf4', statBorder: '#6ee7b7', statLabel: '#047857', statVal: '#064e3b',
      pillBg: '#059669', pillText: '#ffffff',
      halo: 'rgba(16, 185, 129, 0.24)', footer: '#065f46', isDark: false
    }
  };

  let lastBlob = null;
  let lastDataUrl = '';
  let lastShareText = '';

  // ---------------------------------------------------------
  // 現在のリザルト情報をDOMとlocalStorageから取得
  // ---------------------------------------------------------
  function collectResultData() {
    const mascotSvg = document.querySelector('#result-mascot svg');
    const imoId = (mascotSvg && mascotSvg.getAttribute('aria-label')) || 'imo';
    const rankName = (document.getElementById('result-rank-title')?.textContent || 'いも').trim();
    const reasonText = (document.getElementById('result-reason-badge')?.textContent || '').trim();
    const isTimeout = reasonText.includes('時間切れ');

    const streakRaw = document.getElementById('result-streak')?.textContent || '0';
    const bestRaw = document.getElementById('result-best')?.textContent || '0';
    const streak = parseInt(streakRaw.replace(/[^\d]/g, ''), 10) || 0;
    const bestStreak = parseInt(bestRaw.replace(/[^\d]/g, ''), 10) || 0;

    const newRareNodes = Array.from(document.querySelectorAll('#result-new-rares span'));
    const newRares = newRareNodes
      .map(n => n.textContent.replace(/^✨\s*新発見[：:]\s*/, '').trim())
      .filter(Boolean);

    let unlockedCount = 1;
    let totalCorrect = 0;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.unlocked)) unlockedCount = parsed.unlocked.length;
        totalCorrect = Number(parsed.totalCorrect) || 0;
      }
    } catch (_) {}

    return {
      imoId,
      rankName,
      isTimeout,
      streak,
      bestStreak,
      unlockedCount,
      totalCorrect,
      newRares
    };
  }

  // X投稿用テキスト生成
  function buildShareText(data) {
    const lines = [
      '🍠 目指せ！大学いも',
      `結果：${data.rankName}（${data.streak}問連続正解！）`,
      `📖 いも図鑑：${data.unlockedCount}/${TOTAL_DEX}`
    ];
    if (data.newRares.length > 0) {
      lines.push(`✨ 新発見：${data.newRares.join('・')}！`);
    }
    lines.push(HASHTAG);

    const loc = window.location;
    if (
      (loc.protocol === 'https:' || loc.protocol === 'http:') &&
      loc.hostname &&
      loc.hostname !== 'localhost' &&
      loc.hostname !== '127.0.0.1'
    ) {
      lines.push(loc.origin + loc.pathname);
    }
    return lines.join('\n');
  }

  // ---------------------------------------------------------
  // Canvas描画ユーティリティ
  // ---------------------------------------------------------
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawFitText(ctx, text, x, y, maxWidth, baseSize, minSize, weight, color, align) {
    let size = baseSize;
    const fontFamily = "'M PLUS Rounded 1c', 'Fredoka', 'Hiragino Maru Gothic ProN', 'Yu Gothic', sans-serif";
    while (size > minSize) {
      ctx.font = `${weight} ${size}px ${fontFamily}`;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 2;
    }
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
  }

  // SVGをiOS Safari / WebView安全形式でImageへ変換
  function loadImoImage(imoId) {
    return new Promise((resolve) => {
      if (typeof window.renderImoSvg !== 'function') {
        resolve(null);
        return;
      }
      let svgStr = window.renderImoSvg(imoId, { className: '' });
      svgStr = svgStr.replace(
        '<svg ',
        '<svg width="460" height="460" style="font-family:\'Hiragino Maru Gothic ProN\',\'Yu Gothic\',sans-serif;" '
      );

      const img = new Image();
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      }, 2000);

      img.onload = () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(img);
        }
      };
      img.onerror = () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(null);
        }
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    });
  }

  // ---------------------------------------------------------
  // 1200×675 結果カードPNG生成（絵文字バーなしのすっきりレイアウト）
  // ---------------------------------------------------------
  async function generateResultCard(data) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) {}
    }

    const W = 1200;
    const H = 675;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const themeKey = CARD_THEMES[data.imoId] ? data.imoId : 'default';
    const t = CARD_THEMES[themeKey];

    // 1. 背景グラデーション
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, t.bg1);
    bgGrad.addColorStop(1, t.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. 背景パターン
    if (themeKey === 'singularity') {
      ctx.strokeStyle = t.dot;
      ctx.lineWidth = 1.5;
      for (let gx = 0; gx < W; gx += 42) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 42) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }
    } else {
      ctx.fillStyle = t.dot;
      for (let dx = 22; dx < W; dx += 36) {
        for (let dy = 22; dy < H; dy += 36) {
          ctx.beginPath();
          ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 3. メインカード枠
    ctx.save();
    ctx.shadowColor = t.isDark ? 'rgba(0,0,0,0.45)' : 'rgba(92,37,68,0.14)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    roundRectPath(ctx, 44, 42, W - 88, H - 84, 38);
    ctx.fillStyle = t.panel;
    ctx.fill();
    ctx.restore();

    roundRectPath(ctx, 44, 42, W - 88, H - 84, 38);
    ctx.lineWidth = 5;
    ctx.strokeStyle = t.panelBorder;
    ctx.stroke();

    // 4. 左側：キャラステージ＆後光
    const cx = 290;
    const cy = 326;
    const haloGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 204);
    haloGrad.addColorStop(0, t.halo);
    haloGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 204, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 180, 0, Math.PI * 2);
    ctx.fillStyle = t.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,249,238,0.85)';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = t.panelBorder;
    ctx.stroke();

    const imoImg = await loadImoImage(data.imoId);
    if (imoImg) {
      ctx.drawImage(imoImg, cx - 174, cy - 178, 348, 348);
    }

    // キャラ下のLvバッジ
    roundRectPath(ctx, cx - 84, 526, 168, 48, 24);
    ctx.fillStyle = t.pillBg;
    ctx.fill();
    drawFitText(ctx, `Lv.${data.streak}`, cx, 551, 144, 27, 18, '900', t.pillText, 'center');

    // 5. 右側：タイトル・称号・記録（余白を活かしてゆったり配置）
    const rx = 524;
    const rMaxW = 588;

    // タイトルラベル
    roundRectPath(ctx, rx, 98, 278, 46, 23);
    ctx.fillStyle = t.pillBg;
    ctx.fill();
    drawFitText(ctx, '🍠 目指せ！大学いも', rx + 139, 122, 256, 23, 16, '900', t.pillText, 'center');

    // 結果サブ理由
    const subLabel = data.isTimeout ? '⏰ 時間切れでフィニッシュ！' : '1問10秒 4択クイズ進化ゲーム';
    drawFitText(ctx, subLabel, rx + 296, 122, 290, 20, 14, '800', t.sub, 'left');

    // 到達称号（大きめに強調）
    drawFitText(ctx, data.rankName, rx, 224, rMaxW, 74, 36, '900', t.title, 'left');

    // 連続正解キャッチ
    const catchCopy = data.streak >= 17
      ? `⚡ 驚異の ${data.streak} 問連続正解で特異点到達！`
      : data.streak >= 7
        ? `🎉 ${data.streak} 問連続正解！大学いもレベル突破！`
        : `${data.streak} 問連続正解でフィニッシュ！`;
    drawFitText(ctx, catchCopy, rx, 296, rMaxW, 28, 18, '800', t.accent, 'left');

    // 3つのステータスボックス（少し背を高くして存在感アップ）
    const stats = [
      { label: '連続正解', value: `${data.streak}問` },
      { label: '歴代最高', value: `${data.bestStreak}問` },
      { label: 'いも図鑑', value: `${data.unlockedCount}/${TOTAL_DEX}` }
    ];
    const boxGap = 18;
    const boxW = (rMaxW - boxGap * 2) / 3;
    const boxY = 352;
    const boxH = 132;

    stats.forEach((st, idx) => {
      const bx = rx + idx * (boxW + boxGap);
      roundRectPath(ctx, bx, boxY, boxW, boxH, 24);
      ctx.fillStyle = t.statBg;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = t.statBorder;
      ctx.stroke();

      drawFitText(ctx, st.label, bx + boxW / 2, boxY + 38, boxW - 20, 21, 14, '800', t.statLabel, 'center');
      drawFitText(ctx, st.value, bx + boxW / 2, boxY + 88, boxW - 20, 42, 24, '900', t.statVal, 'center');
    });

    // 新発見レアバッジ or フッター
    if (data.newRares.length > 0) {
      roundRectPath(ctx, rx, 514, rMaxW, 54, 27);
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();
      drawFitText(
        ctx,
        `✨ 新レア発見：${data.newRares.join('・')}！`,
        rx + rMaxW / 2,
        542,
        rMaxW - 32,
        24,
        15,
        '900',
        '#92400e',
        'center'
      );
      drawFitText(ctx, HASHTAG, W - 74, H - 60, 260, 18, 14, '800', t.footer, 'right');
    } else {
      drawFitText(ctx, `${HASHTAG}  |  あなたは何いもまで進化できる？`, rx, 544, rMaxW, 23, 15, '800', t.footer, 'left');
    }

    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    return { dataUrl, blob };
  }

  // ---------------------------------------------------------
  // クリップボードコピー（WebView互換フォールバック付き）
  // ---------------------------------------------------------
  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  function openXIntent(text) {
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) {
      // ポップアップがブロックされた環境向けフォールバック
      window.location.href = url;
    }
  }

  function downloadPng(dataUrl, streak) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `daigakuimo_lv${streak}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // ---------------------------------------------------------
  // UI自動注入（リザルト画面のシェアボタン＋画像プレビューモーダル）
  // ---------------------------------------------------------
  function injectShareUI() {
    const retryBtn = document.getElementById('btn-retry');
    if (retryBtn && !document.getElementById('share-action-row')) {
      const row = document.createElement('div');
      row.id = 'share-action-row';
      row.className = 'grid grid-cols-3 gap-2 mb-1';
      row.innerHTML = `
        <button id="btn-share-card" type="button"
          class="btn-3d col-span-2 rounded-2xl py-3 px-3 text-sm font-black text-white bg-[#0f172a] shadow-[0_4px_0_#020617] flex items-center justify-center gap-1.5 whitespace-nowrap">
          <span>🖼️</span>
          <span>結果画像をシェア</span>
        </button>
        <button id="btn-share-x-quick" type="button"
          class="btn-3d col-span-1 rounded-2xl py-3 px-2 text-sm font-black text-white bg-[#1d9bf0] shadow-[0_4px_0_#0c6ba8] flex items-center justify-center gap-1 whitespace-nowrap">
          <span>𝕏</span>
          <span>ポスト</span>
        </button>
      `;
      retryBtn.parentNode.insertBefore(row, retryBtn);
    }

    if (!document.getElementById('modal-share')) {
      const modal = document.createElement('div');
      modal.id = 'modal-share';
      modal.className = 'hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3';
      modal.innerHTML = `
        <div class="bg-[#fff9ee] w-full max-w-md rounded-[28px] border-2 border-[#ebd2b4] shadow-2xl p-4 text-center relative animate-pop">
          <div class="flex items-center justify-between mb-2.5">
            <h3 class="text-base font-black text-[#5c2544] flex items-center gap-1.5">
              <span>🖼️</span>
              <span>結果シェアカード</span>
            </h3>
            <button id="btn-close-share" type="button" class="w-8 h-8 rounded-full bg-[#f5e8dc] text-[#5c2544] font-black text-base flex items-center justify-center">✕</button>
          </div>

          <div class="rounded-2xl overflow-hidden border-2 border-[#ebd2b4] bg-white shadow-md mb-2">
            <img id="share-preview-img" alt="結果カード"
              style="-webkit-touch-callout: default; user-select: auto; pointer-events: auto;"
              class="w-full h-auto block" />
          </div>

          <p id="share-status-msg" class="text-[11px] font-extrabold text-[#9a6b56] mb-3">
            💡 スマホは上の画像を長押しでも保存できます
          </p>

          <div class="flex flex-col gap-2">
            <button id="btn-native-share" type="button"
              class="btn-3d w-full rounded-2xl py-3.5 text-sm font-black text-white bg-[#0f172a] shadow-[0_4px_0_#020617] flex items-center justify-center gap-2">
              <span>📤</span>
              <span>画像つきでシェア（Xなど）</span>
            </button>
            <div class="grid grid-cols-2 gap-2">
              <button id="btn-copy-open-x" type="button"
                class="btn-3d btn-secondary rounded-2xl py-2.5 px-2 text-xs font-black flex items-center justify-center gap-1 whitespace-nowrap">
                <span>𝕏</span>
                <span>文章コピー＆Xへ</span>
              </button>
              <button id="btn-download-card" type="button"
                class="btn-3d btn-secondary rounded-2xl py-2.5 px-2 text-xs font-black flex items-center justify-center gap-1 whitespace-nowrap">
                <span>💾</span>
                <span>画像を保存</span>
              </button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
  }

  function setStatus(msg) {
    const node = document.getElementById('share-status-msg');
    if (node) node.textContent = msg;
  }

  function bindEvents() {
    const modal = document.getElementById('modal-share');
    const previewImg = document.getElementById('share-preview-img');
    const btnShareCard = document.getElementById('btn-share-card');
    const btnQuickX = document.getElementById('btn-share-x-quick');
    const btnClose = document.getElementById('btn-close-share');
    const btnNative = document.getElementById('btn-native-share');
    const btnCopyOpenX = document.getElementById('btn-copy-open-x');
    const btnDownload = document.getElementById('btn-download-card');

    if (!btnShareCard || !modal) return;

    btnShareCard.addEventListener('click', async () => {
      const data = collectResultData();
      lastShareText = buildShareText(data);
      setStatus('⏳ 結果カードを作成中...');
      modal.classList.remove('hidden');

      const { dataUrl, blob } = await generateResultCard(data);
      lastDataUrl = dataUrl;
      lastBlob = blob;
      previewImg.src = dataUrl;
      setStatus('💡 公開URLをSafariで開くと画像つきシェア・保存が使えます');
    });

    btnQuickX.addEventListener('click', () => {
      const data = collectResultData();
      openXIntent(buildShareText(data));
    });

    btnClose.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });

    btnNative.addEventListener('click', async () => {
      const data = collectResultData();
      const text = lastShareText || buildShareText(data);
      if (lastBlob && navigator.share) {
        try {
          const file = new File([lastBlob], `daigakuimo_lv${data.streak}.png`, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: '目指せ！大学いも',
              text,
              files: [file]
            });
            setStatus('✅ シェア画面を開きました！');
            return;
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      await copyText(text);
      if (lastDataUrl) downloadPng(lastDataUrl, data.streak);
      setStatus('📋 投稿文をコピーしました！（公開URL＋Safariで画像共有が使えます）');
    });

    btnCopyOpenX.addEventListener('click', async () => {
      const data = collectResultData();
      const text = lastShareText || buildShareText(data);
      await copyText(text);
      setStatus('📋 投稿文をコピーしてXを開きます');
      openXIntent(text);
    });

    btnDownload.addEventListener('click', () => {
      const data = collectResultData();
      if (lastDataUrl) {
        downloadPng(lastDataUrl, data.streak);
        setStatus('💾 保存を開始しました（反応しない場合は画像を長押し保存！）');
      }
    });
  }

  function init() {
    injectShareUI();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
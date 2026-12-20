/* =========================================================
   目指せ！大学いも - 全25体 超リッチSVGレンダラー (svgs.js)
   viewBox="0 0 160 160" 統一 / ID衝突防止UID対応
   ========================================================= */
(function (global) {
  'use strict';

  let _svgUid = 0;

  // 共通のさつまいも本体グラデーション＆ソフト影
  function baseDefs(u, opts) {
    const o = opts || {};
    const c1 = o.c1 || '#d0729f';
    const c2 = o.c2 || '#a14878';
    const c3 = o.c3 || '#6f2952';
    const hi = o.hi || '#f7cbe0';
    return `
      <radialGradient id="body_${u}" cx="36%" cy="28%" r="70%">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="56%" stop-color="${c2}" />
        <stop offset="100%" stop-color="${c3}" />
      </radialGradient>
      <linearGradient id="hi_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${hi}" stop-opacity="0.72" />
        <stop offset="100%" stop-color="${hi}" stop-opacity="0" />
      </linearGradient>
      <radialGradient id="shadow_${u}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#4a2e2b" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#4a2e2b" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="gold_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a" />
        <stop offset="48%" stop-color="#f59e0b" />
        <stop offset="100%" stop-color="#b45309" />
      </linearGradient>
    `;
  }

  // 地面ドロップシャドウ
  function groundShadow(u, cy, rx) {
    return `<ellipse cx="80" cy="${cy || 143}" rx="${rx || 38}" ry="7.5" fill="url(#shadow_${u})" />`;
  }

  // 標準さつまいもシルエット（温かみのある濃茶主線・立体ハイライト・えくぼ）
  function imoBody(u, opts) {
    const o = opts || {};
    const stroke = o.stroke || '#4a2338';
    const fill = o.fill || `url(#body_${u})`;
    const dy = o.dy || 0;
    const hideDimples = !!o.hideDimples;
    const hideRoots = !!o.hideRoots;
    return `
      <g transform="translate(0,${dy})">
        ${hideRoots ? '' : `
          <path d="M51 112 Q45 117 42 115 M109 110 Q115 114 118 111 M80 135 Q79 141 82 143" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.55"/>
        `}
        <path d="M80 42 C104 42, 118 64, 116 93 C114 119, 100 136, 80 136 C60 136, 46 119, 44 93 C42 64, 56 42, 80 42 Z"
              fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round" />
        <path d="M62 54 C53 66, 51 84, 55 103 C57 110, 62 106, 61 95 C59 80, 61 67, 68 58 C71 54, 65 50, 62 54 Z"
              fill="url(#hi_${u})" />
        <ellipse cx="64" cy="57" rx="5.5" ry="2.8" transform="rotate(-28 64 57)" fill="#ffffff" opacity="0.34" />
        ${hideDimples ? '' : `
          <circle cx="54" cy="96" r="1.4" fill="${stroke}" opacity="0.28" />
          <circle cx="106" cy="92" r="1.4" fill="${stroke}" opacity="0.28" />
          <circle cx="99" cy="118" r="1.3" fill="${stroke}" opacity="0.24" />
          <circle cx="60" cy="117" r="1.2" fill="${stroke}" opacity="0.24" />
        `}
      </g>
    `;
  }

  // ちっちゃい手足
  function limbs(opts) {
    const o = opts || {};
    const stroke = o.stroke || '#4a2338';
    const dy = o.dy || 0;
    const armL = o.armL || 'M46 95 Q35 101 38 109';
    const armR = o.armR || 'M114 95 Q125 101 122 109';
    const legs = o.noLegs ? '' : `
      <path d="M67 134 L65 142 M61 142 L68 142" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      <path d="M93 134 L95 142 M92 142 L99 142" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    `;
    return `
      <g transform="translate(0,${dy})">
        <path d="${armL}" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round" fill="none" />
        <path d="${armR}" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round" fill="none" />
        ${legs}
      </g>
    `;
  }

  // 表情バリエーション
  function face(style, opts) {
    const o = opts || {};
    const dy = o.dy || 0;
    const ink = o.ink || '#3b1929';
    const cheek = o.cheek || '#ff8fa3';
    const cheekOp = o.cheekOp != null ? o.cheekOp : 0.62;
    let inner = '';

    if (style === 'happy' || style === 'normal') {
      inner = `
        <ellipse cx="67" cy="83" rx="4.2" ry="4.8" fill="${ink}" />
        <circle cx="65.6" cy="81.3" r="1.5" fill="#fff" />
        <ellipse cx="93" cy="83" rx="4.2" ry="4.8" fill="${ink}" />
        <circle cx="91.6" cy="81.3" r="1.5" fill="#fff" />
        <ellipse cx="59" cy="90" rx="5.5" ry="3.2" fill="${cheek}" opacity="${cheekOp}" />
        <ellipse cx="101" cy="90" rx="5.5" ry="3.2" fill="${cheek}" opacity="${cheekOp}" />
        <path d="M74 91 Q80 97.5 86 91" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" fill="none" />
      `;
    } else if (style === 'sparkle') {
      inner = `
        <ellipse cx="67" cy="83" rx="4.6" ry="5.2" fill="${ink}" />
        <circle cx="65.4" cy="81" r="1.8" fill="#fff" />
        <circle cx="68.5" cy="84.8" r="0.9" fill="#fff" />
        <ellipse cx="93" cy="83" rx="4.6" ry="5.2" fill="${ink}" />
        <circle cx="91.4" cy="81" r="1.8" fill="#fff" />
        <circle cx="94.5" cy="84.8" r="0.9" fill="#fff" />
        <ellipse cx="59" cy="90.5" rx="5.8" ry="3.4" fill="${cheek}" opacity="${cheekOp}" />
        <ellipse cx="101" cy="90.5" rx="5.8" ry="3.4" fill="${cheek}" opacity="${cheekOp}" />
        <path d="M73 90.5 Q80 99 87 90.5 Z" fill="#f472b6" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round" />
      `;
    } else if (style === 'baby') {
      inner = `
        <circle cx="68" cy="83" r="4.5" fill="${ink}" />
        <circle cx="66.5" cy="81.2" r="1.8" fill="#fff" />
        <circle cx="92" cy="83" r="4.5" fill="${ink}" />
        <circle cx="90.5" cy="81.2" r="1.8" fill="#fff" />
        <ellipse cx="59" cy="90" rx="6.2" ry="3.8" fill="#ff7aa2" opacity="0.72" />
        <ellipse cx="101" cy="90" rx="6.2" ry="3.8" fill="#ff7aa2" opacity="0.72" />
      `;
    } else if (style === 'confident') {
      inner = `
        <path d="M62 76 L72 78.5" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" />
        <path d="M98 76 L88 78.5" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" />
        <ellipse cx="67.5" cy="83.5" rx="4" ry="4.4" fill="${ink}" />
        <circle cx="66.2" cy="82" r="1.4" fill="#fff" />
        <ellipse cx="92.5" cy="83.5" rx="4" ry="4.4" fill="${ink}" />
        <circle cx="91.2" cy="82" r="1.4" fill="#fff" />
        <ellipse cx="59" cy="90" rx="5" ry="2.8" fill="${cheek}" opacity="0.48" />
        <ellipse cx="101" cy="90" rx="5" ry="2.8" fill="${cheek}" opacity="0.48" />
        <path d="M74 92 Q80 96.5 87 90.5" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" fill="none" />
      `;
    } else if (style === 'wise') {
      inner = `
        <path d="M62 84 Q67.5 79.5 73 84" stroke="${ink}" stroke-width="2.7" stroke-linecap="round" fill="none" />
        <path d="M87 84 Q92.5 79.5 98 84" stroke="${ink}" stroke-width="2.7" stroke-linecap="round" fill="none" />
        <ellipse cx="59" cy="90" rx="5.2" ry="3" fill="${cheek}" opacity="0.55" />
        <ellipse cx="101" cy="90" rx="5.2" ry="3" fill="${cheek}" opacity="0.55" />
        <path d="M74.5 91.5 Q80 96 85.5 91.5" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" fill="none" />
      `;
    } else if (style === 'sleepy') {
      inner = `
        <path d="M62 82.5 L73 82.5" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />
        <path d="M64 82.5 A3.5 3.5 0 0 0 71 82.5" fill="${ink}" />
        <path d="M87 82.5 L98 82.5" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />
        <path d="M89 82.5 A3.5 3.5 0 0 0 96 82.5" fill="${ink}" />
        <path d="M64 88.5 Q67.5 90.5 71 88.5" stroke="#6366f1" stroke-width="1.4" fill="none" opacity="0.55" />
        <path d="M89 88.5 Q92.5 90.5 96 88.5" stroke="#6366f1" stroke-width="1.4" fill="none" opacity="0.55" />
        <ellipse cx="58.5" cy="91" rx="4.8" ry="2.8" fill="${cheek}" opacity="0.45" />
        <ellipse cx="101.5" cy="91" rx="4.8" ry="2.8" fill="${cheek}" opacity="0.45" />
        <ellipse cx="80" cy="94" rx="3.2" ry="3.8" fill="#f472b6" stroke="${ink}" stroke-width="2" />
      `;
    } else if (style === 'sad') {
      inner = `
        <path d="M62 79 Q67 76 72 78" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" fill="none" />
        <path d="M98 79 Q93 76 88 78" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" fill="none" />
        <ellipse cx="67.5" cy="84" rx="4" ry="4.4" fill="${ink}" />
        <circle cx="66.2" cy="82.2" r="1.4" fill="#fff" />
        <ellipse cx="92.5" cy="84" rx="4" ry="4.4" fill="${ink}" />
        <circle cx="91.2" cy="82.2" r="1.4" fill="#fff" />
        <path d="M64 90 Q67.5 92.2 71 90" stroke="#475569" stroke-width="1.5" fill="none" opacity="0.6" />
        <path d="M89 90 Q92.5 92.2 96 90" stroke="#475569" stroke-width="1.5" fill="none" opacity="0.6" />
        <path d="M63 87 Q60 93 63 95 Q66 93 63 87 Z" fill="#60a5fa" />
        <path d="M74 96 Q80 91 86 96" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" fill="none" />
      `;
    } else if (style === 'sweat') {
      inner = `
        <path d="M62 82 L72 85 L62 88" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
        <path d="M98 82 L88 85 L98 88" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
        <ellipse cx="59" cy="91.5" rx="5.5" ry="3.2" fill="${cheek}" opacity="0.65" />
        <ellipse cx="101" cy="91.5" rx="5.5" ry="3.2" fill="${cheek}" opacity="0.65" />
        <path d="M73 94 Q76.5 91 80 94 Q83.5 97 87 94" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" fill="none" />
      `;
    } else if (style === 'cyber') {
      inner = `
        <ellipse cx="67.5" cy="83.5" rx="4.4" ry="5" fill="#22d3ee" filter="drop-shadow(0 0 4px #22d3ee)" />
        <circle cx="67.5" cy="83.5" r="2" fill="#ffffff" />
        <ellipse cx="92.5" cy="83.5" rx="4.4" ry="5" fill="#e879f9" filter="drop-shadow(0 0 4px #e879f9)" />
        <circle cx="92.5" cy="83.5" r="2" fill="#ffffff" />
        <path d="M74 93 Q80 97.5 86 93" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round" fill="none" />
      `;
    }
    return `<g transform="translate(0,${dy})">${inner}</g>`;
  }

  // 全25体の描画関数マップ
  const RENDERERS = {
    /* 0. いも */
    imo: (u) => `
      <defs>${baseDefs(u)}</defs>
      ${groundShadow(u, 143, 36)}
      <!-- 頭上のちいさな新芽と土の粒 -->
      <path d="M80 44 Q77 32 68 29 Q72 39 80 41 Z" fill="#4ade80" stroke="#166534" stroke-width="2" stroke-linejoin="round" />
      <path d="M80 44 Q85 31 94 31 Q88 41 80 42 Z" fill="#22c55e" stroke="#166534" stroke-width="2" stroke-linejoin="round" />
      ${limbs()}
      ${imoBody(u)}
      ${face('normal')}
      <circle cx="52" cy="141" r="2.5" fill="#8b5a2b" opacity="0.6" />
      <circle cx="107" cy="140" r="3" fill="#8b5a2b" opacity="0.55" />
      <circle cx="113" cy="143" r="1.8" fill="#8b5a2b" opacity="0.45" />
    `,

    /* 1. 赤ちゃんいも */
    akachan: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#dc86ae', c2: '#b25987', c3: '#7f325d' })}
        <linearGradient id="bib_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fff1f2" />
          <stop offset="100%" stop-color="#fbcfe8" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 143, 35)}
      ${limbs({ armL: 'M48 97 Q38 92 40 85', armR: 'M112 97 Q122 92 120 85' })}
      ${imoBody(u)}
      <!-- くるん前髪 -->
      <path d="M80 43 C74 33, 86 28, 88 37 C89 41, 83 43, 81 39" fill="none" stroke="#4a2338" stroke-width="2.8" stroke-linecap="round" />
      <!-- レース付きよだれかけ -->
      <path d="M58 103 Q80 110 102 103 C103 118 93 128 80 128 C67 128 57 118 58 103 Z"
            fill="url(#bib_${u})" stroke="#be185d" stroke-width="2.2" />
      <path d="M62 117 Q66 123 71 119 Q75 125 80 121 Q85 125 89 119 Q94 123 98 117"
            fill="none" stroke="#f472b6" stroke-width="1.6" stroke-linecap="round" />
      <circle cx="80" cy="113" r="3.4" fill="#fb7185" />
      <circle cx="77" cy="111.5" r="2" fill="#fda4af" />
      <circle cx="83" cy="111.5" r="2" fill="#fda4af" />
      ${face('baby')}
      <!-- おしゃぶり -->
      <ellipse cx="80" cy="94.5" rx="9" ry="6.2" fill="#fde047" stroke="#b45309" stroke-width="2" />
      <circle cx="80" cy="94.5" r="3.4" fill="#fb923c" stroke="#b45309" stroke-width="1.6" />
      <path d="M76 97 C76 104, 84 104, 84 97" fill="none" stroke="#f59e0b" stroke-width="2.4" />
    `,

    /* 2. 乳児いも */
    nyuji: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#d87fa9', c2: '#ac5081', c3: '#7a2d58' })}
        <linearGradient id="bonnet_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#e0f2fe" />
          <stop offset="100%" stop-color="#93c5fd" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 143, 37)}
      ${limbs({ armL: 'M47 95 Q34 90 33 81', armR: 'M113 95 Q125 90 125 81' })}
      ${imoBody(u)}
      <!-- フリル付きベビーボンネット -->
      <path d="M51 64 C51 40, 109 40, 109 64 C98 56, 62 56, 51 64 Z"
            fill="url(#bonnet_${u})" stroke="#2563eb" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M53 63 Q60 57 67 61 Q73 56 80 60 Q87 56 93 61 Q100 57 107 63"
            fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
      <circle cx="80" cy="45" r="4.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1.6" />
      <!-- 水色ロンパース下部 -->
      <path d="M47 104 Q80 111 113 104 C110 124 98 135 80 135 C62 135 50 124 47 104 Z"
            fill="#bae6fd" stroke="#0284c7" stroke-width="2.2" />
      <circle cx="67" cy="117" r="2.2" fill="#ffffff" />
      <circle cx="80" cy="122" r="2.2" fill="#ffffff" />
      <circle cx="93" cy="117" r="2.2" fill="#ffffff" />
      ${face('sparkle')}
      <!-- 左手：哺乳瓶 -->
      <g transform="translate(21,62) rotate(-18)">
        <rect x="4" y="10" width="13" height="22" rx="4" fill="#ffffff" stroke="#64748b" stroke-width="2" />
        <rect x="6" y="18" width="9" height="12" rx="2" fill="#fef9c3" />
        <line x1="6" y1="15" x2="10" y2="15" stroke="#94a3b8" stroke-width="1.3" />
        <line x1="6" y1="20" x2="10" y2="20" stroke="#94a3b8" stroke-width="1.3" />
        <rect x="3" y="6" width="15" height="5" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="1.6" />
        <path d="M8 6 Q10.5 -2 13 6 Z" fill="#fde68a" stroke="#b45309" stroke-width="1.5" />
      </g>
      <!-- 右手：カラフルなガラガラ -->
      <g transform="translate(116,60) rotate(22)">
        <line x1="10" y1="14" x2="10" y2="29" stroke="#f59e0b" stroke-width="3.6" stroke-linecap="round" />
        <circle cx="10" cy="10" r="8" fill="#f472b6" stroke="#be185d" stroke-width="2" />
        <circle cx="7.5" cy="8.5" r="2" fill="#fef08a" />
        <circle cx="12.5" cy="11.5" r="2" fill="#7dd3fc" />
      </g>
    `,

    /* 3. 幼児いも（★確定要件：ドーム通園帽＋360°ツバ＋赤リボン／あごひも無し／水色バッグひもは顔より下の胴体下半分のみ／チューリップ名札） */
    yoji: (u) => `
      <defs>
        ${baseDefs(u)}
        <linearGradient id="khat_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fef08a" />
          <stop offset="65%" stop-color="#facc15" />
          <stop offset="100%" stop-color="#eab308" />
        </linearGradient>
        <linearGradient id="kbag_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#7dd3fc" />
          <stop offset="100%" stop-color="#0ea5e9" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 38)}
      ${limbs({ armL: 'M46 97 Q36 104 39 112', armR: 'M114 97 Q124 103 121 112' })}
      ${imoBody(u, { dy: 3 })}

      <!-- 水色スモック＆胸元チューリップ名札（すべて顔より下の胴体下半分） -->
      <path d="M47 104 Q80 109 113 104 C112 123 99 137 80 137 C61 137 48 123 47 104 Z"
            fill="#e0f2fe" stroke="#0284c7" stroke-width="2.2" />
      <!-- 丸えり -->
      <path d="M62 104 Q71 112 80 106 Q89 112 98 104" fill="#ffffff" stroke="#0284c7" stroke-width="1.8" />
      <!-- 通園バッグの肩ひも（顔に一切かからず胴体下半分のみ斜めがけ） -->
      <path d="M51 106 Q75 117 107 125" fill="none" stroke="#0369a1" stroke-width="5.2" stroke-linecap="round" />
      <path d="M51 106 Q75 117 107 125" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" />
      <!-- 右腰の斜めがけ水色通園バッグ -->
      <g transform="translate(97,113) rotate(-8)">
        <rect x="0" y="0" width="24" height="19" rx="5" fill="url(#kbag_${u})" stroke="#0369a1" stroke-width="2.2" />
        <path d="M1 5 Q12 13 23 5" fill="#bae6fd" stroke="#0369a1" stroke-width="1.8" />
        <circle cx="12" cy="11" r="2.2" fill="#fde047" stroke="#b45309" stroke-width="1.2" />
      </g>
      <!-- 胸元のチューリップ名札 -->
      <g transform="translate(65,112)">
        <rect x="0" y="4" width="13" height="10" rx="2.5" fill="#ffffff" stroke="#e11d48" stroke-width="1.5" />
        <path d="M2 5 L4 0 L6.5 3.5 L9 0 L11 5 Z" fill="#fb7185" stroke="#be123c" stroke-width="1.2" stroke-linejoin="round" />
        <line x1="3" y1="9" x2="10" y2="9" stroke="#94a3b8" stroke-width="1.3" stroke-linecap="round" />
      </g>

      <!-- 顔（100%クリア・ひも無し） -->
      ${face('sparkle', { dy: 2 })}

      <!-- 幼稚園の黄色いドーム型通園帽（360°ツバ＋赤リボン帯・あごゴムひも無し） -->
      <g transform="translate(0,1)">
        <!-- 奥側のツバ影 -->
        <ellipse cx="80" cy="56" rx="41" ry="11.5" fill="#ca8a04" stroke="#713f12" stroke-width="2.4" />
        <!-- 360°ツバ上面 -->
        <ellipse cx="80" cy="54.5" rx="40" ry="10.2" fill="#fde047" stroke="#854d0e" stroke-width="2.2" />
        <!-- ドームクラウン -->
        <path d="M51 52 C51 28, 109 28, 109 52 C98 56, 62 56, 51 52 Z"
              fill="url(#khat_${u})" stroke="#854d0e" stroke-width="2.4" />
        <!-- ハイライト -->
        <path d="M60 39 C65 33, 74 31, 82 32" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.65" />
        <!-- 赤いリボン帯＆サイドリボン -->
        <path d="M51 49.5 Q80 55.5 109 49.5 L109 54.5 Q80 60.5 51 54.5 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.6" />
        <path d="M107 52 L117 47 L115 55 Z M107 52 L118 57 L112 61 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.4" stroke-linejoin="round" />
        <circle cx="107" cy="52.5" r="2.6" fill="#fca5a5" stroke="#991b1b" stroke-width="1.3" />
      </g>
    `,

    /* 4. 小学いも（★確定要件：6パネル安全キャップ（天ボタン・縫い目・ツバ裏影）＋赤いランドセル＋黄色い鉛筆） */
    shogaku: (u) => `
      <defs>
        ${baseDefs(u)}
        <linearGradient id="cap_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fef08a" />
          <stop offset="60%" stop-color="#facc15" />
          <stop offset="100%" stop-color="#eab308" />
        </linearGradient>
        <linearGradient id="rand_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f87171" />
          <stop offset="45%" stop-color="#dc2626" />
          <stop offset="100%" stop-color="#991b1b" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 40)}

      <!-- 右後ろから覗く赤いランドセル本体 -->
      <g transform="translate(97,66) rotate(7)">
        <rect x="0" y="0" width="28" height="44" rx="7" fill="url(#rand_${u})" stroke="#7f1d1d" stroke-width="2.4" />
        <path d="M3 7 L25 7 L25 32 Q14 37 3 32 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.8" />
        <rect x="11" y="25" width="6" height="5" rx="1.5" fill="#fde047" stroke="#92400e" stroke-width="1.2" />
        <!-- サイドフック -->
        <circle cx="27" cy="19" r="3" fill="none" stroke="#d1d5db" stroke-width="2" />
      </g>

      ${limbs({ armL: 'M46 96 Q34 91 31 82', armR: 'M114 96 Q124 103 121 112' })}
      ${imoBody(u, { dy: 2 })}

      <!-- ランドセルの両肩ベルト（胸元の両端） -->
      <path d="M55 68 C51 86, 51 106, 55 123" fill="none" stroke="#991b1b" stroke-width="7.2" stroke-linecap="round" />
      <path d="M55 68 C51 86, 51 106, 55 123" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round" />
      <path d="M105 68 C109 86, 109 106, 105 123" fill="none" stroke="#991b1b" stroke-width="7.2" stroke-linecap="round" />
      <path d="M105 68 C109 86, 109 106, 105 123" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round" />
      <circle cx="53" cy="108" r="2.2" fill="#e5e7eb" stroke="#7f1d1d" stroke-width="1" />
      <circle cx="107" cy="108" r="2.2" fill="#e5e7eb" stroke="#7f1d1d" stroke-width="1" />

      <!-- 顔 -->
      ${face('happy', { dy: 2 })}

      <!-- 左手に持つ黄色い鉛筆 -->
      <g transform="translate(17,52) rotate(-26)">
        <rect x="6" y="10" width="9" height="32" rx="1.5" fill="#facc15" stroke="#854d0e" stroke-width="1.8" />
        <line x1="9" y1="10" x2="9" y2="42" stroke="#eab308" stroke-width="1.2" />
        <line x1="12" y1="10" x2="12" y2="42" stroke="#fef08a" stroke-width="1.2" />
        <polygon points="6,10 15,10 10.5,0" fill="#fde68a" stroke="#854d0e" stroke-width="1.6" stroke-linejoin="round" />
        <polygon points="9,3.5 12,3.5 10.5,0" fill="#334155" />
        <rect x="6" y="42" width="9" height="4" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4" />
        <rect x="6" y="46" width="9" height="5" rx="2" fill="#fda4af" stroke="#be123c" stroke-width="1.5" />
      </g>

      <!-- 6パネルの黄色い通学安全キャップ（天ボタン・パネル縫い目・ツバ裏影） -->
      <g transform="translate(0,1)">
        <!-- ツバ裏の濃い影 -->
        <path d="M47 56 C55 48, 107 48, 123 58 C113 66, 62 63, 47 56 Z" fill="#a16207" stroke="#713f12" stroke-width="2.2" />
        <!-- ツバ表 -->
        <path d="M49 54 C62 46, 109 47, 124 55 C112 61, 66 59, 49 54 Z" fill="#fde047" stroke="#854d0e" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M56 54.5 C73 51, 104 51.5, 118 55" fill="none" stroke="#ca8a04" stroke-width="1.1" stroke-dasharray="2.5 2.5" />
        <!-- クラウン本体 -->
        <path d="M50 53 C50 28, 110 28, 110 53 C96 56, 64 56, 50 53 Z"
              fill="url(#cap_${u})" stroke="#854d0e" stroke-width="2.4" />
        <!-- 6パネル縫い目カーブ -->
        <path d="M80 31 L80 54.5" stroke="#ca8a04" stroke-width="1.4" stroke-dasharray="2.5 2" />
        <path d="M80 31 C68 35, 62 44, 61 54" fill="none" stroke="#ca8a04" stroke-width="1.4" stroke-dasharray="2.5 2" />
        <path d="M80 31 C92 35, 98 44, 99 54" fill="none" stroke="#ca8a04" stroke-width="1.4" stroke-dasharray="2.5 2" />
        <!-- 天ボタン -->
        <ellipse cx="80" cy="30.5" rx="4.2" ry="2.4" fill="#eab308" stroke="#854d0e" stroke-width="1.8" />
        <!-- 通気穴アイレット -->
        <circle cx="70" cy="40" r="1.4" fill="#a16207" />
        <circle cx="90" cy="40" r="1.4" fill="#a16207" />
      </g>
    `,

    /* 5. 中学いも */
    chugaku: (u) => `
      <defs>
        ${baseDefs(u)}
        <linearGradient id="gakuran_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 38)}
      ${limbs({ armL: 'M46 97 Q35 104 37 113', armR: 'M114 96 Q126 91 128 82' })}
      ${imoBody(u)}
      <!-- 学ラン -->
      <path d="M46 99 Q80 107 114 99 C112 123 99 136 80 136 C61 136 48 123 46 99 Z"
            fill="url(#gakuran_${u})" stroke="#020617" stroke-width="2.4" />
      <!-- 詰襟＆白カラー -->
      <path d="M65 98 L65 108 L95 108 L95 98 Q80 103 65 98 Z" fill="#1e293b" stroke="#020617" stroke-width="1.8" />
      <path d="M68 100 Q80 104 92 100" fill="none" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round" />
      <line x1="80" y1="108" x2="80" y2="135" stroke="#475569" stroke-width="1.5" />
      <!-- 金ボタン -->
      <circle cx="80" cy="114" r="2.5" fill="#facc15" stroke="#92400e" stroke-width="1" />
      <circle cx="80" cy="122" r="2.5" fill="#facc15" stroke="#92400e" stroke-width="1" />
      <circle cx="80" cy="130" r="2.5" fill="#facc15" stroke="#92400e" stroke-width="1" />
      <!-- 斜め掛けスクールバッグのストラップ -->
      <path d="M51 101 L104 127" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round" opacity="0.85" />
      <!-- ちょっとツンツン前髪 -->
      <path d="M58 55 Q65 44 74 52 Q80 41 88 52 Q96 44 102 55" fill="none" stroke="#3b1929" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
      ${face('confident')}
      <!-- 右手：大学ノート＆シャーペン -->
      <g transform="translate(113,60) rotate(14)">
        <rect x="0" y="0" width="22" height="28" rx="3" fill="#eff6ff" stroke="#1e40af" stroke-width="2" />
        <rect x="0" y="0" width="5" height="28" rx="1" fill="#3b82f6" />
        <line x1="8" y1="8" x2="18" y2="8" stroke="#93c5fd" stroke-width="1.8" />
        <line x1="8" y1="14" x2="18" y2="14" stroke="#93c5fd" stroke-width="1.8" />
        <line x1="8" y1="20" x2="15" y2="20" stroke="#93c5fd" stroke-width="1.8" />
      </g>
    `,

    /* 6. 高校いも */
    koko: (u) => `
      <defs>
        ${baseDefs(u)}
        <linearGradient id="blazer_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1e3a8a" />
          <stop offset="100%" stop-color="#172554" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 38)}
      ${limbs({ armL: 'M46 98 Q35 104 37 114', armR: 'M114 96 Q126 91 128 82' })}
      ${imoBody(u)}
      <!-- 紺ブレザー -->
      <path d="M46 99 Q80 106 114 99 C112 123 99 136 80 136 C61 136 48 123 46 99 Z"
            fill="url(#blazer_${u})" stroke="#0f172a" stroke-width="2.4" />
      <!-- 白シャツVネック -->
      <polygon points="69,101 91,101 80,126" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.4" />
      <!-- 襟ラペル -->
      <polygon points="62,100 69,101 76,120 65,114" fill="#1e40af" stroke="#0f172a" stroke-width="1.5" />
      <polygon points="98,100 91,101 84,120 95,114" fill="#1e40af" stroke="#0f172a" stroke-width="1.5" />
      <!-- 赤ストライプネクタイ -->
      <polygon points="77,102 83,102 84.5,121 80,126 75.5,121" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.3" />
      <line x1="77" y1="109" x2="83" y2="106" stroke="#fde047" stroke-width="1.3" />
      <line x1="76.5" y1="115" x2="83.5" y2="112" stroke="#fde047" stroke-width="1.3" />
      <!-- 胸エンブレム -->
      <path d="M93 111 L101 111 L101 117 Q97 121 93 117 Z" fill="#facc15" stroke="#92400e" stroke-width="1.2" />
      ${face('confident')}
      <!-- スマートなハーフリム眼鏡 -->
      <rect x="59" y="78" width="17" height="10" rx="3.5" fill="rgba(255,255,255,0.22)" stroke="#1e293b" stroke-width="2" />
      <rect x="84" y="78" width="17" height="10" rx="3.5" fill="rgba(255,255,255,0.22)" stroke="#1e293b" stroke-width="2" />
      <line x1="76" y1="83" x2="84" y2="83" stroke="#1e293b" stroke-width="2" />
      <!-- 右手：赤本・参考書 -->
      <g transform="translate(111,59) rotate(12)">
        <rect x="0" y="0" width="23" height="29" rx="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="2" />
        <rect x="4" y="5" width="15" height="9" rx="1.5" fill="#fef2f2" />
        <line x1="6" y1="9.5" x2="17" y2="9.5" stroke="#dc2626" stroke-width="1.8" />
        <line x1="4" y1="21" x2="18" y2="21" stroke="#fecaca" stroke-width="1.6" />
      </g>
    `,

    /* 7. 大学いも */
    daigaku: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#f59e0b', c2: '#d97706', c3: '#92400e', hi: '#fef3c7' })}
        <linearGradient id="glaze_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fde047" stop-opacity="0.92" />
          <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.86" />
          <stop offset="100%" stop-color="#b45309" stop-opacity="0.9" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 145, 42)}
      <!-- 背後のお祝いキラキラ -->
      <path d="M26 52 L29 44 L32 52 L40 55 L32 58 L29 66 L26 58 L18 55 Z" fill="#fbbf24" />
      <path d="M128 45 L130 39 L132 45 L138 47 L132 49 L130 55 L128 49 L122 47 Z" fill="#f59e0b" />
      ${limbs({ stroke: '#6b3211', armL: 'M46 96 Q34 89 35 80', armR: 'M114 96 Q126 89 125 80' })}
      ${imoBody(u, { stroke: '#6b3211', hideDimples: true, hideRoots: true })}

      <!-- つやつや飴の垂れコーティング -->
      <path d="M51 64 C56 46, 104 46, 109 64 C112 72, 108 79, 103 76 C98 73, 96 84, 91 81 C86 78, 84 68, 79 74 C74 80, 68 78, 64 72 C59 68, 55 76, 51 64 Z"
            fill="url(#glaze_${u})" stroke="#92400e" stroke-width="1.6" />
      <!-- つや光沢ハイライト -->
      <ellipse cx="64" cy="60" rx="9" ry="4" transform="rotate(-24 64 60)" fill="#ffffff" opacity="0.68" />
      <ellipse cx="97" cy="62" rx="4.5" ry="2.2" transform="rotate(24 97 62)" fill="#ffffff" opacity="0.55" />

      <!-- 黒ごま散りばめ -->
      <g fill="#1c1917">
        <ellipse cx="62" cy="108" rx="1.6" ry="3.2" transform="rotate(-25 62 108)" />
        <ellipse cx="75" cy="118" rx="1.5" ry="3" transform="rotate(22 75 118)" />
        <ellipse cx="92" cy="113" rx="1.6" ry="3.2" transform="rotate(-18 92 113)" />
        <ellipse cx="103" cy="102" rx="1.5" ry="2.9" transform="rotate(35 103 102)" />
        <ellipse cx="56" cy="70" rx="1.4" ry="2.6" transform="rotate(15 56 70)" />
        <ellipse cx="99" cy="69" rx="1.4" ry="2.6" transform="rotate(-28 99 69)" />
        <ellipse cx="83" cy="126" rx="1.4" ry="2.8" transform="rotate(10 83 126)" />
      </g>

      ${face('sparkle', { ink: '#4a2109', cheek: '#fb7185' })}

      <!-- 右手：卒業証書の巻物 -->
      <g transform="translate(115,63) rotate(22)">
        <rect x="0" y="0" width="11" height="28" rx="4" fill="#fffbeb" stroke="#78350f" stroke-width="1.8" />
        <rect x="0" y="11" width="11" height="5" fill="#dc2626" />
        <circle cx="5.5" cy="13.5" r="2.2" fill="#facc15" />
      </g>

      <!-- 角帽（モルタルボード）＋金の房 -->
      <g transform="translate(0,-1)">
        <path d="M56 50 L56 60 Q80 67 104 60 L104 50 Z" fill="#1e293b" stroke="#020617" stroke-width="2.2" />
        <polygon points="80,26 122,42 80,57 38,42" fill="#334155" stroke="#020617" stroke-width="2.4" stroke-linejoin="round" />
        <polygon points="80,30 113,42 80,53 47,42" fill="#1e293b" opacity="0.5" />
        <circle cx="80" cy="42" r="3.4" fill="#facc15" stroke="#92400e" stroke-width="1.3" />
        <path d="M80 42 Q105 45 113 57 L113 68" fill="none" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round" />
        <path d="M109 67 L117 67 L119 76 L107 76 Z" fill="#facc15" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round" />
      </g>
    `,

    /* 8. 修士いも */
    shushi: (u) => `
      <defs>
        ${baseDefs(u)}
        <linearGradient id="gown_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#312e81" />
          <stop offset="100%" stop-color="#1e1b4b" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 40)}
      ${limbs({ armL: 'M46 98 Q34 103 36 112', armR: 'M114 96 Q126 91 127 81' })}
      ${imoBody(u)}
      <!-- アカデミックガウン＆紫金ストール -->
      <path d="M45 97 Q80 105 115 97 C114 123 100 137 80 137 C60 137 46 123 45 97 Z"
            fill="url(#gown_${u})" stroke="#0f172a" stroke-width="2.4" />
      <path d="M63 98 L74 135 L86 135 L97 98 Q80 106 63 98 Z" fill="#7c3aed" stroke="#facc15" stroke-width="2" />
      <polygon points="73,101 87,101 80,121" fill="#f8fafc" />
      ${face('confident')}
      <!-- 知的な丸メガネ -->
      <circle cx="67.5" cy="83.5" r="8.2" fill="rgba(255,255,255,0.22)" stroke="#b45309" stroke-width="2.2" />
      <circle cx="92.5" cy="83.5" r="8.2" fill="rgba(255,255,255,0.22)" stroke="#b45309" stroke-width="2.2" />
      <line x1="75.7" y1="83.5" x2="84.3" y2="83.5" stroke="#b45309" stroke-width="2.2" />
      <!-- 角帽（紫の房） -->
      <path d="M57 50 L57 59 Q80 65 103 59 L103 50 Z" fill="#1e1b4b" stroke="#0f172a" stroke-width="2.2" />
      <polygon points="80,27 120,42 80,55 40,42" fill="#312e81" stroke="#0f172a" stroke-width="2.3" stroke-linejoin="round" />
      <path d="M80 42 Q103 44 111 56 L111 67" fill="none" stroke="#c084fc" stroke-width="2.4" />
      <circle cx="111" cy="68" r="3.5" fill="#a855f7" stroke="#581c87" stroke-width="1.4" />
      <!-- 右手：修士論文バインダー -->
      <g transform="translate(113,57) rotate(12)">
        <rect x="0" y="0" width="24" height="31" rx="3" fill="#1e293b" stroke="#020617" stroke-width="2" />
        <rect x="3" y="4" width="18" height="23" rx="1.5" fill="#fef3c7" />
        <line x1="6" y1="10" x2="18" y2="10" stroke="#78350f" stroke-width="1.8" />
        <line x1="6" y1="15" x2="18" y2="15" stroke="#a16207" stroke-width="1.5" />
        <line x1="6" y1="20" x2="14" y2="20" stroke="#a16207" stroke-width="1.5" />
      </g>
    `,

    /* 9. 博士いも */
    hakase: (u) => `
      <defs>
        ${baseDefs(u)}
        <linearGradient id="flask_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#34d399" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 40)}
      <!-- 背後原子軌道マーク -->
      <g opacity="0.28" stroke="#0284c7" stroke-width="1.6" fill="none">
        <ellipse cx="80" cy="76" rx="54" ry="18" transform="rotate(-24 80 76)" />
        <ellipse cx="80" cy="76" rx="54" ry="18" transform="rotate(24 80 76)" />
      </g>
      ${limbs({ armL: 'M46 96 Q33 90 32 80', armR: 'M114 96 Q126 91 128 80' })}
      ${imoBody(u)}
      <!-- 白衣＆ネクタイ -->
      <path d="M45 97 Q80 105 115 97 C114 123 100 137 80 137 C60 137 46 123 45 97 Z"
            fill="#ffffff" stroke="#475569" stroke-width="2.4" />
      <polygon points="71,100 89,100 80,124" fill="#e0f2fe" />
      <polygon points="77.5,101 82.5,101 83.5,119 80,124 76.5,119" fill="#0284c7" />
      <polygon points="62,99 71,100 76,120 65,113" fill="#f1f5f9" stroke="#64748b" stroke-width="1.4" />
      <polygon points="98,99 89,100 84,120 95,113" fill="#f1f5f9" stroke="#64748b" stroke-width="1.4" />
      <!-- 胸ポケット＆ペン -->
      <rect x="91" y="114" width="12" height="10" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.3" />
      <line x1="94" y1="110" x2="94" y2="115" stroke="#ef4444" stroke-width="2" stroke-linecap="round" />
      <line x1="99" y1="110" x2="99" y2="115" stroke="#2563eb" stroke-width="2" stroke-linecap="round" />

      <!-- 博士の丸眼鏡＆立派な口ひげ -->
      ${face('wise')}
      <circle cx="67.5" cy="83.5" r="8.4" fill="rgba(224,242,254,0.35)" stroke="#334155" stroke-width="2.3" />
      <circle cx="92.5" cy="83.5" r="8.4" fill="rgba(224,242,254,0.35)" stroke="#334155" stroke-width="2.3" />
      <line x1="75.9" y1="83.5" x2="84.1" y2="83.5" stroke="#334155" stroke-width="2.3" />
      <path d="M80 91 C74 88, 65 92, 65 96 C70 98, 76 96, 80 94 C84 96, 90 98, 95 96 C95 92, 86 88, 80 91 Z"
            fill="#f1f5f9" stroke="#64748b" stroke-width="1.7" />
      <!-- 博士帽（赤金タッセル） -->
      <path d="M55 51 C55 37, 105 37, 105 51 C95 57, 65 57, 55 51 Z" fill="#7f1d1d" stroke="#450a0a" stroke-width="2.2" />
      <path d="M53 50 Q80 57 107 50" fill="none" stroke="#facc15" stroke-width="3" />
      <!-- 右手：エメラルド液体の三角フラスコ -->
      <g transform="translate(115,56) rotate(10)">
        <path d="M9 2 L15 2 L15 11 L23 26 C24 28 22.5 30 20 30 L4 30 C1.5 30 0 28 1 26 L9 11 Z"
              fill="#f0fdfa" stroke="#0f766e" stroke-width="2" stroke-linejoin="round" />
        <path d="M5 20 L19 20 L22 26 C22.5 27.5 21.5 28.5 19.5 28.5 L4.5 28.5 C2.5 28.5 1.5 27.5 2 26 Z" fill="url(#flask_${u})" />
        <circle cx="10" cy="24" r="1.5" fill="#a7f3d0" />
        <circle cx="14" cy="17" r="1.8" fill="#6ee7b7" />
        <circle cx="11" cy="12" r="1.2" fill="#6ee7b7" />
      </g>
    `,

    /* 10. アインシュタインいも */
    einstein: (u) => `
      <defs>
        ${baseDefs(u)}
        <linearGradient id="tweed_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#926344" />
          <stop offset="100%" stop-color="#5c3a21" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 41)}
      <!-- 浮かぶ数式 E=mc² -->
      <text x="16" y="42" font-size="11" font-weight="900" fill="#b45309" opacity="0.8" transform="rotate(-12 16 42)">E=mc²</text>
      <text x="118" y="44" font-size="11" font-weight="900" fill="#7c2d12" opacity="0.75" transform="rotate(14 118 44)">π∞∑∫</text>

      <!-- ボサボサ爆発白髪（背面） -->
      <path d="M46 76 C26 70, 26 48, 43 47 C36 32, 54 22, 66 34 C72 20, 88 20, 94 34 C106 22, 124 32, 117 47 C134 48, 134 70, 114 76 Z"
            fill="#f1f5f9" stroke="#64748b" stroke-width="2.4" stroke-linejoin="round" />

      ${limbs({ armL: 'M46 98 Q34 103 36 112', armR: 'M114 96 Q126 89 127 80' })}
      ${imoBody(u)}

      <!-- ツイードジャケット＆蝶ネクタイ -->
      <path d="M46 100 Q80 107 114 100 C112 123 99 136 80 136 C61 136 48 123 46 100 Z"
            fill="url(#tweed_${u})" stroke="#3f2311" stroke-width="2.4" />
      <polygon points="71,102 89,102 80,119" fill="#fef3c7" />
      <!-- 赤い蝶ネクタイ -->
      <polygon points="80,107 72,102 72,112" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.3" />
      <polygon points="80,107 88,102 88,112" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.3" />
      <circle cx="80" cy="107" r="2.6" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.2" />

      <!-- 頭上のモジャ白髪アクセント -->
      <path d="M48 56 Q56 44 65 51 Q73 39 81 49 Q90 39 97 51 Q106 44 112 56" fill="#ffffff" stroke="#64748b" stroke-width="2" />

      <!-- 閃き顔＋お茶目な舌ペロ＆立派な白ひげ -->
      <path d="M61 75 Q68 71 74 75" stroke="#64748b" stroke-width="2.8" stroke-linecap="round" fill="none" />
      <path d="M86 75 Q92 71 99 75" stroke="#64748b" stroke-width="2.8" stroke-linecap="round" fill="none" />
      <circle cx="67.5" cy="82.5" r="4.4" fill="#3b1929" />
      <circle cx="66" cy="81" r="1.5" fill="#fff" />
      <circle cx="92.5" cy="82.5" r="4.4" fill="#3b1929" />
      <circle cx="91" cy="81" r="1.5" fill="#fff" />
      <ellipse cx="58" cy="89.5" rx="5.2" ry="3" fill="#fb7185" opacity="0.58" />
      <ellipse cx="102" cy="89.5" rx="5.2" ry="3" fill="#fb7185" opacity="0.58" />
      <!-- 舌ペロ -->
      <path d="M76 94 Q80 104 85 94 Z" fill="#fb7185" stroke="#9f1239" stroke-width="1.6" />
      <!-- もじゃもじゃ白口ひげ -->
      <path d="M80 89 C72 86, 62 90, 62 96 C68 98, 75 96, 80 93.5 C85 96, 92 98, 98 96 C98 90, 88 86, 80 89 Z"
            fill="#ffffff" stroke="#64748b" stroke-width="1.9" />
      <!-- 右手：白いチョーク -->
      <rect x="122" y="70" width="5" height="16" rx="2" transform="rotate(26 124 78)" fill="#ffffff" stroke="#94a3b8" stroke-width="1.6" />
    `,

    /* 11. 神いも（★動く特別いも：金×白のみ・虹なし・宝石王冠・天使の輪・白い翼・白金羽衣・金の杖・金色後光） */
    kami: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#fffbeb', c2: '#fde68a', c3: '#d97706', hi: '#ffffff' })}
        <radialGradient id="kamiGlow_${u}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.88" />
          <stop offset="60%" stop-color="#fde047" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#fde047" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="wing_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#fef3c7" />
        </linearGradient>
      </defs>
      <!-- 背後の金色後光＆回転光条 -->
      <circle cx="80" cy="84" r="66" fill="url(#kamiGlow_${u})" />
      <g class="anim-kami-rays" opacity="0.65">
        <polygon points="80,12 85,48 75,48" fill="#fde047" />
        <polygon points="80,156 85,120 75,120" fill="#fde047" />
        <polygon points="8,84 44,89 44,79" fill="#fde047" />
        <polygon points="152,84 116,89 116,79" fill="#fde047" />
        <polygon points="28,32 57,55 50,62" fill="#fef08a" />
        <polygon points="132,32 110,62 103,55" fill="#fef08a" />
        <polygon points="28,136 50,106 57,113" fill="#fef08a" />
        <polygon points="132,136 103,113 110,106" fill="#fef08a" />
      </g>

      <g class="anim-kami-float">
        <!-- 白金の羽衣（背面） -->
        <path d="M31 112 C18 96, 26 70, 50 74 C60 76, 100 76, 110 74 C134 70, 142 96, 129 112"
              fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.92" />
        <path d="M31 112 C18 96, 26 70, 50 74 C60 76, 100 76, 110 74 C134 70, 142 96, 129 112"
              fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" />

        <!-- 白い翼（左右羽ばたき） -->
        <g class="anim-kami-wing-l">
          <path d="M52 80 C28 56, 12 68, 22 86 C14 91, 20 105, 36 101 C32 110, 46 112, 54 100 Z"
                fill="url(#wing_${u})" stroke="#d97706" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M47 84 C34 76, 28 79, 25 84 M48 92 C37 91, 32 95, 31 99" stroke="#f59e0b" stroke-width="1.4" fill="none" stroke-linecap="round" />
        </g>
        <g class="anim-kami-wing-r">
          <path d="M108 80 C132 56, 148 68, 138 86 C146 91, 140 105, 124 101 C128 110, 114 112, 106 100 Z"
                fill="url(#wing_${u})" stroke="#d97706" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M113 84 C126 76, 132 79, 135 84 M112 92 C123 91, 128 95, 129 99" stroke="#f59e0b" stroke-width="1.4" fill="none" stroke-linecap="round" />
        </g>

        <!-- 金の杖（右手側） -->
        <g transform="translate(122,48)">
          <line x1="6" y1="18" x2="6" y2="80" stroke="url(#gold_${u})" stroke-width="4.2" stroke-linecap="round" />
          <circle cx="6" cy="14" r="9" fill="#ffffff" stroke="#d97706" stroke-width="2.4" />
          <polygon points="6,7 9,14 6,21 3,14" fill="#facc15" />
        </g>

        ${limbs({ stroke: '#92400e', noLegs: true, armL: 'M48 98 Q39 102 42 109', armR: 'M112 98 Q121 96 126 92' })}
        ${imoBody(u, { stroke: '#92400e', hideDimples: true, hideRoots: true })}

        <!-- 白金の神衣ドレープ -->
        <path d="M48 103 Q80 112 112 103 C110 124 98 136 80 136 C62 136 50 124 48 103 Z"
              fill="#ffffff" stroke="#d97706" stroke-width="2.2" />
        <path d="M64 106 Q80 116 96 106" fill="none" stroke="#f59e0b" stroke-width="2.6" />
        <polygon points="80,113 84,119 80,125 76,119" fill="#facc15" stroke="#b45309" stroke-width="1.2" />

        ${face('wise', { ink: '#78350f', cheek: '#fbbf24', cheekOp: 0.55 })}

        <!-- 宝石付き黄金王冠 -->
        <path d="M58 51 L55 34 L69 43 L80 28 L91 43 L105 34 L102 51 Q80 56 58 51 Z"
              fill="url(#gold_${u})" stroke="#92400e" stroke-width="2.2" stroke-linejoin="round" />
        <circle cx="80" cy="43" r="3.4" fill="#ffffff" stroke="#b45309" stroke-width="1.3" />
        <circle cx="66" cy="46" r="2.2" fill="#fef08a" stroke="#b45309" stroke-width="1" />
        <circle cx="94" cy="46" r="2.2" fill="#fef08a" stroke="#b45309" stroke-width="1" />

        <!-- 天使の輪 -->
        <ellipse class="anim-kami-halo" cx="80" cy="18" rx="22" ry="5.5" fill="none" stroke="#facc15" stroke-width="3.6" />
        <ellipse cx="80" cy="18" rx="22" ry="5.5" fill="none" stroke="#ffffff" stroke-width="1.3" />
      </g>
    `,

    /* 12. 無限いも（★動く特別いも：虹色オーラ・星雲ボディ・幾何学プリズム魔法陣・頭上の虹色∞） */
    mugen: (u) => `
      <defs>
        <linearGradient id="rainbow_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f472b6" />
          <stop offset="25%" stop-color="#fbbf24" />
          <stop offset="50%" stop-color="#34d399" />
          <stop offset="75%" stop-color="#38bdf8" />
          <stop offset="100%" stop-color="#a855f7" />
        </linearGradient>
        <radialGradient id="nebula_${u}" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="40%" stop-color="#4f46e5" />
          <stop offset="78%" stop-color="#1e1b4b" />
          <stop offset="100%" stop-color="#0f172a" />
        </radialGradient>
        <radialGradient id="infAura_${u}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#a855f7" stop-opacity="0.58" />
          <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.26" />
          <stop offset="100%" stop-color="#f472b6" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- 虹色オーラ＆幾何学プリズム魔法陣 -->
      <circle cx="80" cy="88" r="70" fill="url(#infAura_${u})" />
      <g class="anim-inf-mandala" opacity="0.82">
        <circle cx="80" cy="88" r="59" fill="none" stroke="url(#rainbow_${u})" stroke-width="2.2" stroke-dasharray="6 4" />
        <polygon points="80,29 131,117 29,117" fill="none" stroke="url(#rainbow_${u})" stroke-width="1.8" />
        <polygon points="80,147 131,59 29,59" fill="none" stroke="url(#rainbow_${u})" stroke-width="1.8" />
      </g>
      <g class="anim-inf-mandala-rev" opacity="0.72">
        <circle cx="80" cy="88" r="48" fill="none" stroke="#e879f9" stroke-width="1.5" stroke-dasharray="3 5" />
        <rect x="46" y="54" width="68" height="68" fill="none" stroke="#38bdf8" stroke-width="1.4" transform="rotate(45 80 88)" />
      </g>

      <g class="anim-inf-float">
        <!-- 頭上の虹色∞ -->
        <g class="anim-inf-symbol">
          <path d="M62 26 C62 17, 74 17, 80 26 C86 35, 98 35, 98 26 C98 17, 86 17, 80 26 C74 35, 62 35, 62 26 Z"
                fill="none" stroke="url(#rainbow_${u})" stroke-width="5.2" stroke-linecap="round" />
          <path d="M62 26 C62 17, 74 17, 80 26 C86 35, 98 35, 98 26 C98 17, 86 17, 80 26 C74 35, 62 35, 62 26 Z"
                fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.85" />
        </g>

        <!-- 星雲ボディ -->
        <path d="M80 45 C104 45, 118 66, 116 94 C114 120, 100 137, 80 137 C60 137, 46 120, 44 94 C42 66, 56 45, 80 45 Z"
              fill="url(#nebula_${u})" stroke="url(#rainbow_${u})" stroke-width="3.6" />
        <!-- 内部星雲スワール -->
        <path d="M55 76 Q80 62 104 82 Q82 104 58 112" fill="none" stroke="#e879f9" stroke-width="6" stroke-linecap="round" opacity="0.32" />
        <path d="M58 106 Q84 122 105 98" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" opacity="0.32" />
        <!-- 瞬く星々 -->
        <circle class="anim-inf-star" cx="62" cy="64" r="2.1" fill="#fef08a" />
        <circle class="anim-inf-star" cx="99" cy="70" r="1.8" fill="#7dd3fc" style="animation-delay:0.5s" />
        <circle class="anim-inf-star" cx="65" cy="116" r="2.2" fill="#f9a8d4" style="animation-delay:0.9s" />
        <circle class="anim-inf-star" cx="97" cy="112" r="1.9" fill="#ffffff" style="animation-delay:1.3s" />
        <path class="anim-inf-star" d="M80 106 L82 111 L87 113 L82 115 L80 120 L78 115 L73 113 L78 111 Z" fill="#fef08a" />

        <!-- 銀河の瞳 -->
        <ellipse cx="67.5" cy="84" rx="4.8" ry="5.4" fill="#ffffff" />
        <circle cx="67.5" cy="84" r="2.8" fill="#38bdf8" />
        <circle cx="66.2" cy="82.2" r="1.2" fill="#ffffff" />
        <ellipse cx="92.5" cy="84" rx="4.8" ry="5.4" fill="#ffffff" />
        <circle cx="92.5" cy="84" r="2.8" fill="#f472b6" />
        <circle cx="91.2" cy="82.2" r="1.2" fill="#ffffff" />
        <path d="M74 94 Q80 99 86 94" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round" fill="none" />
      </g>
    `,

    /* 13. じゃがいも（レア） */
    jagaimo: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#e6c387', c2: '#c59757', c3: '#8f6330', hi: '#fff4d6' })}
      </defs>
      ${groundShadow(u, 142, 42)}
      ${limbs({ stroke: '#5c3c19', armL: 'M38 98 Q28 103 31 112', armR: 'M122 98 Q132 103 129 112' })}
      <!-- ゴツゴツ丸い男爵じゃがいもシルエット -->
      <path d="M79 48 C104 46, 125 63, 124 91 C123 118, 106 135, 80 135 C53 135, 36 119, 37 92 C38 66, 54 50, 79 48 Z"
            fill="url(#body_${u})" stroke="#5c3c19" stroke-width="3.2" />
      <path d="M55 62 C46 72, 45 88, 49 102 C52 108, 57 104, 55 94 C53 82, 56 71, 63 64 Z" fill="url(#hi_${u})" />
      <!-- じゃがいものくぼみ＆芽 -->
      <path d="M49 77 Q53 75 56 78" stroke="#6f471c" stroke-width="2" stroke-linecap="round" fill="none" />
      <path d="M107 75 Q111 72 114 75" stroke="#6f471c" stroke-width="2" stroke-linecap="round" fill="none" />
      <circle cx="105" cy="113" r="2.2" fill="#7c5222" opacity="0.45" />
      <circle cx="53" cy="115" r="2" fill="#7c5222" opacity="0.45" />
      <!-- とろけるバター＆パセリ -->
      <path d="M62 50 Q80 43 98 50 Q100 58 92 56 Q84 62 76 57 Q66 61 62 50 Z" fill="#fef08a" opacity="0.9" />
      <g transform="translate(67,35) rotate(-6)">
        <rect x="0" y="3" width="25" height="16" rx="3" fill="#fde047" stroke="#a16207" stroke-width="2.2" />
        <rect x="3" y="5" width="19" height="5" rx="1.5" fill="#fef9c3" opacity="0.8" />
      </g>
      <!-- パセリ -->
      <circle cx="95" cy="46" r="4" fill="#22c55e" stroke="#166534" stroke-width="1.4" />
      <circle cx="99" cy="49" r="3.4" fill="#4ade80" stroke="#166534" stroke-width="1.3" />
      ${face('normal', { ink: '#472c10', dy: 5 })}
    `,

    /* 14. 安納いも（★確定要件：大学いもと一目で区別！丸っこい深紅皮＋笹の葉＋紅白水引＆金の葉チャーム＋頬にひと粒の金の蜜） */
    anno: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#c83b64', c2: '#991b42', c3: '#5f0d28', hi: '#fbcfe8' })}
      </defs>
      ${groundShadow(u, 144, 44)}

      <!-- 背後の上品な笹の葉（高級贈答品風） -->
      <path d="M22 120 Q42 84 82 96 Q54 128 22 120 Z" fill="#15803d" stroke="#052e16" stroke-width="2.2" />
      <path d="M24 119 Q52 103 77 98" stroke="#86efac" stroke-width="1.5" fill="none" />
      <path d="M138 118 Q118 82 78 96 Q106 126 138 118 Z" fill="#16a34a" stroke="#052e16" stroke-width="2.2" />
      <path d="M136 117 Q108 102 83 98" stroke="#86efac" stroke-width="1.5" fill="none" />

      ${limbs({ stroke: '#4c0519', armL: 'M40 99 Q31 104 34 111', armR: 'M120 99 Q129 104 126 111' })}

      <!-- 丸っこいころんとした深紅の安納いもボディ -->
      <path d="M80 48 C108 48, 123 68, 122 94 C121 120, 104 136, 80 136 C56 136, 39 120, 38 94 C37 68, 52 48, 80 48 Z"
            fill="url(#body_${u})" stroke="#4c0519" stroke-width="3.2" />
      <path d="M58 60 C48 72, 47 90, 51 106 C54 112, 60 107, 58 96 C56 83, 59 71, 66 63 Z" fill="url(#hi_${u})" />
      <ellipse cx="62" cy="63" rx="6" ry="3" transform="rotate(-26 62 63)" fill="#ffffff" opacity="0.38" />

      <!-- 紅白水引（胴体下部を上品に結ぶ） -->
      <path d="M40 108 Q80 118 120 108" fill="none" stroke="#ffffff" stroke-width="5.2" />
      <path d="M40 112 Q80 122 120 112" fill="none" stroke="#dc2626" stroke-width="3.2" />
      <!-- 梅結び風の中央結び＋金の葉チャーム -->
      <circle cx="80" cy="115" r="7.5" fill="#ffffff" stroke="#dc2626" stroke-width="2.2" />
      <circle cx="80" cy="115" r="3.6" fill="#dc2626" />
      <path d="M80 122 Q88 129 94 125 Q90 134 80 128 Z" fill="url(#gold_${u})" stroke="#92400e" stroke-width="1.3" />
      <path d="M80 122 Q72 129 66 125 Q70 134 80 128 Z" fill="#fef08a" stroke="#92400e" stroke-width="1.3" />

      <!-- おっとり上品顔 -->
      ${face('wise', { ink: '#3b0718', dy: 2 })}
      <!-- 頬にきらりと光るひと粒の金の蜜 -->
      <path d="M104 88 C104 88, 109 94, 104 97.5 C99 94, 104 88, 104 88 Z"
            fill="url(#gold_${u})" stroke="#92400e" stroke-width="1.3" />
      <circle cx="103" cy="93.5" r="1.2" fill="#ffffff" />
      <!-- 頭上の小さな金箔きらめき -->
      <path d="M80 30 L82.5 36 L88.5 38.5 L82.5 41 L80 47 L77.5 41 L71.5 38.5 L77.5 36 Z" fill="#facc15" />
    `,

    /* 15. スイートポテト（レア） */
    sweetpotato: (u) => `
      <defs>
        <linearGradient id="spBody_${u}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#d97706" />
          <stop offset="28%" stop-color="#fbbf24" />
          <stop offset="100%" stop-color="#f59e0b" />
        </linearGradient>
        <linearGradient id="cup_${u}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#cbd5e1" />
          <stop offset="35%" stop-color="#f8fafc" />
          <stop offset="65%" stop-color="#94a3b8" />
          <stop offset="100%" stop-color="#e2e8f0" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 46)}

      <!-- こんがり焼き目のスイートポテト本体 -->
      <path d="M80 48 C108 48, 124 68, 122 103 L38 103 C36 68, 52 48, 80 48 Z"
            fill="url(#spBody_${u})" stroke="#78350f" stroke-width="3" />
      <!-- 卵黄つや焼き色トップ -->
      <path d="M55 62 C64 50, 96 50, 105 62 C95 57, 65 57, 55 62 Z" fill="#b45309" opacity="0.65" />
      <ellipse cx="67" cy="62" rx="10" ry="3.8" transform="rotate(-14 67 62)" fill="#ffffff" opacity="0.58" />

      <!-- 黒ごま＆ミントの葉 -->
      <ellipse cx="64" cy="57" rx="1.4" ry="2.6" transform="rotate(-20 64 57)" fill="#1c1917" />
      <ellipse cx="95" cy="59" rx="1.4" ry="2.6" transform="rotate(24 95 59)" fill="#1c1917" />
      <path d="M80 49 Q73 36 63 39 Q69 49 80 49 Z" fill="#22c55e" stroke="#166534" stroke-width="1.8" />
      <path d="M80 49 Q88 35 98 39 Q91 49 80 49 Z" fill="#4ade80" stroke="#166534" stroke-width="1.8" />

      <!-- アルミカップ -->
      <path d="M35 100 L125 100 L114 136 Q80 142 46 136 Z"
            fill="url(#cup_${u})" stroke="#475569" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M47 101 L54 136 M62 101 L66 138 M80 101 L80 139 M98 101 L94 138 M113 101 L106 136"
            stroke="#64748b" stroke-width="1.6" opacity="0.65" />
      <path d="M34 100 Q41 96 48 100 Q56 96 64 100 Q72 96 80 100 Q88 96 96 100 Q104 96 112 100 Q119 96 126 100"
            fill="none" stroke="#ffffff" stroke-width="2.6" />

      ${face('sparkle', { ink: '#5c2808', dy: 1 })}
    `,

    /* 16. 干し芋（レア） */
    hoshiimo: (u) => `
      <defs>
        <linearGradient id="hoshi_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fde68a" />
          <stop offset="48%" stop-color="#f59e0b" />
          <stop offset="100%" stop-color="#b45309" />
        </linearGradient>
      </defs>
      ${groundShadow(u, 144, 44)}
      <!-- 後ろの竹ざる -->
      <ellipse cx="80" cy="128" rx="54" ry="15" fill="#fef3c7" stroke="#92400e" stroke-width="2.6" />
      <path d="M34 128 L126 128 M45 121 L115 121 M45 135 L115 135 M62 114 L62 142 M80 113 L80 143 M98 114 L98 142"
            stroke="#d97706" stroke-width="1.2" opacity="0.45" />

      <!-- 平たく干された琥珀色スライスボディ -->
      <path d="M62 40 C78 36, 98 38, 106 49 C114 64, 113 98, 108 122 C104 134, 62 135, 53 124 C45 104, 46 66, 52 50 C55 44, 58 41, 62 40 Z"
            fill="url(#hoshi_${u})" stroke="#78350f" stroke-width="3" />
      <!-- 繊維の縦すじ＆うっすら白い糖分の粉 -->
      <path d="M60 52 Q58 84 61 118 M98 54 Q101 86 96 118" stroke="#fef3c7" stroke-width="1.5" fill="none" opacity="0.45" />
      <ellipse cx="64" cy="56" rx="10" ry="5" fill="#ffffff" opacity="0.42" />
      <ellipse cx="97" cy="112" rx="9" ry="5" fill="#ffffff" opacity="0.38" />
      <ellipse cx="59" cy="108" rx="6" ry="3.5" fill="#ffffff" opacity="0.35" />

      ${face('wise', { ink: '#5c2808', dy: 2 })}
      <!-- のんびり太陽マーク -->
      <circle cx="126" cy="36" r="9" fill="#fde047" stroke="#ea580c" stroke-width="1.8" />
      <path d="M126 21 L126 24 M126 48 L126 51 M111 36 L114 36 M138 36 L141 36" stroke="#f97316" stroke-width="2" stroke-linecap="round" />
    `,

    /* 17. 音速いも（レア） */
    onsoku: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#38bdf8', c2: '#2563eb', c3: '#1e3a8a', hi: '#e0f2fe' })}
      </defs>
      <!-- スピード線＆ソニックブーム衝撃波リング -->
      <g stroke="#38bdf8" stroke-linecap="round" opacity="0.72">
        <line x1="8" y1="54" x2="36" y2="54" stroke-width="3" />
        <line x1="4" y1="84" x2="30" y2="84" stroke-width="3.6" />
        <line x1="12" y1="112" x2="38" y2="112" stroke-width="2.6" />
      </g>
      <ellipse cx="82" cy="88" rx="54" ry="22" transform="rotate(-18 82 88)" fill="none" stroke="#bae6fd" stroke-width="3.2" stroke-dasharray="18 8" />
      <ellipse cx="82" cy="88" rx="62" ry="27" transform="rotate(-18 82 88)" fill="none" stroke="#facc15" stroke-width="1.8" stroke-dasharray="8 12" />

      <!-- 後ろになびく真っ赤なマフラー -->
      <path d="M58 98 Q26 92 14 78 L22 96 Q38 106 58 106 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2" stroke-linejoin="round" />
      <path d="M56 102 Q24 108 16 118 L28 119 Q42 111 58 108 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2" stroke-linejoin="round" />

      <!-- 前傾疾走ボディ -->
      <g transform="rotate(10 80 90)">
        ${limbs({ stroke: '#1e3a8a', armL: 'M46 95 Q32 104 28 100', armR: 'M114 95 Q128 86 130 78' })}
        ${imoBody(u, { stroke: '#1e3a8a', hideDimples: true })}
        <!-- マフラー首巻き -->
        <path d="M48 100 Q80 110 112 100 L110 109 Q80 118 50 109 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2" />
        ${face('confident', { ink: '#0f172a', cheek: '#f472b6' })}
        <!-- 流線型スピードゴーグル -->
        <path d="M46 66 Q80 58 114 66" stroke="#1e293b" stroke-width="5" fill="none" />
        <rect x="55" y="61" width="22" height="13" rx="6" fill="#fef08a" stroke="#1e293b" stroke-width="2.4" />
        <rect x="83" y="61" width="22" height="13" rx="6" fill="#fef08a" stroke="#1e293b" stroke-width="2.4" />
        <line x1="60" y1="65" x2="70" y2="65" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
        <line x1="88" y1="65" x2="98" y2="65" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
      </g>
      <!-- 稲妻エフェクト -->
      <polygon points="130,36 118,54 127,54 119,70 138,49 128,49" fill="#fde047" stroke="#ca8a04" stroke-width="1.5" stroke-linejoin="round" />
    `,

    /* 18. ギリギリいも（レア） */
    girigiri: (u) => `
      <defs>${baseDefs(u)}</defs>
      ${groundShadow(u, 144, 38)}
      <!-- 緊迫の集中線 -->
      <g stroke="#ef4444" stroke-width="2" stroke-linecap="round" opacity="0.55">
        <line x1="16" y1="26" x2="34" y2="42" />
        <line x1="144" y1="26" x2="126" y2="42" />
        <line x1="10" y1="84" x2="28" y2="84" />
        <line x1="150" y1="84" x2="132" y2="84" />
      </g>
      ${limbs({ armL: 'M46 95 Q34 86 38 77', armR: 'M114 96 Q126 90 124 78' })}
      ${imoBody(u)}
      ${face('sweat')}
      <!-- 大粒の冷や汗 -->
      <path d="M111 58 C111 58, 119 69, 111 74 C103 69, 111 58, 111 58 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2" />
      <circle cx="109" cy="68" r="1.6" fill="#ffffff" />
      <path d="M46 66 C46 66, 51 73, 46 76 C41 73, 46 66, 46 66 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.6" />
      <!-- 右手：真っ赤な0.1秒ストップウォッチ -->
      <g transform="translate(110,56) rotate(12)">
        <rect x="10" y="-4" width="6" height="5" rx="1.5" fill="#94a3b8" stroke="#334155" stroke-width="1.5" />
        <circle cx="13" cy="14" r="14" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.2" />
        <circle cx="13" cy="14" r="10.5" fill="#ffffff" />
        <line x1="13" y1="14" x2="13" y2="6" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" />
        <line x1="13" y1="14" x2="19" y2="12" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" />
        <text x="13" y="22" font-size="6.5" font-weight="900" text-anchor="middle" fill="#dc2626">0.1s</text>
      </g>
    `,

    /* 19. 焼きいも（レア：こんがり皮＋ホクホク黄金断面＋湯気＋新聞紙包み） */
    yakiimo: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#7c2d50', c2: '#501833', c3: '#2c0b1b', hi: '#d69eb8' })}
        <radialGradient id="hoku_${u}" cx="45%" cy="40%" r="65%">
          <stop offset="0%" stop-color="#fef08a" />
          <stop offset="65%" stop-color="#facc15" />
          <stop offset="100%" stop-color="#eab308" />
        </radialGradient>
      </defs>
      ${groundShadow(u, 145, 42)}
      <!-- ふわっと立ち上る湯気 -->
      <path d="M56 38 Q50 28 57 20 Q63 14 57 8" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" opacity="0.88" />
      <path d="M56 38 Q50 28 57 20 Q63 14 57 8" fill="none" stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round" />
      <path d="M80 33 Q74 23 81 15 Q87 9 81 4" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.92" />
      <path d="M80 33 Q74 23 81 15 Q87 9 81 4" fill="none" stroke="#cbd5e1" stroke-width="1.7" stroke-linecap="round" />
      <path d="M104 38 Q98 28 105 20 Q111 14 105 8" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" opacity="0.88" />
      <path d="M104 38 Q98 28 105 20 Q111 14 105 8" fill="none" stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round" />

      ${imoBody(u, { stroke: '#2c0b1b', hideDimples: true, hideRoots: true })}

      <!-- こんがり焼き焦げ斑点 -->
      <ellipse cx="56" cy="70" rx="6" ry="3.5" transform="rotate(-24 56 70)" fill="#1c0811" opacity="0.55" />
      <ellipse cx="105" cy="76" rx="5.5" ry="3" transform="rotate(20 105 76)" fill="#1c0811" opacity="0.5" />

      <!-- ホクホクに割れた鮮やかな黄金断面（上半〜中央） -->
      <path d="M50 76 Q64 66 80 71 Q96 66 110 76 C112 96, 102 108, 80 108 C58 108, 48 96, 50 76 Z"
            fill="url(#hoku_${u})" stroke="#a16207" stroke-width="2.4" />
      <!-- 割れた皮のフチ -->
      <path d="M48 77 Q64 64 80 70 Q96 64 112 77" fill="none" stroke="#501833" stroke-width="3.2" stroke-linecap="round" />

      <!-- ほっこり幸せ顔（黄金断面の中） -->
      ${face('wise', { ink: '#5c2808', cheek: '#fb923c', dy: 4 })}

      <!-- 下半分を包むクラフト紙袋 -->
      <path d="M44 105 L116 105 L108 139 L52 139 Z" fill="#e7cfa8" stroke="#854d0e" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M44 105 L54 112 L64 105 L74 112 L84 105 L94 112 L104 105 L116 105" fill="#d6b482" stroke="#854d0e" stroke-width="1.6" />
      <text x="80" y="129" font-size="11" font-weight="900" text-anchor="middle" fill="#78350f">石焼き</text>
    `,

    /* 20. 留年いも（レア） */
    ryunen: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#b77b9b', c2: '#895372', c3: '#5a3049' })}
      </defs>
      ${groundShadow(u, 144, 38)}
      <!-- ガーン縦線 -->
      <g stroke="#64748b" stroke-width="2.2" stroke-linecap="round" opacity="0.55">
        <line x1="32" y1="36" x2="32" y2="62" />
        <line x1="39" y1="30" x2="39" y2="54" />
        <line x1="121" y1="32" x2="121" y2="56" />
        <line x1="128" y1="38" x2="128" y2="64" />
      </g>
      ${limbs({ armL: 'M46 100 Q37 110 41 118', armR: 'M114 98 Q125 104 123 114' })}
      ${imoBody(u)}
      ${face('sad')}

      <!-- 斜めにずれたくたびれ角帽 -->
      <g transform="translate(-4,4) rotate(-14 80 46)">
        <path d="M58 50 L58 58 Q80 63 102 58 L102 50 Z" fill="#334155" stroke="#0f172a" stroke-width="2" />
        <polygon points="80,29 116,42 80,54 44,42" fill="#475569" stroke="#0f172a" stroke-width="2.2" />
        <path d="M80 42 Q102 47 109 62" fill="none" stroke="#94a3b8" stroke-width="2.2" />
      </g>

      <!-- 右手：真っ赤な「不可」単位レポート -->
      <g transform="translate(108,82) rotate(11)">
        <rect x="0" y="0" width="28" height="34" rx="2.5" fill="#ffffff" stroke="#64748b" stroke-width="2" />
        <line x1="5" y1="8" x2="23" y2="8" stroke="#cbd5e1" stroke-width="2" />
        <line x1="5" y1="14" x2="18" y2="14" stroke="#cbd5e1" stroke-width="2" />
        <circle cx="15" cy="24" r="7.5" fill="none" stroke="#dc2626" stroke-width="2" />
        <text x="15" y="27.5" font-size="9" font-weight="900" text-anchor="middle" fill="#dc2626">不可</text>
      </g>
    `,

    /* 21. 熟練いも（レア） */
    jukuren: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#c0608c', c2: '#8c355f', c3: '#591b39' })}
      </defs>
      ${groundShadow(u, 144, 40)}
      ${limbs({ armL: 'M46 97 Q34 92 33 82', armR: 'M114 97 Q126 91 126 81' })}
      ${imoBody(u)}

      <!-- 職人道着＆黒帯 -->
      <path d="M46 98 Q80 108 114 98 C112 123 99 136 80 136 C61 136 48 123 46 98 Z"
            fill="#f8fafc" stroke="#334155" stroke-width="2.4" />
      <path d="M63 99 L84 123 M97 99 L78 121" stroke="#334155" stroke-width="2.4" />
      <rect x="48" y="114" width="64" height="8" rx="3" fill="#1e293b" stroke="#020617" stroke-width="1.6" />
      <path d="M77 122 L72 135 M83 122 L88 135" stroke="#1e293b" stroke-width="4.5" stroke-linecap="round" />

      <!-- ねじり鉢巻き -->
      <path d="M48 63 Q80 56 112 63 L111 71 Q80 64 49 71 Z" fill="#ffffff" stroke="#b91c1c" stroke-width="2" />
      <path d="M58 62 L63 68 M72 60 L77 67 M86 60 L91 67 M100 62 L105 68" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round" />
      <path d="M111 65 L125 58 L122 68 Z M111 68 L126 73 L118 78 Z" fill="#ffffff" stroke="#b91c1c" stroke-width="1.8" stroke-linejoin="round" />

      ${face('confident', { dy: 3 })}

      <!-- 右手：「百」の印が入った秘伝巻物 -->
      <g transform="translate(114,52) rotate(14)">
        <rect x="0" y="0" width="22" height="30" rx="4" fill="#fef3c7" stroke="#92400e" stroke-width="2" />
        <rect x="-2" y="-2" width="26" height="5" rx="2" fill="#b45309" />
        <rect x="-2" y="27" width="26" height="5" rx="2" fill="#b45309" />
        <circle cx="11" cy="15" r="7" fill="#dc2626" opacity="0.88" />
        <text x="11" y="18.5" font-size="9.5" font-weight="900" text-anchor="middle" fill="#ffffff">百</text>
      </g>
    `,

    /* 22. 夜ふかしいも（レア） */
    yofukashi: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#8b5fa8', c2: '#5b3680', c3: '#351b52', hi: '#ddd6fe' })}
        <linearGradient id="nightCap_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#312e81" />
          <stop offset="100%" stop-color="#1e1b4b" />
        </linearGradient>
      </defs>
      <!-- 背後の三日月＆星空 -->
      <path d="M27 24 A13 13 0 1 0 38 43 A10 10 0 1 1 27 24 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1.6" />
      <circle cx="128" cy="34" r="2.2" fill="#fef08a" />
      <circle cx="137" cy="52" r="1.6" fill="#bae6fd" />
      <circle cx="22" cy="64" r="1.8" fill="#fef08a" />

      ${groundShadow(u, 144, 38)}
      ${limbs({ stroke: '#2e1065', armL: 'M46 98 Q36 105 39 113', armR: 'M114 98 Q125 94 126 86' })}
      ${imoBody(u, { stroke: '#2e1065' })}

      <!-- 星柄パジャマ -->
      <path d="M46 100 Q80 108 114 100 C112 123 99 136 80 136 C61 136 48 123 46 100 Z"
            fill="#3730a3" stroke="#1e1b4b" stroke-width="2.3" />
      <circle cx="62" cy="116" r="2.2" fill="#fde047" />
      <circle cx="80" cy="123" r="2.4" fill="#fde047" />
      <circle cx="98" cy="114" r="2.2" fill="#fde047" />
      <circle cx="71" cy="109" r="1.6" fill="#bae6fd" />
      <circle cx="90" cy="126" r="1.6" fill="#bae6fd" />

      ${face('sleepy', { ink: '#1e1b4b' })}

      <!-- ナイトキャップ＆ボンボン -->
      <path d="M51 58 C53 31, 90 24, 114 44 C122 50, 128 58, 125 68 C116 61, 109 57, 108 57 C95 52, 65 52, 51 58 Z"
            fill="url(#nightCap_${u})" stroke="#0f172a" stroke-width="2.2" />
      <path d="M49 57 Q80 51 110 57 L109 63 Q80 57 50 63 Z" fill="#e0e7ff" stroke="#312e81" stroke-width="1.8" />
      <circle cx="126" cy="70" r="6" fill="#fef08a" stroke="#ca8a04" stroke-width="1.8" />

      <!-- 右手：ホットコーヒーマグカップ -->
      <g transform="translate(115,82)">
        <rect x="0" y="4" width="17" height="17" rx="3" fill="#ffffff" stroke="#475569" stroke-width="2" />
        <path d="M17 8 C22 8, 22 17, 17 17" fill="none" stroke="#475569" stroke-width="2.2" />
        <ellipse cx="8.5" cy="6" rx="6.5" ry="2" fill="#78350f" />
        <path d="M6 1 Q4 -3 7 -6 M11 1 Q13 -3 10 -6" stroke="#cbd5e1" stroke-width="1.5" fill="none" stroke-linecap="round" />
      </g>
    `,

    /* 23. いも仙人（★動く特別いも：東洋の悟り系ゴージャス・黄金円相・翡翠×金縁道服＆紅帯・天衣・多層白ひげ・翡翠宝珠＆赤房＆金ひょうたん杖・金縁瑞雲） */
    sennin: (u) => `
      <defs>
        ${baseDefs(u, { c1: '#d89ab4', c2: '#a6577b', c3: '#6f2e4e', hi: '#fce7f3' })}
        <linearGradient id="jade_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#34d399" />
          <stop offset="55%" stop-color="#059669" />
          <stop offset="100%" stop-color="#065f46" />
        </linearGradient>
        <radialGradient id="jadeOrb_${u}" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#d1fae5" />
          <stop offset="48%" stop-color="#34d399" />
          <stop offset="100%" stop-color="#047857" />
        </radialGradient>
        <radialGradient id="senninAura_${u}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#6ee7b7" stop-opacity="0.48" />
          <stop offset="60%" stop-color="#fde68a" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#fde68a" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- 東洋仙境オーラ＆回転する黄金の墨筆円相 -->
      <circle cx="80" cy="80" r="68" fill="url(#senninAura_${u})" />
      <g class="anim-sennin-enso">
        <path d="M80 18 A62 62 0 1 1 36 36" fill="none" stroke="url(#gold_${u})" stroke-width="5.5" stroke-linecap="round" opacity="0.88" />
        <path d="M80 24 A56 56 0 1 1 42 40" fill="none" stroke="#fef08a" stroke-width="1.6" stroke-dasharray="5 7" opacity="0.8" />
      </g>

      <!-- 浮遊する翡翠の霊玉 -->
      <circle class="anim-sennin-wisp" cx="26" cy="52" r="4.2" fill="#6ee7b7" stroke="#059669" stroke-width="1.4" />
      <circle class="anim-sennin-wisp" cx="136" cy="48" r="3.6" fill="#fde047" stroke="#b45309" stroke-width="1.3" style="animation-delay:0.9s" />

      <g class="anim-sennin-float">
        <!-- 肩後ろを舞う翡翠×金の天衣 -->
        <g class="anim-sennin-sway">
          <path d="M24 106 C10 82, 22 46, 52 58 C65 64, 95 64, 108 58 C138 46, 150 82, 136 106"
                fill="none" stroke="url(#jade_${u})" stroke-width="7.5" stroke-linecap="round" />
          <path d="M24 106 C10 82, 22 46, 52 58 C65 64, 95 64, 108 58 C138 46, 150 82, 136 106"
                fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round" />
        </g>

        <!-- 右手側：翡翠の宝珠＆赤い房＆金のひょうたん付き仙人杖 -->
        <g transform="translate(120,30)">
          <path d="M10 18 C14 36, 7 64, 10 98" fill="none" stroke="#78350f" stroke-width="4.4" stroke-linecap="round" />
          <path d="M10 18 C18 8, 22 22, 11 26" fill="none" stroke="#92400e" stroke-width="3.6" stroke-linecap="round" />
          <!-- 発光する翡翠の宝珠 -->
          <circle class="anim-sennin-orb" cx="10" cy="14" r="8.5" fill="url(#jadeOrb_${u})" stroke="#facc15" stroke-width="2" />
          <circle cx="7.5" cy="11.5" r="2.2" fill="#ffffff" opacity="0.85" />
          <!-- 赤い房 -->
          <line x1="12" y1="26" x2="17" y2="35" stroke="#dc2626" stroke-width="2" />
          <polygon points="15,35 19,35 21,45 13,45" fill="#ef4444" stroke="#991b1b" stroke-width="1.2" />
          <!-- 金のひょうたん -->
          <circle cx="4" cy="40" r="4.2" fill="url(#gold_${u})" stroke="#92400e" stroke-width="1.3" />
          <circle cx="4" cy="47.5" r="5.6" fill="url(#gold_${u})" stroke="#92400e" stroke-width="1.3" />
          <line x1="1" y1="43.5" x2="7" y2="43.5" stroke="#dc2626" stroke-width="1.6" />
        </g>

        ${imoBody(u, { stroke: '#4a2338', hideDimples: true, hideRoots: true })}

        <!-- 翡翠×金縁の東洋仙人道服＆紅帯 -->
        <path d="M45 96 Q80 105 115 96 C114 123 100 135 80 135 C60 135 46 123 45 96 Z"
              fill="url(#jade_${u})" stroke="#064e3b" stroke-width="2.4" />
        <path d="M60 98 L83 122 M100 98 L77 122" stroke="#fde047" stroke-width="3" stroke-linecap="round" />
        <rect x="49" y="114" width="62" height="7.5" rx="3" fill="#dc2626" stroke="#fde047" stroke-width="1.6" />
        <circle cx="80" cy="117.5" r="3.4" fill="#fde047" stroke="#991b1b" stroke-width="1.2" />

        <!-- 頭頂の仙人おだんご＆金の簪 -->
        <circle cx="80" cy="36" r="10.5" fill="#f1f5f9" stroke="#64748b" stroke-width="2" />
        <line x1="62" y1="36" x2="98" y2="36" stroke="url(#gold_${u})" stroke-width="3" stroke-linecap="round" />
        <circle cx="62" cy="36" r="3" fill="#34d399" stroke="#065f46" stroke-width="1.2" />
        <circle cx="98" cy="36" r="3" fill="#34d399" stroke="#065f46" stroke-width="1.2" />

        <!-- 穏やかな悟り顔＆長い白眉 -->
        <path d="M56 76 Q66 69 75 76" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" fill="none" />
        <path d="M56 76 Q66 69 75 76" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round" fill="none" />
        <path d="M104 76 Q94 69 85 76" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" fill="none" />
        <path d="M104 76 Q94 69 85 76" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round" fill="none" />
        ${face('wise', { ink: '#3b1929', cheek: '#fb7185', dy: 1 })}

        <!-- 多層の長い白ひげ（風揺らぎ） -->
        <g class="anim-sennin-sway">
          <path d="M62 94 C60 112, 68 128, 80 132 C92 128, 100 112, 98 94 Q80 100 62 94 Z"
                fill="#ffffff" stroke="#94a3b8" stroke-width="1.8" />
          <path d="M70 98 Q74 116 80 127 Q86 116 90 98" fill="none" stroke="#e2e8f0" stroke-width="2" />
        </g>

        <!-- 足元の金縁付き瑞雲（筋斗雲） -->
        <path d="M34 137 C24 137, 22 124, 34 123 C38 113, 54 114, 59 121 C68 114, 92 114, 101 121 C106 114, 122 113, 126 123 C138 124, 136 137, 126 137 Z"
              fill="#fffbeb" stroke="#d97706" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M44 132 Q62 127 80 132 Q98 127 116 132" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round" />
      </g>
    `,

    /* 24. シンギュラリティいも（★動く特別いも：電脳宇宙・シアン幾何学回路・ホログラムデータリング・プリズム粒子・頭上菱形コア ※∞記号は付けない） */
    singularity: (u) => `
      <defs>
        <radialGradient id="singBody_${u}" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#312e81" />
          <stop offset="50%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </radialGradient>
        <linearGradient id="cyberGrad_${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#22d3ee" />
          <stop offset="50%" stop-color="#818cf8" />
          <stop offset="100%" stop-color="#e879f9" />
        </linearGradient>
        <radialGradient id="singAura_${u}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.52" />
          <stop offset="55%" stop-color="#a855f7" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#06b6d4" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- 電脳宇宙オーラ -->
      <circle cx="80" cy="90" r="70" fill="url(#singAura_${u})" />

      <!-- 周回するホログラムデータリング1・2 -->
      <g class="anim-sing-ring1">
        <ellipse cx="80" cy="90" rx="64" ry="26" transform="rotate(-22 80 90)" fill="none" stroke="#22d3ee" stroke-width="2.2" stroke-dasharray="12 5 3 5" />
        <circle cx="139" cy="67" r="3.8" fill="#67e8f9" />
        <circle cx="21" cy="113" r="3.2" fill="#e879f9" />
      </g>
      <g class="anim-sing-ring2">
        <ellipse cx="80" cy="90" rx="62" ry="25" transform="rotate(26 80 90)" fill="none" stroke="#e879f9" stroke-width="2" stroke-dasharray="6 6" />
        <rect x="24" y="59" width="6" height="6" transform="rotate(45 27 62)" fill="#22d3ee" />
        <rect x="130" y="114" width="6" height="6" transform="rotate(45 133 117)" fill="#f0abfc" />
      </g>

      <g class="anim-sing-float">
        <!-- 頭上の菱形シンギュラリティコア（∞記号なし） -->
        <g class="anim-sing-core">
          <polygon points="80,9 92,23 80,37 68,23" fill="url(#cyberGrad_${u})" stroke="#ffffff" stroke-width="2" />
          <polygon points="80,15 86,23 80,31 74,23" fill="#ffffff" />
        </g>

        <!-- 本体（時折デジタルグリッチ揺らぎ） -->
        <g class="anim-sing-glitch">
          <path d="M80 46 C104 46, 118 67, 116 95 C114 121, 100 137, 80 137 C60 137, 46 121, 44 95 C42 67, 56 46, 80 46 Z"
                fill="url(#singBody_${u})" stroke="url(#cyberGrad_${u})" stroke-width="3.4" />

          <!-- 発光するシアン幾何学回路パターン -->
          <g class="anim-sing-pulse" fill="none" stroke="#22d3ee" stroke-width="1.6" stroke-linecap="round">
            <path d="M80 47 L80 62 L68 70" />
            <path d="M80 62 L92 70" />
            <path d="M47 94 L59 94 L66 106 L66 124" />
            <path d="M113 94 L101 94 L94 106 L94 124" />
            <path d="M66 112 L80 119 L94 112" stroke="#e879f9" />
            <circle cx="80" cy="119" r="3" fill="#22d3ee" />
            <circle cx="66" cy="106" r="2" fill="#e879f9" />
            <circle cx="94" cy="106" r="2" fill="#e879f9" />
          </g>

          <!-- デジタルホログラムバイザーライン -->
          <path d="M51 77 L61 74 L99 74 L109 77" fill="none" stroke="#67e8f9" stroke-width="1.4" opacity="0.7" />
          ${face('cyber')}
        </g>
      </g>

      <!-- プリズム粒子 -->
      <polygon points="24,38 28,34 32,38 28,42" fill="#67e8f9" opacity="0.85" />
      <polygon points="130,36 134,32 138,36 134,40" fill="#f0abfc" opacity="0.85" />
      <polygon points="134,132 137,129 140,132 137,135" fill="#22d3ee" opacity="0.8" />
    `
  };

  /**
   * キャラクターIDからインラインSVG文字列を生成する
   * @param {string} id - キャラID（例: 'imo', 'daigaku', 'sennin'）
   * @param {object} [opts] - { className?: string }
   */
  global.renderImoSvg = function renderImoSvg(id, opts) {
    const u = ++_svgUid;
    const fn = RENDERERS[id] || RENDERERS.imo;
    const cls = (opts && opts.className) ? opts.className : 'w-full h-full';
    return `<svg viewBox="0 0 160 160" class="${cls}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${id}">${fn(u)}</svg>`;
  };
})(window);
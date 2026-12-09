/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 결과물": "03 — Assets",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"10행 · 13열": "10 rows · 13 columns",
"75–90점": "75–90",
"75점 미만": "below 75",
"90점 미만": "below 90",
"90점 이상": "90 and above",
"AI 생성물 표시 점검": "AI-generated content disclosure check",
"AI 생성물 표시 점수": "AI content disclosure score",
"AI 생성물 표시·고지 대장": "AI-generated content disclosure ledger",
"AI 생성물 표시·고지 대장에서 사전 고지, 결과물 표시, 표시 문구, 인식 방식, 기계 판독, 실사·딥페이크, 대상·예외, 검수·기록을 여덟 신호로 판정하고 다시 볼 결과물을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges an AI-generated content disclosure ledger on prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and exception, and review in eight signals, and points to the assets to look at again. The ledger is neither stored nor sent anywhere.",
"AI 생성물 표시·고지 대장을 그대로 넣으면 결과물마다 여덟 신호 — 사전 고지, 결과물 표시, 표시 문구, 인식 방식, 기계 판독, 실사·딥페이크, 대상·예외, 검수·기록 — 를 견주어 다시 볼 결과물을 가려냅니다. 표시 없는 결과물, 기계 판독만 하고 안내 문구가 없는 표시, 배포 채널과 맞지 않는 내부용 예외를 행 번호로 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the disclosure ledger of AI-generated content as it is: for each asset Genmark compares eight signals — prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and exception, and review — and shows which assets need another look. Unlabelled output, labels that exist only in metadata without a notice, and internal-use exceptions on public channels are written with row numbers, in an order to fix. The ledger is neither stored nor sent.",
"AI가 만들었다고 밝혔나": "say AI made it",
"CSV 저장": "Save CSV",
"Genmark 홈": "Genmark home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· external CDN 0 · static page",
"가시": "visible",
"가장 낮은 행": "Lowest row",
"결과물": "Asset",
"결과물 목록": "Assets",
"결과물 수": "Assets",
"결과물 표시": "Output label",
"고지": "Notice",
"고지·표시·문구·기계 판독": "Notice · label · method · machine",
"고지와 표시는 다른 의무다": "Notice and label are separate duties",
"규칙": "Rules",
"기계 판독": "Machine-readable",
"기계가 읽는 표시만으로는 부족하다": "A machine-readable mark alone is not enough",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"대장": "Ledger",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger leaves nothing behind",
"막대 하나가 결과물 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 결과물부터 표시를 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one asset and its length is that row's score. Fixing the lowest-scoring assets first raises the whole ledger fastest. Rows below 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 결과물ID, 결과물명, 유형, 생성형AI, 사전고지, 결과물표시, 표시방식, 표시문구, 기계판독, 실사구분, 예외사유, 배포채널, 검수. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — asset ID, name, type, generative AI, prior notice, label, method, wording, machine-readable, realism, exception, channel, review. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 결과물마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 생성형AI·사전고지·결과물표시에는 예·아니오, 표시방식에는 가시·메타데이터·가시 + C2PA, 표시문구에는 실제로 붙인 문장, 기계판독에는 C2PA·워터마크·메타데이터·없음, 실사구분에는 예·아니오, 예외사유에는 해당없음·내부용·명백을 적으면 됩니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per asset is enough. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. For generative AI, prior notice and label write yes or no; for method, visible, metadata or visible + C2PA; for wording, the sentence actually attached; for machine-readable, C2PA, watermark, metadata or none; for realism, yes or no; for exception, none, internal use or obvious. The ledger is read inside the browser only.",
"메타": "meta",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(결과물 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 법률 판단이나 표시 적정성 감정을 대신하지 않고, 배포 전 점검 회의에 올릴 근거만 남깁니다.": "Each sentence carries the conditions behind its number: the number of assets, and the rule applied with its basis. This report does not replace a legal judgment or an opinion on whether a label is adequate; it leaves the evidence for a pre-release review meeting.",
"문제 유형 필터": "Issue type filter",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"방식": "Method",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛기록원)의 가상 결과물이며, 실제 작품·인물·기관과 관계가 없습니다.": "A pasted ledger is read inside the browser only, and nothing is stored when the check ends. Reports and CSV files are created only when the user downloads them. Every sample is a fictional asset of a fictional institution (Hanbit Archives) and has no relation to any real work, person or institution.",
"비우기": "Clear",
"사용 안내": "Guide",
"사전 고지": "Prior notice",
"숏영상": "Short video",
"숫자에 조건을 붙여": "Put conditions on the numbers",
"시행령 제23조는 사람이 인식하는 방법 또는 기계가 판독하는 방법을 허용하되, 기계 판독을 택하면 결과물이 생성형 AI로 만들어졌다는 사실을 안내 문구·음성 등으로 1회 이상 제공하도록 합니다. 메타데이터·C2PA만 있고 화면에 아무 문구가 없으면 높음으로 셉니다. 실제와 구분하기 어려운 음향·이미지·영상은 제31조③에 따라 더 분명하게 표시해야 합니다.": "Article 23 of the Enforcement Decree allows a human-readable or a machine-readable method, but when the machine-readable route is chosen the fact that generative AI made the output must be provided at least once through wording or voice. Metadata or C2PA alone with no sentence on screen is counted as high. Sound, images and video hard to tell from reality need a clearer mark under Article 31(3).",
"심각도 필터": "Severity filter",
"어느 결과물부터 다시 볼까": "Which asset to look at first",
"없음": "none",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"유형": "Type",
"이 결과물은": "Did this output",
"이 대장은 표시 의무를 지켰나": "Did this ledger keep the disclosure duty",
"이 도구는 대장에 적힌 값만 봅니다. 화면에서 문구가 실제로 보이는지, 워터마크가 결과물에 살아 있는지, 예외 사유가 정당한지는 확인하지 못합니다. 기관의 표시 지침이나 계약 조건이 이 기준과 다르면 그것을 먼저 따르세요. 이 페이지는 법률 자문이 아닙니다.": "This tool sees only the values written in the ledger. It cannot confirm that wording is actually visible on screen, that the watermark survives in the asset, or that an exception is justified. Where an institution's disclosure rules or a contract set a different standard, follow them first. This page is not legal advice.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
"이번에 고칠 세 가지": "Three things to fix now",
"인공지능기본법 제31조는 ① 생성형 AI를 이용한 제품·서비스임을 이용자에게 사전에 고지하는 것과 ② 결과물이 생성형 AI로 만들어졌다는 사실을 표시하는 것을 나누어 둡니다. 그래서 이 도구는 “사전고지”와 “결과물표시”를 따로 셉니다. 둘 중 하나만 되어 있으면 그 행은 낮게 떨어집니다.": "Article 31 of the AI Framework Act separates (1) telling users in advance that a product or service uses generative AI from (2) marking that an output was generated by generative AI. This tool therefore counts prior notice and output label separately. With only one of the two, the row drops.",
"인물 아바타": "Portrait avatar",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(실제 화면에서 문구가 보이는지, 워터마크가 살아 있는지, 예외가 정당한지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, it always states what this tool cannot see: whether the wording is actually visible on screen, whether the watermark survives in the file, and whether an exception is justified.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, paste the same ledger again and record how the score and the number of flagged rows moved.",
"주요 섹션": "Main sections",
"지적": "findings",
"지적 16건": "16 findings",
"축제 포스터": "Festival poster",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Judging rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛기록원 2026년 대장": "Sample · Hanbit Archives, 2026 ledger",
"표본 — 손볼 곳이 많은 대장": "Sample — a ledger with much to fix",
"표본 — 요건을 갖춘 대장": "Sample — a ledger that meets the rules",
"표본 결과물": "sample assets",
"표본 표시 대장 판정 요약": "Sample disclosure ledger verdict summary",
"표시": "Label",
"표시 대장 넣기로 바로 가기": "Skip to the disclosure ledger input",
"표시 대장을 그대로 넣으세요": "Paste the disclosure ledger as it is",
"표시 문구": "Wording",
"표시 있음": "labelled",
"할 일": "To do",
"행 평균": "Row average",
"행별 점수": "Score by row",
"확인 목록": "Check list"
};
  var RULES = [];
  var TITLE_EN = "Genmark — did this output say AI made it";
  var META_EN = {"og:locale": "en_US", "og:title": "Did this output say AI made it", "og:description": "Prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and review in eight signals. The ledger is never sent.", "twitter:title": "Genmark — did this output say AI made it", "twitter:description": "Unlabelled AI output, machine-only labels and invalid exceptions on one screen. In the browser only.", "description": "Judge an AI-generated content disclosure ledger on prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and review, and see which assets need another look. The ledger never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

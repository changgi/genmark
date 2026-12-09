/*!
 * genmark.js — AI 생성물 표시·고지 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거의 출처는 「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」(약칭 인공지능기본법,
 * 2026-01-22 시행) 제31조(인공지능 투명성 확보 의무)와 같은 법 시행령 제23조다.
 *  제31조① 고영향·생성형 AI를 이용한 제품·서비스는 그 사실을 이용자에게 사전에 고지
 *  제31조② 생성형 AI 결과물은 생성형 AI에 의하여 생성되었다는 사실을 표시
 *  제31조③ 실제와 구분하기 어려운 가상의 음향·이미지·영상은 명확하게 인식할 수 있는 방식으로 고지·표시
 *          (예술적·창의적 표현물은 전시·향유를 저해하지 않는 방식으로 가능)
 *  시행령 제23조② 사람이 인식하는 방법 또는 기계가 판독하는 방법(기계 판독이면
 *          안내 문구·음성 등을 1회 이상 제공)
 *  제43조①1 과태료 3천만원 이하(제31조제1항 위반)
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "notice", ko: "사전 고지", en: "Prior notice", max: 12 },
  { key: "label", ko: "결과물 표시", en: "Output label", max: 20 },
  { key: "wording", ko: "표시 문구", en: "Wording", max: 14 },
  { key: "visibility", ko: "인식 방식", en: "Recognisability", max: 12 },
  { key: "machine", ko: "기계 판독", en: "Machine-readable", max: 6 },
  { key: "synthetic", ko: "실사·딥페이크", en: "Realistic media", max: 14 },
  { key: "scope", ko: "대상·예외", en: "Scope & exception", max: 12 },
  { key: "record", ko: "검수·기록", en: "Review & record", max: 10 },
];

/* 실제와 구분하기 어려운 매체 — 영상·음성·이미지. */
export const REALISTIC = ["이미지", "영상", "음성", "사진", "아바타", "image", "video", "audio", "photo", "voice"];

const YES = /^(예|있음|있|표시|적용|완료|사용|함|yes|y|true|on|present|done|applied)$/i;
const NO = /^(아니오|아니요|없음|없|미표시|미적용|안\s*함|no|n|false|off|none|absent|not applied)$/i;
const NONE = /^(없음|없|무|해당\s*없음|해당없음|미해당|no|none|n|-|—|not applicable|na|n\/a)$/i;
const UNCLEAR = /^(모름|불명|미상|확인\s*안\s*됨|검토\s*중|unknown|unclear|tbd)$/i;

const COLS = {
  id: ["결과물id", "결과물 id", "산출물id", "관리번호", "번호", "id", "asset id", "assetid"],
  name: ["결과물명", "산출물명", "파일명", "제목", "이름", "name", "title", "asset"],
  kind: ["유형", "매체", "형식", "종류", "type", "kind", "medium"],
  gen: ["생성형ai", "생성형 ai", "ai사용", "ai 사용", "생성ai", "generative ai", "ai used"],
  prenotice: ["사전고지", "사전 고지", "이용자고지", "고지", "prior notice", "notice"],
  label: ["결과물표시", "결과물 표시", "표시", "라벨", "label", "disclosure"],
  method: ["표시방식", "표시 방식", "방식", "method", "display"],
  text: ["표시문구", "표시 문구", "문구", "고지문", "wording", "label text"],
  machine: ["기계판독", "기계 판독", "워터마크", "메타데이터", "machine", "machine-readable", "watermark", "metadata"],
  synthetic: ["실사구분", "실사 구분", "딥페이크", "실제와구분", "synthetic", "deepfake", "realistic"],
  exception: ["예외사유", "예외 사유", "예외", "exception", "exemption"],
  channel: ["배포채널", "배포 채널", "채널", "공개범위", "channel", "distribution"],
  review: ["검수", "검수기록", "검토", "review", "qa"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(low(h)));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.name === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      name: pick("name"),
      kindRaw: pick("kind"),
      genRaw: pick("gen"),
      noticeRaw: pick("prenotice"),
      labelRaw: pick("label"),
      methodRaw: pick("method"),
      textRaw: pick("text"),
      machineRaw: pick("machine"),
      syntheticRaw: pick("synthetic"),
      exceptionRaw: pick("exception"),
      channelRaw: pick("channel"),
      reviewRaw: pick("review"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function yesKind(raw) {
  const s = norm(raw);
  if (!s) return "missing";
  if (YES.test(s)) return "yes";
  if (NO.test(s)) return "no";
  if (UNCLEAR.test(s)) return "unknown";
  return "unknown";
}

export function genKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "no";
  if (YES.test(s)) return "yes";
  if (NO.test(s)) return "no";
  if (UNCLEAR.test(s)) return "unknown";
  return "unknown";
}

export function methodKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (UNCLEAR.test(s)) return "unknown";
  const human = /가시|화면|자막|라벨|배지|오버레이|음성|안내|visible|on-?screen|caption|badge|label|overlay|voice|notice/.test(s);
  const machine = /메타|meta|워터마크|watermark|c2pa|서명|exif|machine/.test(s);
  if (human && machine) return "both";
  if (human) return "human";
  if (machine) return "machine";
  return "unknown";
}

export function machineKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (UNCLEAR.test(s)) return "unknown";
  if (/c2pa|content\s*credential|콘텐츠\s*크리덴셜/.test(s)) return "c2pa";
  if (/워터마크|watermark|워터\s*마크/.test(s)) return "watermark";
  if (/메타|metadata|exif|xmp|해시|hash|서명|sign/.test(s)) return "metadata";
  return "unknown";
}

export function syntheticKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "no";
  if (/^(예|있음|있|해당|yes|y|true)$/i.test(s)) return "yes";
  if (/^(아니오|아니요|없음|없|no|n|false)$/i.test(s)) return "no";
  if (/예술|창작|art|creative/.test(s)) return "art";
  if (UNCLEAR.test(s)) return "unknown";
  return "unknown";
}

export function exceptionKind(raw) {
  const s = norm(raw);
  if (!s) return "missing";
  if (NONE.test(s)) return "none";
  if (/명백|자명|obvious|evident/.test(s)) return "obvious";
  if (/내부|internal|사내/.test(s)) return "internal";
  if (UNCLEAR.test(s)) return "unknown";
  return "unknown";
}

export function channelKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "missing";
  const external = /홈페이지|웹|유튜브|유투브|sns|인스타|페이스북|엑스|트위터|블로그|인쇄|출판|배포|전시|공개|방송|광고|앱|web|site|youtube|instagram|facebook|blog|print|publish|exhibit|public|broadcast|ads|app/.test(s);
  if (external) return "external";
  if (/내부|internal|사내/.test(s)) return "internal";
  return "unknown";
}

export function kindOf(raw) {
  const s = low(raw);
  if (!s) return "unknown";
  for (const k of REALISTIC) if (s.includes(k)) return k;
  if (/텍스트|글|문서|text|copy/.test(s)) return "text";
  if (/웹툰|만화|comic|webtoon/.test(s)) return "webtoon";
  if (/3d|모델|model/.test(s)) return "3d";
  return "unknown";
}

/* 표시 문구가 “무엇이 AI로 만들어졌는지”를 말하는가. */
export function wordingKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "missing";
  const ai = /(생성형|인공지능|ai|에이아이|generative)/i.test(s);
  const made = /(생성|제작|활용|합성|만들|작성|generated|created|made|produced|writ|synthes)/i.test(s);
  if (ai && made) return "clear";
  if (ai || made) return "weak";
  return "vague";
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 95) return "ready";
  if (score >= 75) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const gen = genKind(r.genRaw);
    const notice = yesKind(r.noticeRaw);
    const label = yesKind(r.labelRaw);
    const method = methodKind(r.methodRaw);
    const wording = wordingKind(r.textRaw);
    const machine = machineKind(r.machineRaw);
    const synthetic = syntheticKind(r.syntheticRaw);
    const exception = exceptionKind(r.exceptionRaw);
    const channel = channelKind(r.channelRaw);
    const review = yesKind(r.reviewRaw);
    const kind = kindOf(r.kindRaw);
    const realistic = REALISTIC.includes(kind);

    /* 1 — 사전 고지 (제31조①) */
    if (gen === "yes") {
      if (notice === "missing" || notice === "no") { flag("notice", r.i); add("notice_missing", "high", r.i); }
      else if (notice === "unknown") { flag("notice", r.i); add("notice_unclear", "low", r.i, { sample: r.noticeRaw }); }
    }

    /* 2 — 결과물 표시 (제31조②) */
    if (gen === "yes") {
      if (label === "missing" || label === "no") { flag("label", r.i); add("label_missing", "high", r.i); }
      else if (label === "unknown") { flag("label", r.i); add("label_unclear", "low", r.i, { sample: r.labelRaw }); }
    }

    /* 3 — 표시 문구 */
    if (gen === "yes" && label === "yes") {
      if (wording === "missing") { flag("wording", r.i); add("wording_missing", "med", r.i); }
      else if (wording !== "clear") { flag("wording", r.i); add("wording_weak", "med", r.i, { sample: r.textRaw }); }
    }

    /* 4 — 인식 방식 (시행령 제23조②) */
    if (gen === "yes" && label === "yes") {
      if (method === "missing") { flag("visibility", r.i); add("method_missing", "med", r.i); }
      else if (method === "unknown") { flag("visibility", r.i); add("method_unclear", "low", r.i, { sample: r.methodRaw }); }
      else if (method === "machine") {
        flag("visibility", r.i);
        add("method_machine_only", "high", r.i, { sample: r.methodRaw });
      }
    }

    /* 5 — 기계 판독 표시 (선택, 있으면 안내 문구 필요) */
    if (gen === "yes") {
      if (machine === "missing") { flag("machine", r.i); add("machine_missing", "low", r.i); }
      else if (machine === "unknown") { flag("machine", r.i); add("machine_unclear", "low", r.i, { sample: r.machineRaw }); }
      else if (wording === "missing") {
        flag("machine", r.i);
        add("machine_no_text", "med", r.i, { sample: r.machineRaw });
      }
    }

    /* 6 — 실제와 구분하기 어려운 결과물 (제31조③) */
    if (synthetic === "yes") {
      if (label !== "yes" || !(method === "human" || method === "both")) {
        flag("synthetic", r.i);
        add("synthetic_weak_label", "high", r.i);
      }
    } else if (synthetic === "unknown") {
      flag("synthetic", r.i);
      add("synthetic_unknown", "med", r.i, { sample: r.syntheticRaw });
    } else if (realistic && gen === "yes" && synthetic === "no" && label !== "yes") {
      flag("synthetic", r.i);
      add("realistic_unlabelled", "med", r.i);
    }

    /* 7 — 대상·예외 (시행령 제23조④) */
    if (exception === "internal" && channel === "external") {
      flag("scope", r.i);
      add("exception_invalid", "high", r.i, { sample: r.channelRaw });
    } else if (exception === "obvious" && wording !== "clear") {
      flag("scope", r.i);
      add("exception_weak", "med", r.i);
    } else if (gen === "yes" && (exception === "missing" || exception === "unknown")) {
      flag("scope", r.i);
      add("exception_unrecorded", "low", r.i);
    } else if (gen !== "yes" && exception === "internal" && channel === "external") {
      flag("scope", r.i);
      add("exception_invalid", "high", r.i, { sample: r.channelRaw });
    }

    /* 8 — 검수·기록 */
    if (review === "missing" || review === "no") { flag("record", r.i); add("review_missing", "med", r.i); }
    else if (review === "unknown") { flag("record", r.i); add("review_unclear", "low", r.i, { sample: r.reviewRaw }); }
  }

  /* 식별자 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) { flag("record", r.i); add("id_missing", "low", r.i); }
    else {
      const key = low(r.id);
      if (!ids.has(key)) ids.set(key, []);
      ids.get(key).push(r.i);
    }
    if (!r.name) { flag("record", r.i); add("name_missing", "med", r.i); }
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("record", i); add("id_dup", "med", i); }
  }

  const den = Math.max(1, rows.length);
  const axes = {};
  for (const a of AXES) {
    const ratio = Math.min(1, flags[a.key].size / den);
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    let lost = 0;
    const gen = genKind(r.genRaw);
    const notice = yesKind(r.noticeRaw);
    const label = yesKind(r.labelRaw);
    const method = methodKind(r.methodRaw);
    const wording = wordingKind(r.textRaw);
    const machine = machineKind(r.machineRaw);
    const synthetic = syntheticKind(r.syntheticRaw);
    const exception = exceptionKind(r.exceptionRaw);
    const channel = channelKind(r.channelRaw);
    const review = yesKind(r.reviewRaw);

    if (gen === "yes") {
      if (notice !== "yes") lost += notice === "unknown" ? 3 : 8;
      if (label !== "yes") lost += label === "unknown" ? 3 : 9;
      if (label === "yes") {
        if (wording === "missing") lost += 5;
        else if (wording !== "clear") lost += 4;
        if (method === "missing") lost += 4;
        else if (method === "unknown") lost += 2;
        else if (method === "machine") lost += 6;
      }
      if (machine === "missing") lost += 2;
      else if (machine === "unknown") lost += 2;
      else if (wording === "missing") lost += 4;
      if (synthetic === "yes" && (label !== "yes" || !(method === "human" || method === "both"))) lost += 9;
      if (synthetic === "unknown") lost += 4;
      if (exception === "internal" && channel === "external") lost += 7;
      else if (exception === "obvious" && wording !== "clear") lost += 4;
      else if (exception === "missing" || exception === "unknown") lost += 2;
    }
    if (exception === "internal" && channel === "external" && gen !== "yes") lost += 7;
    if (review !== "yes") lost += review === "unknown" ? 2 : 4;
    if (!r.id) lost += 1;
    if (!r.name) lost += 2;
    rowScore.push({ i: r.i, title: r.name || r.id || `#${r.i}`, score: Math.max(0, round1(100 - lost)), lost: round1(lost) });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    generated: rows.filter((r) => genKind(r.genRaw) === "yes").length,
    noticed: rows.filter((r) => yesKind(r.noticeRaw) === "yes").length,
    labelled: rows.filter((r) => yesKind(r.labelRaw) === "yes").length,
    machine: rows.filter((r) => ["c2pa", "watermark", "metadata"].includes(machineKind(r.machineRaw))).length,
    realistic: rows.filter((r) => syntheticKind(r.syntheticRaw) === "yes").length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return returnFrom({ score, axes, findings, rows, rowScore, stats });
}

function returnFrom(o) {
  return {
    ok: true,
    score: o.score,
    grade: gradeOf(o.score),
    band: bandOf(o.score),
    axes: o.axes,
    findings: o.findings,
    rows: o.rows,
    rowScore: o.rowScore,
    stats: o.stats,
    ruleDate: RULE_DATE,
    version: VERSION,
  };
}

export function rowVerdict(row) {
  const gen = genKind(row.genRaw);
  const label = yesKind(row.labelRaw);
  const notice = yesKind(row.noticeRaw);
  const method = methodKind(row.methodRaw);
  const synthetic = syntheticKind(row.syntheticRaw);
  const review = yesKind(row.reviewRaw);
  if (gen === "yes" && (notice !== "yes" || label !== "yes")) return "unlabelled";
  if (synthetic === "yes" && !(method === "human" || method === "both")) return "realistic";
  if (gen === "yes" && (method === "missing" || method === "machine")) return "weak";
  if (review !== "yes") return "reviewless";
  if (gen !== "yes") return "notai";
  return "ok";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Asset", "Type", "Generative AI", "Prior notice", "Label", "Method", "Wording", "Machine-readable", "Realistic", "Exception", "Channel", "Review", "Row score"]
    : ["행", "결과물명", "유형", "생성형AI", "사전고지", "결과물표시", "표시방식", "표시문구", "기계판독", "실사구분", "예외사유", "배포채널", "검수", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.name, row.kindRaw, row.genRaw, row.noticeRaw, row.labelRaw, row.methodRaw,
      row.textRaw, row.machineRaw, row.syntheticRaw, row.exceptionRaw, row.channelRaw, row.reviewRaw, rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}

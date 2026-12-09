/*!
 * app.js — Genmark 화면. 셈은 genmark.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, VERSION, RULE_DATE,
  genKind, yesKind, methodKind, machineKind, syntheticKind, exceptionKind, kindOf, wordingKind, rowVerdict,
} from "./genmark.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `결과물 ${NF.format(s.stats.rows)}건 · 생성형 AI ${NF.format(s.stats.generated)} · 사전 고지 ${NF.format(s.stats.noticed)} · 표시 ${NF.format(s.stats.labelled)} · 기계 판독 ${NF.format(s.stats.machine)} · 규칙 ${s.ruleDate}`,
    empty: "표시 대장을 기다리는 중입니다.",
    noDoc: "판정할 표시 대장이 없습니다.",
    badHeader: "머리글에서 결과물명(또는 결과물ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 화면에서 문구가 보이는지, 워터마크가 살아 있는지 사람이 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      notice_missing: { title: () => "사전 고지가 없습니다", text: (d) => `${NF.format(d.n)}건에 생성형 AI를 이용한다는 사전 고지가 없습니다. 제품·서비스를 제공하기 전에 AI에 기반해 운용된다는 사실을 이용자에게 알려야 합니다(제31조①).` },
      notice_unclear: { title: () => "사전 고지 여부가 불명확합니다", text: (d) => `${NF.format(d.n)}건이 “${d.sample || "—"}”로만 적혀 있습니다. 고지했는지 예·아니오로 적어 주세요.` },
      label_missing: { title: () => "결과물에 AI 생성 표시가 없습니다", text: (d) => `${NF.format(d.n)}건에 결과물 표시가 없습니다. 생성형 AI로 만들었다는 사실을 결과물에 표시해야 합니다(제31조②).` },
      label_unclear: { title: () => "결과물 표시 여부가 불명확합니다", text: (d) => `${NF.format(d.n)}건이 “${d.sample || "—"}”로만 적혀 있습니다. 표시했는지 예·아니오로 적어 주세요.` },
      wording_missing: { title: () => "표시 문구가 비어 있습니다", text: (d) => `${NF.format(d.n)}건은 표시했다고만 적혀 있고 실제 문구가 없습니다. 이용자가 읽을 문장을 그대로 적어 주세요.` },
      wording_weak: { title: () => "표시 문구가 무엇을 말하는지 약합니다", text: (d) => `${NF.format(d.n)}건의 문구가 “${d.sample || "—"}”입니다. “생성형 AI로 제작”처럼 무엇이 AI로 만들어졌는지 드러나게 적어 주세요.` },
      method_missing: { title: () => "표시 방식을 알 수 없습니다", text: (d) => `${NF.format(d.n)}건에 표시 방식이 없습니다. 가시 문구인지, 메타데이터인지, 둘 다인지 적어 주세요.` },
      method_unclear: { title: () => "표시 방식이 불명확합니다", text: (d) => `${NF.format(d.n)}건이 “${d.sample || "—"}”로만 적혀 있습니다. 사람이 읽는 표시인지 기계가 읽는 표시인지 적어 주세요.` },
      method_machine_only: { title: () => "기계 판독만 하고 안내 문구가 없습니다", text: (d) => `${NF.format(d.n)}건은 메타데이터·워터마크에만 표시했습니다. 기계 판독을 택하면 안내 문구·음성 등으로 1회 이상 알려야 합니다(시행령 제23조②).` },
      machine_missing: { title: () => "기계 판독 표시가 없습니다", text: (d) => `${NF.format(d.n)}건에 C2PA·워터마크·메타데이터가 없습니다. 사람이 읽는 표시만으로도 의무는 되지만, 기계 판독을 더하면 재배포 뒤에도 출처가 남습니다.` },
      machine_unclear: { title: () => "기계 판독 표시가 불명확합니다", text: (d) => `${NF.format(d.n)}건이 “${d.sample || "—"}”로만 적혀 있습니다. C2PA·워터마크·메타데이터 가운데 무엇인지 적어 주세요.` },
      machine_no_text: { title: () => "기계 판독 표시에 안내 문구가 없습니다", text: (d) => `${NF.format(d.n)}건은 C2PA·워터마크를 넣었지만 사람이 읽을 문구가 없습니다. 기계 판독과 함께 안내 문구를 1회 이상 제공해야 합니다(시행령 제23조②2).` },
      synthetic_weak_label: { title: () => "실제와 구분하기 어려운데 표시가 약합니다", text: (d) => `${NF.format(d.n)}건은 실제와 구분하기 어려운 음향·이미지·영상인데 사람이 알아볼 표시가 약합니다. 명확하게 인식할 수 있는 방식으로 고지·표시해야 합니다(제31조③).` },
      synthetic_unknown: { title: () => "실사 구분이 기록되지 않았습니다", text: (d) => `${NF.format(d.n)}건에 실제와 구분하기 어려운지 여부가 없습니다. 예·아니오로 판단을 남겨 주세요.` },
      realistic_unlabelled: { title: () => "실사 매체인데 표시가 없습니다", text: (d) => `${NF.format(d.n)}건은 이미지·영상·음성인데 결과물 표시가 없습니다. 실제와 구분하기 어려운 결과물은 특히 분명한 표시가 필요합니다.` },
      exception_invalid: { title: () => "내부용 예외인데 외부에 배포합니다", text: (d) => `${NF.format(d.n)}건은 예외 사유를 “내부용”으로 적었지만 배포 채널이 “${d.sample || "—"}”입니다. 외부에 나가는 결과물에는 내부 업무용 예외를 쓸 수 없습니다(시행령 제23조④2).` },
      exception_weak: { title: () => "명백 예외의 근거가 약합니다", text: (d) => `${NF.format(d.n)}건은 “명백”을 예외로 적었지만 화면·문구에 AI 활용이 드러나지 않습니다. 예외를 쓰려면 제품명·화면·겉면에서 AI 활용이 명백해야 합니다(시행령 제23조④1).` },
      exception_unrecorded: { title: () => "예외 판단이 기록되지 않았습니다", text: (d) => `${NF.format(d.n)}건에 예외 사유가 비어 있습니다. 해당없음인지, 내부용·명백 예외인지 적어 두세요.` },
      review_missing: { title: () => "검수 기록이 없습니다", text: (d) => `${NF.format(d.n)}건에 배포 전 검수 기록이 없습니다. 표시 문구와 방식을 누가 확인했는지 남기세요.` },
      review_unclear: { title: () => "검수 여부가 불명확합니다", text: (d) => `${NF.format(d.n)}건이 “${d.sample || "—"}”로만 적혀 있습니다. 검수했는지 예·아니오로 적어 주세요.` },
      id_missing: { title: () => "결과물ID가 없습니다", text: (d) => `${NF.format(d.n)}건에 결과물ID가 없습니다. 표시 대장과 결과물 파일을 맞추려면 ID가 필요합니다.` },
      id_dup: { title: () => "결과물ID가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 같은 ID를 씁니다. 결과물마다 하나씩 부여하세요.` },
      name_missing: { title: () => "결과물명이 없습니다", text: (d) => `${NF.format(d.n)}건에 결과물명이 없습니다. 대장만 보고 무엇인지 알 수 있게 적어 주세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 화면에서 문구가 보이는지, 워터마크가 살아 있는지 눈으로 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      notice: "AI를 이용한 제품·서비스임을 이용자가 처음 만나는 화면·안내문·약관에서 미리 알립니다.",
      label: "결과물마다 생성형 AI로 만들어졌다는 표시를 붙입니다. 예술·창의적 표현물은 감상을 해치지 않는 방식으로 붙입니다.",
      wording: "“생성형 AI로 제작”처럼 무엇이 AI로 만들어졌는지 드러나는 문장을 결과물에 그대로 넣습니다.",
      visibility: "사람이 화면·자막·라벨에서 읽을 수 있게 표시하고, 기계 판독만 쓸 때는 안내 문구를 1회 이상 함께 냅니다.",
      machine: "C2PA·워터마크·메타데이터를 넣어 재배포 뒤에도 AI 생성 사실이 따라가게 합니다.",
      synthetic: "실제와 구분하기 어려운 이미지·영상·음성은 더 분명한 문구와 위치로 표시합니다.",
      scope: "배포 채널을 적고, 내부용·명백 예외를 쓰려면 그 근거가 실제로 성립하는지 확인합니다.",
      record: "배포 전 누가 어떤 문구·방식으로 표시했는지 검수 기록을 남깁니다.",
    },
    report: (r) => [
      `AI 생성물 ${NF.format(r.stats.rows)}건의 사전 고지·결과물 표시·표시 문구·인식 방식·기계 판독·실사 구분·대상·예외·검수를 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `생성형 AI로 만든 결과물은 ${NF.format(r.stats.generated)}건, 사전 고지한 결과물은 ${NF.format(r.stats.noticed)}건, 결과물에 표시한 것은 ${NF.format(r.stats.labelled)}건, 기계 판독 표시가 있는 것은 ${NF.format(r.stats.machine)}건입니다. 실제와 구분하기 어려운 결과물은 ${NF.format(r.stats.realistic)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 값만 봅니다. 화면에서 문구가 실제로 보이는지, 워터마크가 결과물에 살아 있는지, 예외 사유가 정당한지는 확인하지 못합니다. 기준은 「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」(2026-01-22 시행) 제31조(인공지능 투명성 확보 의무)와 같은 법 시행령 제23조입니다. 이 페이지는 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. 판정이 “표시 없음”이면 고지·표시 가운데 하나가 빠졌고, “표시 약함”이면 방식이 사람에게 닿지 않습니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 대장 — 남은 것은 화면에서 확인",
      partial: "손볼 결과물이 있는 대장 — 점수가 낮은 결과물부터",
      poor: "먼저 표시를 붙일 결과물이 많은 대장 — 고지·표시·문구",
    },
    headers: { row: "행", asset: "결과물", kind: "유형", notice: "고지", label: "표시", method: "방식", verdict: "판정" },
    verdict: { ok: "확인", unlabelled: "표시 없음", realistic: "실사 위험", weak: "표시 약함", reviewless: "검수 없음", notai: "AI 아님" },
    gen: { yes: "예", no: "아니오", unknown: "불명" },
    yes: { yes: "예", no: "아니오", missing: "없음", unknown: "불명" },
    method: { human: "가시", both: "가시 + 기계", machine: "기계만", missing: "없음", unknown: "불명" },
    machine: { c2pa: "C2PA", watermark: "워터마크", metadata: "메타데이터", missing: "없음", unknown: "불명" },
    synthetic: { yes: "예", no: "아니오", art: "예술", unknown: "불명" },
    kinds: { image: "이미지", video: "영상", audio: "음성", photo: "사진", voice: "음성", avatar: "아바타", text: "텍스트", webtoon: "웹툰", "3d": "3D", unknown: "—" },
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} assets · generative AI ${NF.format(s.stats.generated)} · prior notice ${NF.format(s.stats.noticed)} · labelled ${NF.format(s.stats.labelled)} · machine-readable ${NF.format(s.stats.machine)} · rules ${s.ruleDate}`,
    empty: "Waiting for a disclosure ledger.",
    noDoc: "No disclosure ledger to judge.",
    badHeader: "No asset (or asset ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking that the wording is visible and the watermark survives.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      notice_missing: { title: () => "No prior notice", text: (d) => `${NF.format(d.n)} assets carry no prior notice that generative AI is used. Users must be told the product or service runs on AI before they use it (Art. 31(1)).` },
      notice_unclear: { title: () => "The prior notice is unclear", text: (d) => `${NF.format(d.n)} assets only say “${d.sample || "—"}”. Record yes or no.` },
      label_missing: { title: () => "No AI-generated label on the output", text: (d) => `${NF.format(d.n)} assets are not labelled. The fact that generative AI made them must be marked on the output (Art. 31(2)).` },
      label_unclear: { title: () => "The label status is unclear", text: (d) => `${NF.format(d.n)} assets only say “${d.sample || "—"}”. Record yes or no.` },
      wording_missing: { title: () => "The label has no wording", text: (d) => `${NF.format(d.n)} assets say a label exists but carry no actual text. Write the sentence users will read.` },
      wording_weak: { title: () => "The wording says too little", text: (d) => `${NF.format(d.n)} assets use “${d.sample || "—"}”. Say what the AI made, as in “created with generative AI”.` },
      method_missing: { title: () => "The label method is missing", text: (d) => `${NF.format(d.n)} assets do not say how the label is delivered. Record visible wording, metadata, or both.` },
      method_unclear: { title: () => "The label method is unclear", text: (d) => `${NF.format(d.n)} assets only say “${d.sample || "—"}”. State whether the label is human-readable or machine-readable.` },
      method_machine_only: { title: () => "Machine-readable only, with no notice", text: (d) => `${NF.format(d.n)} assets are marked only in metadata or a watermark. A machine-readable label must come with wording or voice provided at least once (Decree Art. 23(2)).` },
      machine_missing: { title: () => "No machine-readable mark", text: (d) => `${NF.format(d.n)} assets have no C2PA, watermark or metadata. A human-readable label meets the duty, but a machine-readable mark keeps the origin through re-sharing.` },
      machine_unclear: { title: () => "The machine-readable mark is unclear", text: (d) => `${NF.format(d.n)} assets only say “${d.sample || "—"}”. Name C2PA, watermark or metadata.` },
      machine_no_text: { title: () => "Machine-readable mark without wording", text: (d) => `${NF.format(d.n)} assets carry C2PA or a watermark but no human-readable sentence. A machine-readable label must be accompanied by wording or voice at least once (Decree Art. 23(2)2).` },
      synthetic_weak_label: { title: () => "Realistic media with a weak label", text: (d) => `${NF.format(d.n)} assets are sound, images or video hard to tell from reality, yet the human-readable label is weak. They need notice in a way users clearly recognise (Art. 31(3)).` },
      synthetic_unknown: { title: () => "Realism is not recorded", text: (d) => `${NF.format(d.n)} assets do not say whether they could be mistaken for real. Record yes or no.` },
      realistic_unlabelled: { title: () => "Realistic media with no label", text: (d) => `${NF.format(d.n)} assets are image, video or audio without a label. Media hard to tell from reality needs a clearer mark.` },
      exception_invalid: { title: () => "Internal-use exception on an external release", text: (d) => `${NF.format(d.n)} assets claim an internal-use exception while the channel is “${d.sample || "—"}”. The internal-use exception cannot cover output released to the public (Decree Art. 23(4)2).` },
      exception_weak: { title: () => "The obviousness exception has no basis", text: (d) => `${NF.format(d.n)} assets claim the obvious exception, yet AI use does not show on the screen or wording. The exception needs AI use to be obvious from the product name, screen or surface (Decree Art. 23(4)1).` },
      exception_unrecorded: { title: () => "The exception decision is not recorded", text: (d) => `${NF.format(d.n)} assets leave the exception field empty. Record none, internal use, or obvious.` },
      review_missing: { title: () => "No review record", text: (d) => `${NF.format(d.n)} assets have no pre-release review. Record who checked the wording and method.` },
      review_unclear: { title: () => "The review status is unclear", text: (d) => `${NF.format(d.n)} assets only say “${d.sample || "—"}”. Record yes or no.` },
      id_missing: { title: () => "No asset ID", text: (d) => `${NF.format(d.n)} assets have no ID. An ID is needed to line the ledger up with the files.` },
      id_dup: { title: () => "Asset IDs overlap", text: (d) => `${NF.format(d.n)} assets share one ID. Give each its own.` },
      name_missing: { title: () => "No asset name", text: (d) => `${NF.format(d.n)} assets have no name. Name them so the ledger alone says what they are.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking by eye that the wording is visible and the watermark survives.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      notice: "Tell users that AI is used where they first meet the product: the screen, the guide, the terms.",
      label: "Put an AI-generated mark on every output. Creative works may carry it in a way that does not spoil the experience.",
      wording: "Write a sentence that says what the AI made, such as “created with generative AI”, and put it on the output.",
      visibility: "Make the label readable on screen, in captions or on a badge; when going machine-only, provide wording at least once too.",
      machine: "Add C2PA, a watermark or metadata so the AI origin follows the file through re-sharing.",
      synthetic: "Mark realistic images, video and audio more clearly, in wording and placement.",
      scope: "Record the release channel and check that an internal-use or obvious exception actually holds.",
      record: "Keep a pre-release review of who applied which wording and method.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} AI-generated assets were judged on prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and exception, and review against eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.generated)} assets used generative AI, ${NF.format(r.stats.noticed)} gave prior notice, ${NF.format(r.stats.labelled)} were labelled, and ${NF.format(r.stats.machine)} carry a machine-readable mark. ${NF.format(r.stats.realistic)} are hard to tell from reality.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool sees only the values written in the ledger. It cannot confirm that the wording is actually visible, that the watermark survives in the file, or that an exception is justified. The rules follow Article 31 of the Framework Act on the Development of Artificial Intelligence and the Establishment of a Foundation for Trust (in force 22 January 2026) and Article 23 of its Enforcement Decree. This page is not legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Unlabelled” means notice or label is missing; “weak” means the method does not reach a person.` : "—"),
    band: {
      ready: "A ledger fit to leave as it is — what remains is checking on screen",
      partial: "Assets to work on — start with the lowest score",
      poor: "Many assets need a label first — notice, label, wording",
    },
    headers: { row: "Row", asset: "Asset", kind: "Type", notice: "Notice", label: "Label", method: "Method", verdict: "Verdict" },
    verdict: { ok: "ok", unlabelled: "unlabelled", realistic: "realism risk", weak: "weak label", reviewless: "no review", notai: "not AI" },
    gen: { yes: "yes", no: "no", unknown: "unclear" },
    yes: { yes: "yes", no: "no", missing: "none", unknown: "unclear" },
    method: { human: "visible", both: "visible + machine", machine: "machine only", missing: "none", unknown: "unclear" },
    machine: { c2pa: "C2PA", watermark: "watermark", metadata: "metadata", missing: "none", unknown: "unclear" },
    synthetic: { yes: "yes", no: "no", art: "art", unknown: "unclear" },
    kinds: { image: "image", video: "video", audio: "audio", photo: "photo", voice: "voice", avatar: "avatar", text: "text", webtoon: "webtoon", "3d": "3D", unknown: "—" },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function badFlags(row) {
  const gen = genKind(row.genRaw);
  const notice = yesKind(row.noticeRaw);
  const label = yesKind(row.labelRaw);
  const method = methodKind(row.methodRaw);
  return {
    notice: gen === "yes" && notice !== "yes",
    label: gen === "yes" && label !== "yes",
    method: gen === "yes" && ["missing", "machine", "unknown"].includes(method),
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => {
    if (codeFilter === "all") return true;
    return Boolean(badFlags(row)[codeFilter]);
  });
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const flags = badFlags(row);
    const verdict = rowVerdict(row);
    const gen = genKind(row.genRaw);
    const notice = yesKind(row.noticeRaw);
    const label = yesKind(row.labelRaw);
    const method = methodKind(row.methodRaw);
    const kind = kindOf(row.kindRaw);
    const cells = [
      [`${row.i}. ${row.name || row.id || "—"}`, ""],
      [t.kinds[kind] || row.kindRaw || "—", ""],
      [gen === "yes" ? t.yes[notice] || notice : t.gen.no, flags.notice ? "bad" : ""],
      [gen === "yes" ? t.yes[label] || label : t.gen.no, flags.label ? "bad" : ""],
      [gen === "yes" ? t.method[method] || method : "—", flags.method ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "ok" || verdict === "notai" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "AI-generated content disclosure — Genmark" : "AI 생성물 표시 판정 — Genmark"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("genmark-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("genmark-ledger.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);

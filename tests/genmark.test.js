import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, yesKind, genKind, methodKind, machineKind,
  syntheticKind, exceptionKind, channelKind, kindOf, wordingKind, rowVerdict,
  gradeOf, toCsv, AXES, VERSION, RULE_DATE,
} from "../assets/genmark.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const run = (t) => analyze(t);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"축제 포스터, 2026",AST-01,이미지', ",")).toEqual(["축제 포스터, 2026", "AST-01", "이미지"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("결과물명\t결과물ID\n포스터\tAST-01");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("AST-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("산출물ID,파일명,매체,AI사용,고지,라벨,표시방식,문구,워터마크,딥페이크,예외,채널,검토\nAST-01,포스터,이미지,예,예,예,가시,생성형 AI로 제작,C2PA,아니오,해당없음,홈페이지,예");
    expect(t.rows[0].id).toBe("AST-01");
    expect(t.rows[0].name).toBe("포스터");
    expect(t.rows[0].kindRaw).toBe("이미지");
    expect(t.rows[0].genRaw).toBe("예");
    expect(t.rows[0].machineRaw).toBe("C2PA");
  });
});

describe("값 해석", () => {
  it("생성형 AI 사용 여부", () => {
    expect(genKind("예")).toBe("yes");
    expect(genKind("아니오")).toBe("no");
    expect(genKind("모름")).toBe("unknown");
    expect(genKind("")).toBe("no");
  });
  it("예·아니오를 읽는다", () => {
    expect(yesKind("있음")).toBe("yes");
    expect(yesKind("없음")).toBe("no");
    expect(yesKind("모름")).toBe("unknown");
  });
  it("표시 방식을 가른다", () => {
    expect(methodKind("가시")).toBe("human");
    expect(methodKind("가시 자막 + C2PA")).toBe("both");
    expect(methodKind("메타데이터")).toBe("machine");
    expect(methodKind("없음")).toBe("missing");
  });
  it("기계 판독 표시를 가른다", () => {
    expect(machineKind("C2PA")).toBe("c2pa");
    expect(machineKind("워터마크")).toBe("watermark");
    expect(machineKind("메타데이터")).toBe("metadata");
    expect(machineKind("없음")).toBe("missing");
  });
  it("실사 구분을 읽는다", () => {
    expect(syntheticKind("예")).toBe("yes");
    expect(syntheticKind("아니오")).toBe("no");
    expect(syntheticKind("예술")).toBe("art");
  });
  it("예외 사유를 읽는다", () => {
    expect(exceptionKind("내부용")).toBe("internal");
    expect(exceptionKind("명백")).toBe("obvious");
    expect(exceptionKind("해당없음")).toBe("none");
    expect(exceptionKind("")).toBe("missing");
  });
  it("배포 채널을 가른다", () => {
    expect(channelKind("유튜브")).toBe("external");
    expect(channelKind("홈페이지")).toBe("external");
    expect(channelKind("내부")).toBe("internal");
  });
  it("유형을 알아본다", () => {
    expect(kindOf("이미지")).toBe("이미지");
    expect(kindOf("숏영상")).toBe("영상");
    expect(kindOf("3D")).toBe("3d");
    expect(kindOf("텍스트")).toBe("text");
  });
  it("표시 문구의 명확성을 가른다", () => {
    expect(wordingKind("이 이미지는 생성형 AI로 제작되었습니다")).toBe("clear");
    expect(wordingKind("AI")).toBe("weak");
    expect(wordingKind("안내")).toBe("vague");
    expect(wordingKind("없음")).toBe("missing");
  });
});

describe("표본 판정", () => {
  it("손볼 대장은 62.8 C", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(62.8);
    expect(r.grade).toBe("C");
    expect(r.rows).toHaveLength(10);
    expect(r.findings).toHaveLength(16);
  });
  it("지적을 심각도로 가른다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.highCount).toBe(5);
    expect(r.stats.medCount).toBe(7);
    expect(r.stats.lowCount).toBe(4);
  });
  it("요약 수치", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.generated).toBe(10);
    expect(r.stats.noticed).toBe(7);
    expect(r.stats.labelled).toBe(7);
    expect(r.stats.machine).toBe(3);
    expect(r.stats.realistic).toBe(4);
  });
  it("가장 낮은 행은 3D 전시관 배경 70.0", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.worst.score).toBe(70);
    expect(r.stats.worst.title).toBe("3D 전시관 배경");
    expect(r.stats.avgRow).toBe(84.4);
  });
  it("축 점수 합이 총점", () => {
    const r = run(SAMPLE_BAD_KO);
    const sum = Object.values(r.axes).reduce((a, b) => a + b, 0);
    expect(Math.round(sum * 10) / 10).toBe(r.score);
  });
  it("갖춘 대장은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings).toHaveLength(0);
    expect(r.band).toBe("ready");
  });
  it("영문 표본도 같은 점수", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(62.8);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("축은 여덟이고 100점", () => {
    expect(AXES).toHaveLength(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
});

describe("핵심 판정", () => {
  const head = "결과물ID,결과물명,유형,생성형AI,사전고지,결과물표시,표시방식,표시문구,기계판독,실사구분,예외사유,배포채널,검수";
  const one = (line) => run(head + "\n" + line);
  it("표시 없는 영상은 label_missing", () => {
    const r = one("A-1,숏영상,영상,예,예,아니오,가시,생성형 AI로 제작,없음,예,해당없음,유튜브,예");
    expect(r.findings.some((f) => f.code === "label_missing")).toBe(true);
  });
  it("기계 판독만 하면 method_machine_only", () => {
    const r = one("A-1,포스터,이미지,예,예,예,메타데이터,없음,C2PA,아니오,해당없음,홈페이지,예");
    expect(r.findings.some((f) => f.code === "method_machine_only")).toBe(true);
    expect(r.findings.some((f) => f.code === "machine_no_text")).toBe(true);
  });
  it("내부용 예외를 외부에 내보내면 exception_invalid", () => {
    const r = one("A-1,포스터,이미지,예,예,예,가시,AI,없음,아니오,내부용,유튜브,예");
    expect(r.findings.some((f) => f.code === "exception_invalid")).toBe(true);
  });
  it("갖춘 한 행은 지적이 없다", () => {
    const r = one("A-1,포스터,이미지,예,예,예,가시 + C2PA,이 이미지는 생성형 AI로 제작되었습니다,C2PA,아니오,해당없음,홈페이지,예");
    expect(r.findings).toHaveLength(0);
    expect(r.score).toBe(100);
  });
});

describe("행 판정", () => {
  const base = {
    genRaw: "예", noticeRaw: "예", labelRaw: "예", methodRaw: "가시 + C2PA",
    textRaw: "생성형 AI로 제작", machineRaw: "C2PA", syntheticRaw: "아니오",
    exceptionRaw: "해당없음", channelRaw: "홈페이지", reviewRaw: "예",
  };
  it("갖춘 행은 ok", () => {
    expect(rowVerdict(base)).toBe("ok");
  });
  it("표시가 없으면 unlabelled", () => {
    expect(rowVerdict({ ...base, labelRaw: "아니오" })).toBe("unlabelled");
  });
  it("실사인데 기계 표시뿐이면 realistic", () => {
    expect(rowVerdict({ ...base, syntheticRaw: "예", methodRaw: "메타데이터" })).toBe("realistic");
  });
  it("검수가 없으면 reviewless", () => {
    expect(rowVerdict({ ...base, reviewRaw: "아니오" })).toBe("reviewless");
  });
  it("AI를 안 쓴 결과물은 notai", () => {
    expect(rowVerdict({ ...base, genRaw: "아니오" })).toBe("notai");
  });
});

describe("등급·내보내기", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
  it("CSV로 내보낸다", () => {
    const out = toCsv(run(SAMPLE_BAD_KO), "ko");
    const lines = out.trim().split("\n");
    expect(lines).toHaveLength(11);
    expect(lines[0].split(",")[0]).toBe("행");
    expect(lines[1]).toContain("축제 포스터");
  });
  it("영문 CSV 머리글", () => {
    expect(toCsv(run(SAMPLE_BAD_EN), "en").split("\n")[0]).toContain("Asset");
  });
  it("버전과 규칙일을 남긴다", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
  });
});

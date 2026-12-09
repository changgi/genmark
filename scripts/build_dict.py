#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Genmark 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Genmark — did this output say AI made it",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Did this output say AI made it",
        "og:description": "Prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and review in eight signals. The ledger is never sent.",
        "twitter:title": "Genmark — did this output say AI made it",
        "twitter:description": "Unlabelled AI output, machine-only labels and invalid exceptions on one screen. In the browser only.",
        "description": "Judge an AI-generated content disclosure ledger on prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and review, and see which assets need another look. The ledger never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ──
    "Genmark 홈": "Genmark home",
    "AI 생성물 표시 점검": "AI-generated content disclosure check",
    "주요 섹션": "Main sections",
    "대장": "Ledger",
    "판정": "Verdict",
    "결과물 목록": "Assets",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "표시 대장 넣기로 바로 가기": "Skip to the disclosure ledger input",
    # ── 히어로 ──
    "이 결과물은": "Did this output",
    "AI가 만들었다고 밝혔나": "say AI made it",
    "AI 생성물 표시·고지 대장을 그대로 넣으면 결과물마다 여덟 신호 — 사전 고지, 결과물 표시, 표시 문구, 인식 방식, 기계 판독, 실사·딥페이크, 대상·예외, 검수·기록 — 를 견주어 다시 볼 결과물을 가려냅니다. 표시 없는 결과물, 기계 판독만 하고 안내 문구가 없는 표시, 배포 채널과 맞지 않는 내부용 예외를 행 번호로 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the disclosure ledger of AI-generated content as it is: for each asset Genmark compares eight signals — prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and exception, and review — and shows which assets need another look. Unlabelled output, labels that exist only in metadata without a notice, and internal-use exceptions on public channels are written with row numbers, in an order to fix. The ledger is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "표본 결과물": "sample assets",
    "지적": "findings",
    "지적 16건": "16 findings",
    "전송": "sent",
    "표본 · 한빛기록원 2026년 대장": "Sample · Hanbit Archives, 2026 ledger",
    "표본 표시 대장 판정 요약": "Sample disclosure ledger verdict summary",
    "10행 · 13열": "10 rows · 13 columns",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "사전 고지": "Prior notice",
    "결과물 표시": "Output label",
    "표시 문구": "Wording",
    "기계 판독": "Machine-readable",
    "결과물": "Asset",
    "표시": "Label",
    "방식": "Method",
    "축제 포스터": "Festival poster",
    "숏영상": "Short video",
    "인물 아바타": "Portrait avatar",
    "가시": "visible",
    "메타": "meta",
    "없음": "none",
    "표시 있음": "labelled",
    # ── 01 대장 ──
    "01 — 대장": "01 — Ledger",
    "표시 대장을 그대로 넣으세요": "Paste the disclosure ledger as it is",
    "머리글 한 줄과 결과물마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 생성형AI·사전고지·결과물표시에는 예·아니오, 표시방식에는 가시·메타데이터·가시 + C2PA, 표시문구에는 실제로 붙인 문장, 기계판독에는 C2PA·워터마크·메타데이터·없음, 실사구분에는 예·아니오, 예외사유에는 해당없음·내부용·명백을 적으면 됩니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per asset is enough. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. For generative AI, prior notice and label write yes or no; for method, visible, metadata or visible + C2PA; for wording, the sentence actually attached; for machine-readable, C2PA, watermark, metadata or none; for realism, yes or no; for exception, none, internal use or obvious. The ledger is read inside the browser only.",
    "AI 생성물 표시·고지 대장": "AI-generated content disclosure ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 손볼 곳이 많은 대장": "Sample — a ledger with much to fix",
    "표본 — 요건을 갖춘 대장": "Sample — a ledger that meets the rules",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 결과물ID, 결과물명, 유형, 생성형AI, 사전고지, 결과물표시, 표시방식, 표시문구, 기계판독, 실사구분, 예외사유, 배포채널, 검수. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — asset ID, name, type, generative AI, prior notice, label, method, wording, machine-readable, realism, exception, channel, review. Slightly different column names are recognised, and missing columns are skipped.",
    # ── 02 판정 ──
    "02 — 판정": "02 — Verdict",
    "이 대장은 표시 의무를 지켰나": "Did this ledger keep the disclosure duty",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(실제 화면에서 문구가 보이는지, 워터마크가 살아 있는지, 예외가 정당한지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, it always states what this tool cannot see: whether the wording is actually visible on screen, whether the watermark survives in the file, and whether an exception is justified.",
    "AI 생성물 표시 점수": "AI content disclosure score",
    "여덟 신호": "Eight signals",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "발견한 것": "What was found",
    "심각도 필터": "Severity filter",
    "전체": "All",
    # ── 03 결과물 ──
    "03 — 결과물": "03 — Assets",
    "어느 결과물부터 다시 볼까": "Which asset to look at first",
    "막대 하나가 결과물 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 결과물부터 표시를 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one asset and its length is that row's score. Fixing the lowest-scoring assets first raises the whole ledger fastest. Rows below 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 and above",
    "75–90점": "75–90",
    "75점 미만": "below 75",
    "결과물 수": "Assets",
    "행 평균": "Row average",
    "가장 낮은 행": "Lowest row",
    "90점 미만": "below 90",
    "고지·표시·문구·기계 판독": "Notice · label · method · machine",
    "문제 유형 필터": "Issue type filter",
    "고지": "Notice",
    "유형": "Type",
    # ── 04 할 일 ──
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, paste the same ledger again and record how the score and the number of flagged rows moved.",
    "확인 목록": "Check list",
    # ── 05 보고서 ──
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put conditions on the numbers",
    "문장마다 그 숫자가 나온 조건(결과물 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 법률 판단이나 표시 적정성 감정을 대신하지 않고, 배포 전 점검 회의에 올릴 근거만 남깁니다.": "Each sentence carries the conditions behind its number: the number of assets, and the rule applied with its basis. This report does not replace a legal judgment or an opinion on whether a label is adequate; it leaves the evidence for a pre-release review meeting.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "고지와 표시는 다른 의무다": "Notice and label are separate duties",
    "인공지능기본법 제31조는 ① 생성형 AI를 이용한 제품·서비스임을 이용자에게 사전에 고지하는 것과 ② 결과물이 생성형 AI로 만들어졌다는 사실을 표시하는 것을 나누어 둡니다. 그래서 이 도구는 “사전고지”와 “결과물표시”를 따로 셉니다. 둘 중 하나만 되어 있으면 그 행은 낮게 떨어집니다.": "Article 31 of the AI Framework Act separates (1) telling users in advance that a product or service uses generative AI from (2) marking that an output was generated by generative AI. This tool therefore counts prior notice and output label separately. With only one of the two, the row drops.",
    "기계가 읽는 표시만으로는 부족하다": "A machine-readable mark alone is not enough",
    "시행령 제23조는 사람이 인식하는 방법 또는 기계가 판독하는 방법을 허용하되, 기계 판독을 택하면 결과물이 생성형 AI로 만들어졌다는 사실을 안내 문구·음성 등으로 1회 이상 제공하도록 합니다. 메타데이터·C2PA만 있고 화면에 아무 문구가 없으면 높음으로 셉니다. 실제와 구분하기 어려운 음향·이미지·영상은 제31조③에 따라 더 분명하게 표시해야 합니다.": "Article 23 of the Enforcement Decree allows a human-readable or a machine-readable method, but when the machine-readable route is chosen the fact that generative AI made the output must be provided at least once through wording or voice. Metadata or C2PA alone with no sentence on screen is counted as high. Sound, images and video hard to tell from reality need a clearer mark under Article 31(3).",
    "대장은 남지 않는다": "The ledger leaves nothing behind",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛기록원)의 가상 결과물이며, 실제 작품·인물·기관과 관계가 없습니다.": "A pasted ledger is read inside the browser only, and nothing is stored when the check ends. Reports and CSV files are created only when the user downloads them. Every sample is a fictional asset of a fictional institution (Hanbit Archives) and has no relation to any real work, person or institution.",
    "이 도구는 대장에 적힌 값만 봅니다. 화면에서 문구가 실제로 보이는지, 워터마크가 결과물에 살아 있는지, 예외 사유가 정당한지는 확인하지 못합니다. 기관의 표시 지침이나 계약 조건이 이 기준과 다르면 그것을 먼저 따르세요. 이 페이지는 법률 자문이 아닙니다.": "This tool sees only the values written in the ledger. It cannot confirm that wording is actually visible on screen, that the watermark survives in the asset, or that an exception is justified. Where an institution's disclosure rules or a contract set a different standard, follow them first. This page is not legal advice.",
    # ── 바닥글 ──
    "AI 생성물 표시·고지 대장에서 사전 고지, 결과물 표시, 표시 문구, 인식 방식, 기계 판독, 실사·딥페이크, 대상·예외, 검수·기록을 여덟 신호로 판정하고 다시 볼 결과물을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges an AI-generated content disclosure ledger on prior notice, output label, wording, recognisability, machine-readable mark, realistic media, scope and exception, and review in eight signals, and points to the assets to look at again. The ledger is neither stored nor sent anywhere.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "Guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Judging rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data processed (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· external CDN 0 · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
}


def main() -> int:
    path = ROOT / "data/i18n-ko-en.json"
    path.write_text(json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{path}: {len(DICT)} entries")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

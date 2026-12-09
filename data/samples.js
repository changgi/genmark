/* 표본 — 모두 가상 기관(한빛기록원)의 가상 결과물입니다. 실존 인물·기관·작품과 관계가 없습니다. */

const BAD_KO = `결과물ID,결과물명,유형,생성형AI,사전고지,결과물표시,표시방식,표시문구,기계판독,실사구분,예외사유,배포채널,검수
,2026 기록문화 축제 포스터,이미지,예,아니오,예,가시,AI,없음,아니오,해당없음,홈페이지,아니오
AST-02,기관 소개 숏영상,영상,예,예,아니오,가시 자막,"이 영상은 생성형 AI로 제작되었습니다",없음,예,해당없음,유튜브,예
AST-03,보존복원 홍보 이미지,이미지,예,예,예,메타데이터,없음,C2PA,아니오,해당없음,인스타그램,예
AST-04,추모 영상,영상,예,예,예,가시,AI,워터마크,예,내부용,유튜브,예
AST-04,교육 안내문,텍스트,예,모름,예,가시,"본 안내문은 생성형 AI로 작성되었습니다",없음,아니오,해당없음,홈페이지,아니오
AST-06,3D 전시관 배경,3D,예,아니오,아니오,없음,없음,없음,아니오,내부용,홈페이지,아니오
AST-07,인물 아바타,아바타,예,예,예,메타데이터,없음,메타데이터,예,명백,앱,예
AST-08,,카드뉴스,예,예,모름,없음,없음,없음,예,해당없음,인스타그램,예
AST-09,보도자료 배포,텍스트,예,예,예,가시,AI 자료,없음,아니오,없음,인쇄물,예
AST-10,웹툰 3화,웹툰,예,예,예,가시,"생성형 AI로 제작",없음,아니오,해당없음,블로그,예`;

const CLEAN_KO = `결과물ID,결과물명,유형,생성형AI,사전고지,결과물표시,표시방식,표시문구,기계판독,실사구분,예외사유,배포채널,검수
AST-01,2026 기록문화 축제 포스터,이미지,예,예,예,가시 + C2PA,"이 이미지는 생성형 AI로 제작되었습니다",C2PA,아니오,해당없음,홈페이지,예
AST-02,기관 소개 숏영상,영상,예,예,예,가시 자막 + C2PA,"이 영상은 생성형 AI로 제작되었습니다",C2PA,예,해당없음,유튜브,예
AST-03,보존복원 홍보 이미지,이미지,예,예,예,가시 + C2PA,"이 이미지는 생성형 AI로 제작되었습니다",C2PA,아니오,해당없음,인스타그램,예
AST-04,추모 영상,영상,예,예,예,가시 + C2PA,"이 영상은 생성형 AI로 제작되었습니다",C2PA,예,해당없음,유튜브,예
AST-05,교육 안내문,텍스트,예,예,예,가시,"본 안내문은 생성형 AI로 작성되었습니다",메타데이터,아니오,해당없음,홈페이지,예
AST-06,3D 전시관 배경,3D,예,예,예,가시 + C2PA,"이 배경은 생성형 AI로 제작되었습니다",C2PA,아니오,해당없음,홈페이지,예
AST-07,인물 아바타,아바타,예,예,예,가시 + C2PA,"이 아바타는 생성형 AI로 제작되었습니다",C2PA,예,해당없음,앱,예
AST-08,카드뉴스 세트,이미지,예,예,예,가시 + C2PA,"이 이미지는 생성형 AI로 제작되었습니다",C2PA,아니오,해당없음,인스타그램,예
AST-09,보도자료 배포,텍스트,예,예,예,가시,"이 보도자료는 생성형 AI로 작성되었습니다",메타데이터,아니오,해당없음,인쇄물,예
AST-10,웹툰 3화,웹툰,예,예,예,가시 + C2PA,"이 웹툰은 생성형 AI로 제작되었습니다",C2PA,아니오,해당없음,블로그,예`;

const BAD_EN = `AssetID,Asset,Type,Generative AI,Prior notice,Label,Method,Wording,Machine-readable,Realistic,Exception,Channel,Review
,2026 records culture festival poster,image,yes,no,yes,visible,AI,none,no,none,website,no
AST-02,Institutional short video,video,yes,yes,no,visible caption,"This video was created with generative AI",none,yes,none,youtube,yes
AST-03,Preservation outreach image,image,yes,yes,yes,metadata,none,C2PA,no,none,instagram,yes
AST-04,Memorial video,video,yes,yes,yes,visible,AI,watermark,yes,internal,youtube,yes
AST-04,Training notice,text,yes,unknown,yes,visible,"This notice was written with generative AI",none,no,none,website,no
AST-06,3D exhibition backdrop,3d,yes,no,no,none,none,none,no,internal,website,no
AST-07,Portrait avatar,avatar,yes,yes,yes,metadata,none,metadata,yes,obvious,app,yes
AST-08,,card news, yes, yes, unknown, none, none, none, yes, none, instagram, yes
AST-09,Press release,text,yes,yes,yes,visible,AI material,none,no,none,print,yes
AST-10,Webtoon episode 3,webtoon,yes,yes,yes,visible,"Created with generative AI",none,no,none,blog,yes`;

const CLEAN_EN = `AssetID,Asset,Type,Generative AI,Prior notice,Label,Method,Wording,Machine-readable,Realistic,Exception,Channel,Review
AST-01,2026 records culture festival poster,image,yes,yes,yes,visible + C2PA,"This image was created with generative AI",C2PA,no,none,website,yes
AST-02,Institutional short video,video,yes,yes,yes,visible caption + C2PA,"This video was created with generative AI",C2PA,yes,none,youtube,yes
AST-03,Preservation outreach image,image,yes,yes,yes,visible + C2PA,"This image was created with generative AI",C2PA,no,none,instagram,yes
AST-04,Memorial video,video,yes,yes,yes,visible + C2PA,"This video was created with generative AI",C2PA,yes,none,youtube,yes
AST-05,Training notice,text,yes,yes,yes,visible,"This notice was written with generative AI",metadata,no,none,website,yes
AST-06,3D exhibition backdrop,3d,yes,yes,yes,visible + C2PA,"This backdrop was created with generative AI",C2PA,no,none,website,yes
AST-07,Portrait avatar,avatar,yes,yes,yes,visible + C2PA,"This avatar was created with generative AI",C2PA,yes,none,app,yes
AST-08,Card news set,image,yes,yes,yes,visible + C2PA,"This image was created with generative AI",C2PA,no,none,instagram,yes
AST-09,Press release,text,yes,yes,yes,visible,"This release was written with generative AI",metadata,no,none,print,yes
AST-10,Webtoon episode 3,webtoon,yes,yes,yes,visible + C2PA,"This webtoon was created with generative AI",C2PA,no,none,blog,yes`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}

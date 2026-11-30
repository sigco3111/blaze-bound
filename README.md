# 블레이즈 바운드 (Blaze Bound)

픽셀 아트 횡스크롤 대전 액션. 1:1 결투부터 팀전(2:2~4:4), 3~8인 대난투까지 직접 고를 수 있습니다. 브라우저에서 바로 실행됩니다 (`docs/index.html`).

> 개발 중인 빌드입니다. 아래 "확인한 범위"를 읽고 플레이해 주세요.

## 구성
- 직업 10종: 기사, 검사, 창병, 격투가, 마법사, 암살자, 왕, 흑마법사, 투사, 전사 (고정 캐릭터 조작, 교대 없음)
- 모드: 아케이드(육성 보정 없이 캐릭터 기본 성능, 모든 기술 개방) / RPG(레벨업, 골드, 장비 3칸)
- 규칙: 전멸전(기본), 120초 재생 처치 경쟁
- 맵 8종, 맵마다 하단 통로와 상단 발판이 있는 다층 지형. 점프, 공중 2단 점프, S 내려가기
- AI 3단계, 지형을 이용해 발판을 오르내림. 모바일 터치 패드 포함

## 조작
A/D 이동 · W 점프(공중에서 한 번 더) · S 발판 내려가기 · 공격/스킬/가드 키는 게임 안 안내 참조

## 확인한 범위
- 확인함: 8개 맵의 AI 발판 등반(자동 측정, 일부 맵은 간헐적 실패), 콘솔 오류 없음, 화면 스크린샷 육안 확인
- 아직 안 함: 공격 판정 튜닝, 밸런스 시험, 실제 모바일 기기 터치, 장시간 플레이 안정성, 장비 화면 검증

## 라이선스와 출처
- 코드: 라이선스 파일은 아직 지정하지 않았습니다(소유자가 정합니다).
- 캐릭터 스프라이트: LuizMelo 팩(Hero Knight, Fantasy Warrior, Huntress, Martial Hero 1-2, Wizard Pack). Hero Knight와 Huntress는 팩 License.txt에서 CC0 확인, 나머지는 판매 페이지 표기 기준.
- 신규 4직업 스프라이트(왕/흑마법사/투사/전사): LuizMelo Medieval King Pack, Evil Wizard 3, Martial Hero 3, Medieval Warrior Pack. Evil Wizard 3과 Martial Hero 3은 팩 License.txt에서 CC0 확인, 왕/전사 팩은 zip에 라이선스 파일이 없어 판매 페이지의 CC0 표기 기준(미확인 한계).
- 발판 타일: Kenney Roguelike Caves & Dungeons (CC0) `docs/assets/tiles/`
- 효과음: Kenney Impact Sounds, RPG Audio (CC0) `docs/assets/sfx/`
- 배경 8종: AI로 생성한 이미지
- 글꼴: Galmuri11 (SIL OFL)
- 이펙트: pixelfx-ko 코어 (MIT) `docs/pfx/`

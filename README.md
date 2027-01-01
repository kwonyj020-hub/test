# My Schedule

React, TypeScript, Vite로 만든 한국어 개인 일정 관리 웹 앱입니다.

## 실행

Node.js 24 환경에서 저장소 루트에서 실행합니다.

```sh
npm ci
npm run dev
```

터미널에 표시되는 /test/ 주소를 엽니다. 날짜를 선택하고 일정 등록을 누릅니다. 오른쪽 목록에서 일정을 누르면 수정하거나 삭제할 수 있습니다. 검색은 전체 기간의 제목과 메모를 대상으로 하며 분류 필터를 함께 적용합니다. 모바일에서는 왼쪽 위 메뉴에서 필터와 백업 기능을 엽니다.

## 검증과 배포

```sh
node --test model.test.mjs
npm run build
npm run preview
```

GitHub 저장소 Settings → Pages → Build and deployment에서 Source를 GitHub Actions로 설정합니다. main에 푸시하거나 Actions에서 Deploy My Schedule을 수동 실행하면 테스트와 타입 검사 및 빌드를 거쳐 dist를 게시합니다. 배포 예정 주소는 https://kwonyj020-hub.github.io/test/ 입니다. 저장소 이름을 바꾸면 vite.config.ts의 base도 수정하세요.

## 데이터

브라우저의 LocalStorage에 my-schedule-v1 키로 일정 배열을 저장합니다. 각 일정에는 UUID, 제목, 현지 시작·종료 시각, 종일 여부, 분류, 메모가 들어갑니다. 종일 일정은 마지막 날 23:59까지로 기록합니다. 브라우저와 사이트 주소별로 저장 공간이 분리되며 기기 간 자동 동기화는 없습니다. 사이트 데이터를 지우기 전에 일정 백업으로 JSON을 내려받으세요. 일정 복원은 파일 검증과 사용자 확인 후 전체 목록을 교체합니다.

## 구조

- src/main.tsx — 앱 상태, 검색, 필터, 일정 목록 및 파일 처리
- src/Calendar.tsx — 월간 달력과 사이드바 달력
- src/Editor.tsx — 등록 및 수정 모달
- src/model.ts — 일정 검증, 날짜 계산과 저장
- src/style.css — 반응형 레이아웃
- model.test.mjs — 일정 데이터 단위 테스트
- .github/workflows/pages.yml — Pages 배포 자동화


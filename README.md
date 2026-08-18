# 프로그래밍기능사 실기 CBT (풀이 기록 지원)

143문항 · 13개 세트 + 유형별 드릴 + 오답노트. 제출할 때마다 브라우저(localStorage)에
응시 기록·문항별 오답 횟수가 저장되고, "오답노트 풀기"로 많이 틀린 순서대로 재응시할 수 있습니다.

## 로컬 실행
```bash
npm install
npm run dev        # http://localhost:5173
```

## Vercel 배포 (방법 A: CLI — 3분)
```bash
npm i -g vercel
vercel login       # 이메일/깃허브로 로그인
vercel --prod      # 프로젝트 루트에서 실행, 질문은 전부 Enter(기본값)
```
끝나면 https://pgsa-cbt-xxxx.vercel.app 형태의 주소가 발급됩니다.

## Vercel 배포 (방법 B: GitHub 연동 — 자동 재배포)
1. 이 폴더를 GitHub 저장소로 push
2. vercel.com → Add New → Project → 해당 저장소 Import
3. Framework Preset이 "Vite"로 자동 인식되면 그대로 Deploy

## 참고
- 기록은 기기·브라우저별로 저장됩니다(서버 없음). 폰과 PC 기록은 서로 분리됩니다.
- 기록 삭제: 홈 화면 우측 상단 "기록 초기화".
- 문항 추가는 src/App.jsx의 QUESTIONS 배열에 Q(...) 항목을 추가하면 됩니다.

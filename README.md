# Air Signature Gallery

손 제스처를 이용한 공중 서명 방명록 웹 애플리케이션입니다.

## 🎨 기능

- 웹캠을 통해 손 동작을 인식
- 검지 손가락으로 공중에 서명 가능
- 서명이 자동으로 저장됨 (localStorage)
- 방문 기록이 하단에 표시
- Reset 버튼으로 모든 서명 초기화 가능

## 🚀 GitHub Pages 배포 방법

### 1. GitHub 레포지토리 생성
1. GitHub에 로그인
2. 오른쪽 상단의 `+` 버튼 → `New repository` 클릭
3. Repository name 입력 (예: `air-signature-gallery`)
4. `Public` 선택
5. `Create repository` 클릭

### 2. 파일 업로드
1. 생성된 레포지토리 페이지에서 `uploading an existing file` 클릭
2. 다음 파일들을 드래그 앤 드롭:
   - `index.html`
   - `sketch.js`
3. `Commit changes` 클릭

### 3. GitHub Pages 활성화
1. 레포지토리 상단의 `Settings` 탭 클릭
2. 왼쪽 메뉴에서 `Pages` 클릭
3. **Source** 섹션에서:
   - Branch: `main` (또는 `master`) 선택
   - Folder: `/ (root)` 선택
4. `Save` 클릭

### 4. 웹사이트 접속
약 1-2분 후, 다음 주소로 접속 가능합니다:
```
https://[your-username].github.io/[repository-name]/
```

예시:
```
https://Adelinalbit.github.io/air-signature-gallery/
```

## 💻 로컬에서 테스트

1. 파일들을 한 폴더에 저장
2. `index.html`을 브라우저로 열기
3. 카메라 권한 허용
4. 손가락으로 서명하기

## 🔧 기술 스택

- p5.js (v1.6.0)
- ml5.js (v0.6.0) - Handpose 모델
- Vanilla JavaScript
- HTML5/CSS3

## 📝 참고사항

- 웹캠 접근 권한이 필요합니다
- HTTPS 환경에서만 카메라 사용 가능 (GitHub Pages는 자동으로 HTTPS 제공)
- 최신 버전의 Chrome, Firefox, Edge 브라우저 권장

## 📄 라이선스

MIT License

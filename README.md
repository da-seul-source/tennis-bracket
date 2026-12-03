# tennis-bracket

테니스 대진 앱의 Firestore 데이터 구조, 보안 규칙, 규칙 테스트.
로그인은 Firebase Auth 구글 로그인, 저장소는 Firestore 를 쓴다.

## 개인 캘린더(tennis_calendar)와의 관계

대진은 **대진 전용 Firebase 프로젝트**를 따로 쓴다. 캘린더(`tennis-calendar-38db5`)와 데이터베이스·규칙·사용자 목록이 모두 분리돼 있다.

| | 개인 캘린더 | 대진 (이 저장소) |
|---|---|---|
| 쓰는 사람 | 나 혼자 | 여러 사람 (초대 링크로 참여) |
| 로그인 | 없음 | 구글 로그인. 공개 보기 링크만 로그인 없이 (익명) |
| 권한 | 링크 아는 사람 누구나 | 대진마다 주최자 · 운영자 · 참가자 · 관전자 |
| Firebase 프로젝트 | `tennis-calendar-38db5` | `tennis-bracket-35c47` |

- 규칙을 게시해도 캘린더에 영향이 없다.
- 같은 구글 계정이어도 두 프로젝트의 uid 는 다르다. 캘린더 연동은 데이터 공유가 아니라 **링크**로 한다 (예: 대진 화면의 "캘린더에 추가"가 날짜·시간·장소를 담은 캘린더 등록 링크를 연다).

## 앱

[`app/index.html`](app/index.html) 한 장이 대진 앱이다. 주소: **https://da-seul-source.github.io/tennis-bracket/** (GitHub Pages, `main` 에 올리면 자동 배포)

- 대진은 모두 Firebase 에 저장된다. 만들려면 구글 로그인이 필요하다. (예전에 기기에만 저장한 대진은 로그인하면 자동으로 계정으로 옮겨진다)
- 대진 화면의 **초대하기** 버튼: 참가자/관전자 초대 링크를 카톡 등으로 바로 공유. 멤버라면 누구나(관전자 포함) 초대할 수 있다. 링크 재발급·중지·공개 보기는 운영진만 **멤버** 화면에서.
- 초대 링크: `…/tennis-bracket/?join=<코드>`. 열면 구글 로그인 → 대진 이름·날짜·역할 확인 → 참여하기.
- 공개 보기 링크: `…/tennis-bracket/?view=<대진id>.<코드>`. 로그인 화면 없이 일정·결과를 본다.
- 카카오톡 안에서 초대 링크를 열면 구글이 로그인을 막기 때문에, 앱이 자동으로 바깥 브라우저로 다시 연다.
- 점수는 실시간으로 모든 멤버 화면에 반영된다. 같은 경기를 동시에 고치면 나중 사람에게 "다른 사람이 먼저 수정했어요"가 뜬다.
- 개발용: 주소 뒤에 `?emu=1` 을 붙이면 로컬 에뮬레이터(`npx firebase emulators:start --only firestore,auth`)에 붙는다.

## 파일

| 파일 | 내용 |
|---|---|
| [`app/index.html`](app/index.html) | 대진 앱 (화면 + Firebase 연결) |
| [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) | 컬렉션·문서·필드 설명, 권한 요약표 |
| [`firestore.rules`](firestore.rules) | 보안 규칙 (대진 권한 정책 확정본) |
| [`firestore.indexes.json`](firestore.indexes.json) | "내 대진" 목록용 `members.uid` collectionGroup 인덱스 |
| [`src/db.js`](src/db.js) | 대진 만들기, 초대 참여, 점수 저장(동시 수정 방지) 등 도우미 함수 |
| [`tests/rules.test.js`](tests/rules.test.js) | 에뮬레이터 규칙 테스트 57개 |

## 구조 한눈에

```
users/{uid}                       사용자 (본인만)
invites/{code}                    /join/<코드> 화면용 조회 문서
brackets/{bracketId}              대진: 이름·날짜·방식 설정·상태·주최자
  members/{uid}                   멤버십: 역할, 연결된 선수
  private/links                   참가자·관전자·공개 보기 링크 코드 (비밀)
  guests/{anonUid}                공개 보기 통행증
  players/{playerId}              선수 이름·성별·NTRP/레벨·구력
  matches/{matchId}               경기: 라운드·코트·양 편·점수·마지막 수정자·시각
    history/{version}             점수 수정 기록
```

### 핵심 결정
- **권한 단위는 대진.** 대진마다 멤버 목록이 따로 있고, `members/{uid}.role` 이 그 사람의 역할이다.
- **초대 링크.** 대진을 만들 때 22자 무작위 코드를 참가자용·관전자용·공개 보기용으로 하나씩 만든다. 규칙이 참여할 때 코드·활성·만료일을 대조한다. 재발급하면 이전 코드는 바로 못 쓴다.
- **운영자 초대 링크는 운영진만 본다.** 코드는 `private/staffLinks` 에 따로 두고 주최자·운영자만 읽는다. 이미 들어온 멤버를 운영자로 지정할 수도 있다.
- **공개 보기는 익명 로그인 + 통행증.** Firestore 규칙은 URL 의 비밀값을 직접 볼 수 없어서, 게스트가 익명 로그인 후 공개 코드를 적은 통행증 문서를 쓰고 규칙이 그 코드를 대조한다. 끄거나 재발급하면 즉시 막힌다. 사용자 입장에선 로그인 화면이 없다.
- **점수 동시 수정.** `version` 을 1 올리고 같은 배치에서 `history/{version}` 을 남겨야 저장된다. 같은 버전을 보고 저장한 두 번째 사람은 거절된다.
- **삭제는 휴지통.** 주최자가 지우면 `deletedAt` 이 찍히고 다른 멤버 목록에서 바로 사라진다.

## 처음 설정

1. 대진용 프로젝트 `tennis-bracket-35c47` 은 만들어져 있고 [`.firebaserc`](.firebaserc) 에 들어 있다. (Spark 무료 요금제로 충분)
2. (다른 프로젝트로 옮길 때만) `.firebaserc` 의 프로젝트 ID 를 바꾼다.
3. **Firestore Database** 를 만든다 (위치: `asia-northeast3` 서울 권장).
4. **Authentication → 로그인 방법**에서 **Google** 과 **익명**을 켠다. (익명은 공개 보기 링크용)
5. **Authentication → 설정 → 승인된 도메인**에 `da-seul-source.github.io` 를 추가한다.
6. 웹 앱 설정(`firebaseConfig`)은 `app/index.html` 에 들어 있다. 웹 apiKey 는 공개돼도 되는 값이다. 그래도 [Google Cloud 콘솔 → API 및 서비스 → 사용자 인증 정보](https://console.cloud.google.com/apis/credentials?project=tennis-bracket-35c47)에서 이 키의 **HTTP 리퍼러**를 `da-seul-source.github.io/*`, `tennis-bracket-35c47.firebaseapp.com/*` 로 제한해 두면 좋다. 서비스 계정 키(json)는 절대 커밋하지 않는다.
7. 저장소 **Settings → Pages → Source** 를 **GitHub Actions** 로 바꾼다. (앱 자동 배포)
8. 규칙 게시 — 셋 중 편한 방법:
   - **폰에서**: [규칙 복사 페이지](https://da-seul-source.github.io/tennis-bracket/rules.html)에서 "규칙 전체 복사" → Firebase 규칙 탭에 붙여 넣고 게시.
   - **자동 (한 번만 설정)**: Firebase 콘솔 → 프로젝트 설정 → 서비스 계정 → **새 비공개 키 생성**으로 받은 JSON 파일 내용을, 저장소 Settings → Secrets and variables → Actions → **New repository secret** 에 이름 `FIREBASE_SERVICE_ACCOUNT` 로 붙여 넣는다. 이후 `main` 에 규칙이 바뀌면 테스트 통과 뒤 자동 게시된다 (`.github/workflows/deploy-rules.yml`). 키 파일은 저장 후 지운다.
   - **직접 명령어로**:
   ```bash
   npm install
   npx firebase login
   npm run deploy:rules        # firestore.rules + firestore.indexes.json
   ```
   콘솔의 규칙 탭에 `firestore.rules` 내용을 붙여 넣어도 된다. 이 경우 인덱스는 콘솔 → 색인 → 단일 필드에서 `members` 컬렉션 그룹의 `uid` 오름차순을 추가한다.

## 테스트

Node 20 이상과 Java 11 이상이 필요하다. 실제 프로젝트가 아니라 에뮬레이터(`demo-tennis-bracket`)에서 돈다.

```bash
npm install
npm test
```

GitHub Actions 에서도 push·PR 마다 같은 테스트가 돈다 (`.github/workflows/rules-test.yml`).

## 앱(프로토타입)에서 옮길 때

프로토타입 `index-cloud-draft.html` 은 claude.ai 공유 저장소용 경로(`dj/…`, `inv/…`)를 쓴다. Firebase 로 옮길 때 대응은 이렇다.

| 프로토타입 | Firestore |
|---|---|
| `dj/{did}` 의 `rj`(대진 JSON 통째) | `brackets/{id}` + `players/*` + `matches/*` 로 나눠 저장 |
| `dj/{did}/m/{uid}` | `brackets/{id}/members/{uid}` |
| `dj/{did}/g/{n}` (sa, sb, by, at) | `matches/{id}` 의 `scoreA, scoreB, updatedBy, updatedAt, version` |
| `inv/{code}` (8자 코드) | `invites/{code}` + `private/links` (22자 코드) |
| `data/users/{uid}/{did}` | 필요 없음. `collectionGroup('members')` 로 조회 |
| 선수 `g` | `gender` |
| 점수 `''` (빈 문자열) | `null` |

`src/db.js` 의 함수를 그대로 가져다 쓰면 규칙과 맞는 모양으로 저장된다.

## 아직 남은 것

- **30일 뒤 완전 삭제**: 휴지통 정리는 규칙만으로 자동으로 안 된다. 주최자가 앱에서 "완전 삭제"를 누르거나, 나중에 Cloud Functions 예약 작업(Blaze 요금제)을 붙인다.
- **주최자 계정이 사라졌을 때 참가자 승계**: 운영자 승계는 규칙에 있다. 운영자가 없을 때 참가자가 이어받는 것과 "보기 전용으로 잠금"은 Cloud Functions 가 필요하다.
- **초대 조회 문서의 대진 이름**: 대진 이름을 바꾸면 `invites/{code}` 의 `title` 도 같이 고쳐야 한다 (운영진이 고칠 수 있게 규칙은 열어 둠).
- **캘린더 연동**: 대진 화면에서 "캘린더에 추가" 링크를 만드는 부분은 앱 작업에서 한다.

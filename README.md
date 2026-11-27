# tennis-bracket

테니스 대진 앱의 Firestore 데이터 구조, 보안 규칙, 규칙 테스트.
로그인은 Firebase Auth 구글 로그인, 저장소는 Firestore 를 쓴다.

## 개인 캘린더(tennis_calendar)와의 관계

| | 개인 캘린더 | 대진 (이 저장소) |
|---|---|---|
| 쓰는 사람 | 나 혼자 | 여러 사람 (초대 링크로 참여) |
| 로그인 | 없음 | 구글 로그인. 공개 보기 링크만 로그인 없이 (익명) |
| 권한 | 링크 아는 사람 누구나 | 대진마다 주최자 · 공동 운영자 · 참가자 · 관전자 |
| Firestore | `events` | `users`, `invites`, `brackets/…` |
| Firebase 프로젝트 | `tennis-calendar-38db5` | **같은 프로젝트** |

같은 Firebase 프로젝트를 쓰기 때문에 같은 구글 계정이면 uid 가 같다. 나중에 "대진 경기를 내 캘린더에 넣기" 같은 연동을 할 수 있다.

> ⚠️ **규칙은 프로젝트당 하나뿐이다.** 이 저장소의 `firestore.rules` 를 게시하면 캘린더의 규칙도 이 파일로 바뀐다.
> 그래서 이 파일 안에 캘린더 `events` 규칙을 그대로 옮겨 두었다. 앞으로 규칙은 **이 저장소에서만** 고치고 게시한다.
> (tennis_calendar 저장소의 `firestore.rules` 를 따로 게시하면 대진 규칙이 지워진다.)

## 파일

| 파일 | 내용 |
|---|---|
| [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) | 컬렉션·문서·필드 설명, 권한 요약표 |
| [`firestore.rules`](firestore.rules) | 보안 규칙 (대진 권한 정책 확정본 + 캘린더 events) |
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
events/{eventId}                  캘린더 일정 (기존 그대로)
```

### 핵심 결정
- **권한 단위는 대진.** 대진마다 멤버 목록이 따로 있고, `members/{uid}.role` 이 그 사람의 역할이다.
- **초대 링크.** 대진을 만들 때 22자 무작위 코드를 참가자용·관전자용·공개 보기용으로 하나씩 만든다. 규칙이 참여할 때 코드·활성·만료일을 대조한다. 재발급하면 이전 코드는 바로 못 쓴다.
- **공동 운영자는 링크로 못 만든다.** 이미 들어온 멤버를 운영진이 지정한다.
- **공개 보기는 익명 로그인 + 통행증.** Firestore 규칙은 URL 의 비밀값을 직접 볼 수 없어서, 게스트가 익명 로그인 후 공개 코드를 적은 통행증 문서를 쓰고 규칙이 그 코드를 대조한다. 끄거나 재발급하면 즉시 막힌다. 사용자 입장에선 로그인 화면이 없다.
- **점수 동시 수정.** `version` 을 1 올리고 같은 배치에서 `history/{version}` 을 남겨야 저장된다. 같은 버전을 보고 저장한 두 번째 사람은 거절된다.
- **삭제는 휴지통.** 주최자가 지우면 `deletedAt` 이 찍히고 다른 멤버 목록에서 바로 사라진다.

## 처음 설정 (Firebase 콘솔, `tennis-calendar-38db5`)

1. **Authentication → 로그인 방법**에서 **Google** 과 **익명**을 켠다. (익명은 공개 보기 링크용)
2. **Authentication → 설정 → 승인된 도메인**에 대진 앱을 올릴 도메인을 추가한다.
3. 규칙과 인덱스 게시:
   ```bash
   npm install
   npx firebase login
   npm run deploy:rules        # firestore.rules + firestore.indexes.json
   ```
   콘솔의 규칙 탭에 `firestore.rules` 내용을 붙여 넣어도 된다. 이 경우 인덱스는 콘솔 → 색인 → 단일 필드에서 `members` 컬렉션 그룹의 `uid` 오름차순을 추가한다.
4. 앱 웹 설정(`firebaseConfig`)은 캘린더 `index.html` 에 있는 값과 같다. 웹 앱의 apiKey 는 공개돼도 되는 값이지만, 서비스 계정 키(json)는 절대 커밋하지 않는다.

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
- **주최자 계정이 사라졌을 때 참가자 승계**: 공동 운영자 승계는 규칙에 있다. 공동 운영자가 없을 때 참가자가 이어받는 것과 "보기 전용으로 잠금"은 Cloud Functions 가 필요하다.
- **초대 조회 문서의 대진 이름**: 대진 이름을 바꾸면 `invites/{code}` 의 `title` 도 같이 고쳐야 한다 (운영진이 고칠 수 있게 규칙은 열어 둠).
- **캘린더 `events` 규칙**: 지금은 링크만 알면 누구나 지울 수 있다. 캘린더에도 구글 로그인을 붙이면 `users/{uid}/events` 로 옮기고 본인만 쓰게 바꾸는 걸 권한다.

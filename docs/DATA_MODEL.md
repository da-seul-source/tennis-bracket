# Firestore 데이터 구조

권한 정책은 "대진 권한(CRUD) 정책" 확정본을 따른다. 규칙은 [`firestore.rules`](../firestore.rules), 읽기/쓰기 도우미는 [`src/db.js`](../src/db.js).

```
users/{uid}                              사용자 (본인만)
invites/{code}                           초대 코드 조회 (코드를 아는 사람만 단건 조회)
brackets/{bracketId}                     대진
  members/{uid}                          멤버십 = 역할
  private/links                          초대·공개 링크 코드 (멤버 누구나 읽음)
  private/staffLinks                     운영자 초대 링크 코드 (운영진만 읽음)
  guests/{anonUid}                       공개 보기 통행증 (익명 게스트)
  players/{playerId}                     선수 (대진 안의 이름, 계정과 별개)
  matches/{matchId}                      경기 일정 한 줄 + 점수
    history/{version}                    점수 수정 기록 (남기기만, 못 고침)
```

역할 값: `host` 주최자 · `co` 운영자 · `player` 참가자 · `viewer` 관전자. 운영진 = `host` + `co`.

## users/{uid}
구글 로그인 계정. 대진 전용 Firebase 프로젝트라 캘린더 앱과 uid 는 다르다.

| 필드 | 타입 | 설명 |
|---|---|---|
| displayName | string | 닉네임 (60자 이하) |
| email | string | 표시·연락용. 사람 구분은 uid 로 한다 |
| photoURL | string? | |
| createdAt, updatedAt | timestamp | |

이메일이 있어서 다른 사람은 못 읽는다. 멤버 목록에 보일 이름은 멤버십 문서의 `displayName` 에 복사해 둔다.

## brackets/{bracketId}
한 번의 모임. 문서 id 는 자동 생성 id.

| 필드 | 타입 | 설명 |
|---|---|---|
| title | string | 대진 이름 (60자 이하) |
| date | string | `YYYY-MM-DD` |
| start, end | string | `HH:MM` |
| location | string | 장소 |
| status | `ready` \| `live` \| `done` | 준비 / 진행 / 종료. `done` 이면 점수는 운영진만 |
| ownerUid | string | 주최자 uid. 주최자 넘기기·자동 승계로만 바뀐다 |
| settings | map | 방식 설정. 프로토타입의 `cfg` 그대로: `sport, partner, score, format, mode, scale, courts, courtNames, games, counts, warm, clean, nTeams, teamMode, rank, plan, per` |
| layout | string | 앱 화면용 대진 사본(JSON 문자열, 점수 제외). 라운드·쉬는 사람·공평성 지표 등 배열 안의 배열이 있어 문자열로 둔다 |
| gen | int | 대진 세대. 다시 섞을 때마다 1 올라가고 경기 문서 id 앞에 붙는다 |
| createdAt, updatedAt | timestamp | |
| updatedBy | string | 마지막으로 바꾼 uid |
| deletedAt | timestamp \| null | 휴지통에 넣은 시각. 값이 있으면 주최자만 볼 수 있다 |

## brackets/{b}/members/{uid}
문서 id 가 곧 사용자 uid. 한 사람이 대진마다 다른 역할을 가질 수 있다.

| 필드 | 타입 | 설명 |
|---|---|---|
| uid | string | 문서 id 와 같음. "내 대진" collectionGroup 조회용 |
| role | string | `host` / `co` / `player` / `viewer` |
| displayName, photoURL | string | 멤버 목록 표시용 (본인이 갱신) |
| joinedAt | timestamp | 참여일. 자동 승계 순서에 쓴다 |
| coAt | timestamp \| null | 운영자로 지정된 시각. 자동 승계 순서에 쓴다 |
| playerId | string \| null | "이게 나예요"로 연결한 선수 |
| viaCode | string \| null | 들어올 때 쓴 초대 코드 (규칙이 대조) |

내 대진 목록: `collectionGroup('members').where('uid', '==', 내 uid)` → 각 대진 문서를 `get`.

## brackets/{b}/private/staffLinks

`{ co: { code, active, expiresAt } }`. 운영자 초대 코드. 주최자·운영자만 읽고 만들고 재발급한다. 이 코드로 들어오면 `role: co`, `coAt` 은 들어온 시각.

## brackets/{b}/private/links
링크 코드. 멤버는 관전자까지 누구나 읽어서 링크를 공유할 수 있다. 게스트와 외부인은 못 읽는다.

```js
{
  player: { code: '22자 무작위', active: true, expiresAt: null },
  viewer: { code: '22자 무작위', active: true, expiresAt: null },
  public: { code: '22자 무작위', enabled: false }   // 공개 보기, 기본 꺼짐
}
```

- 재발급: 코드를 새 값으로 바꾼다. 이전 코드는 즉시 무효. 이미 들어온 멤버는 그대로.
- 초대 중지: `active: false`. 만료일: `expiresAt`.
- 대진을 만들 때 세 코드를 한 번에 만든다. 참가자는 코드를 읽기만 한다.

## invites/{code}
`/join/<코드>` 를 열었을 때 대진 이름·날짜·"참가자로 초대됐어요"를 보여 주려고 둔 조회 문서. 아직 멤버가 아니어서 대진 문서를 못 읽기 때문이다.

| 필드 | 설명 |
|---|---|
| bracketId | 대진 id |
| role | `player` / `viewer` |
| title, date | 대진 이름·날짜 사본 |

참여 허가는 이 문서가 아니라 `private/links` 의 코드·활성·만료일과 멤버십 문서의 `viaCode` 를 규칙이 대조해서 한다.

## brackets/{b}/guests/{anonUid}
공개 보기 링크 `/view/<대진id>/<공개코드>` 로 들어온 사람. 앱이 몰래 **익명 로그인**을 한 뒤 `{ code, createdAt }` 를 쓴다. 규칙은 이 코드가 지금 공개 코드와 같고 공개 보기가 켜져 있을 때만 대진·선수·경기를 읽게 한다. 끄거나 재발급하면 그 순간부터 막힌다. 게스트는 멤버 목록, 링크 코드, 수정 기록은 못 본다.

## brackets/{b}/players/{playerId}
대진에 출전하는 이름. 계정 연결은 선택.

| 필드 | 타입 | 설명 |
|---|---|---|
| name | string | 30자 이하 |
| gender | `F` \| `M` | |
| ntrp | number | NTRP (선택) |
| lv | number | 직접 정한 레벨 (선택) |
| tier | number | 구력 단계 1 테린이 ~ 3 구력자 |
| on | bool | 이번 대진 출전 여부 |
| team, pair | number | 팀전 팀 번호, 고정 페어 번호 |
| ci | number? | 캐릭터 색 |
| linkedUid | string \| null | 연결된 계정. 한 선수에 계정 하나, 한 대진에서 계정당 선수 하나 |

## brackets/{b}/matches/{gen}_{n}
경기 일정 한 줄과 그 결과. 문서 id 는 `대진 세대_게임 번호` (예: `1_3`). 다시 섞으면 새 세대 문서를 만들고 이전 세대는 지운다. 그래서 이전 대진의 점수 기록과 섞이지 않는다.

| 필드 | 타입 | 설명 |
|---|---|---|
| gen | int | 대진 세대 |
| round | int | 라운드 (1부터) |
| n | int | 전체 게임 번호 |
| court | int | 코트 순번 |
| courtName | string | 코트 이름 (`1`, `센터` …) |
| t0, t1 | int | 시작·끝 (자정부터 분) |
| type | string | `WD` `XD` `MD` `ANY` `PAIR` `SW` `SM` `S` |
| mode | string | `balance` / `level` / `random` |
| tm | string | 팀전 표시 (`vs` / `mix` / '') |
| sideA, sideB | list<playerId> | 양 편 (단식 1명, 복식 2명) |
| scoreA, scoreB | int \| null | 0~99. 둘 다 null 이면 아직 안 함 |
| version | int | 점수가 바뀔 때마다 1씩 올라감 |
| updatedBy | string \| null | 마지막 점수 수정자 uid |
| updatedAt | timestamp \| null | 마지막 점수 수정 시각 (서버 시각) |

### 동시 수정
점수를 저장할 때는 내가 본 `version` 에서 정확히 1 올리고, 같은 배치에서 `history/{새 version}` 을 남겨야 한다. 두 사람이 같은 버전을 보고 저장하면 먼저 저장한 쪽이 이기고 나중 쪽은 거절된다. 앱은 거절되면 "다른 사람이 먼저 수정했어요"와 최신 값을 보여 준다 (`saveScore` 가 `ConflictError` 를 던진다).

### brackets/{b}/matches/{m}/history/{version}
`{ scoreA, scoreB, prevA, prevB, by, at }`. 누가 언제 무엇을 바꿨는지. 남기기만 하고 고칠 수 없다. 멤버만 읽는다.

## 순위
점수에서 계산하므로 저장하지 않는다.

## 권한 요약 (규칙이 실제로 막는 것)

| 동작 | 주최자 | 운영자 | 참가자 | 관전자 | 게스트 |
|---|---|---|---|---|---|
| 대진·선수·경기 보기 | ✓ | ✓ | ✓ | ✓ | 공개 보기 켜졌을 때 |
| 멤버 목록 보기 | ✓ | ✓ | ✓ | ✓ | - |
| 대진 설정·다시 섞기·종료 | ✓ | ✓ | - | - | - |
| 대진 휴지통·완전 삭제·주최자 넘기기 | ✓ | - | - | - | - |
| 운영자 지정·해제, 참가자↔관전자 | ✓ | ✓ (주최자 제외) | - | - | - |
| 내보내기 | ✓ | ✓ (주최자 제외) | 본인 탈퇴 | 본인 탈퇴 | - |
| 링크 코드 보기(공유) | ✓ | ✓ | ✓ | ✓ | - |
| 링크 재발급·중지·만료일·공개 보기 켜기 | ✓ | ✓ | - | - | - |
| 선수 명단 추가·수정·삭제 | ✓ | ✓ | - | - | - |
| 선수 ↔ 계정 연결 | ✓ | ✓ | 본인만 | - | - |
| 점수 입력·수정 (진행 중) | ✓ | ✓ | ✓ 모든 경기 | - | - |
| 점수 입력·수정 (종료 후) | ✓ | ✓ | - | - | - |
| 점수 지우기 | ✓ | ✓ | 진행 중, 마지막 입력자가 본인일 때 | - | - |

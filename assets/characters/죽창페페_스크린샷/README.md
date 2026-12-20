# 기본 죽창 페페 · 공통 동작과 표정

기본 죽창 페페와 삼성 개미 페페의 동작·시장 상태 합집합입니다. **동작 26개 × 상태 12종 = 312개 조합**을 지원합니다.

- [index.html](index.html)에서 동작별 표정 12종을 비교합니다.
- 두 캐릭터의 [animations.json](animations.json)은 동일합니다. 288×256 px 셀과 피벗 (116, 224)을 쓰고, 12열 × 12행의 투명 PNG에서 `frames`만큼 재생합니다.
- 같은 의미의 “점프준비”와 “점프 준비”를 `crouch`로, “쓰러짐”과 “넘어짐”을 `knockdown`으로 통일했습니다. 게임오버는 별도 동작입니다.
- 삼성 개미 페페의 2단 점프 8프레임 순서와 회전 타이밍을 기준으로 사용합니다. 죽창 버전은 같은 순서로 재구성했습니다.
- 원래 없는 동작과 상태는 각 캐릭터의 스프라이트 자세에서 재구성했습니다. 두 버전의 재생 정보가 같도록 일부 짧은 시퀀스에서 프레임을 반복합니다.
- [공통 시안 미리보기](comparison.gif)

## 동작

| 키 | 동작 | 프레임 수 | 프레임당 시간 |
|---|---|---:|---:|
| [idle](sheets/idle.png) | 대기 | 8 | 125 ms |
| [run](sheets/run.png) | 달리기 | 12 | 80 ms |
| [sprint](sheets/sprint.png) | 질주 | 12 | 60 ms |
| [crouch](sheets/crouch.png) | 점프 준비 | 8 | 65 ms |
| [rise](sheets/rise.png) | 상승 | 8 | 65 ms |
| [hover](sheets/hover.png) | 체공 | 8 | 85 ms |
| [fall](sheets/fall.png) | 낙하 | 8 | 65 ms |
| [land](sheets/land.png) | 착지 | 8 | 65 ms |
| [slide](sheets/slide.png) | 슬라이딩 | 8 | 65 ms |
| [hit](sheets/hit.png) | 피격 | 8 | 70 ms |
| [knockdown](sheets/knockdown.png) | 넘어짐 | 12 | 85 ms |
| [get_up](sheets/get_up.png) | 일어나기 | 8 | 75 ms |
| [cheer](sheets/cheer.png) | 환호 | 8 | 95 ms |
| [despair](sheets/despair.png) | 좌절 | 8 | 115 ms |
| [game_over](sheets/game_over.png) | 게임오버 | 8 | 120 ms |
| [double_jump](sheets/double_jump.png) | 2단 점프 공중제비 | 8 | 65 ms |
| [jump](sheets/jump.png) | 1단 점프 | 8 | 65 ms |
| [flip](sheets/flip.png) | 공중 회전 | 12 | 65 ms |
| [duck](sheets/duck.png) | 숙이기 | 8 | 70 ms |
| [thrust](sheets/thrust.png) | 죽창 찌르기 | 8 | 55 ms |
| [guard](sheets/guard.png) | 방어 | 8 | 75 ms |
| [brake](sheets/brake.png) | 급제동 | 8 | 75 ms |
| [ride](sheets/ride.png) | 탑승 | 8 | 110 ms |
| [turnaround](sheets/turnaround.png) | 뒤돌기 | 8 | 65 ms |
| [reverse_run](sheets/reverse_run.png) | 반대 방향 달리기 | 12 | 80 ms |
| [air_dash](sheets/air_dash.png) | 공중 돌진 | 8 | 55 ms |

## 상태 행 순서

0 평소, 1 상승, 2 하락, 3 급상승, 4 급락, 5 횡보, 6 반등, 7 변동성, 8 버닝, 9 무적, 10 공포, 11 탈진

## 탑승 전용 자세

| 자세 | 시트 | 설명 |
|---|---|---|
| 걸터앉기 | [PNG](riders/ride_seated.png) | [황소 및 로켓](riders/ride_seated.txt) |
| 서서 균형 잡기 | [PNG](riders/ride_stand.png) | [지폐 양탄자](riders/ride_stand.txt) |
| 선루프 상체 | [PNG](riders/ride_window.png) | [리무진](riders/ride_window.txt) |

[riders.json](riders.json)에 상태 12종과 프레임별 연결점을 기록했습니다. [재생 미리보기](riders.html) · [공통 적용법](../페페_동작_탑승/README.md)

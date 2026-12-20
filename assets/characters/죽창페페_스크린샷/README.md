# 기본 죽창 페페 · 스크린샷 버전

파란 상의의 죽창 페페 스프라이트입니다. 첨부 스크린샷에서 보이는 프레임 순서를 따라 시장 상태 7종과 기존 동작 8종을 복원했습니다. 기존 죽창 페페의 동작 목록과 비교해 빠진 13종을 첨부 이미지의 자세를 바탕으로 재구성했습니다. **2단 점프 공중제비**를 포함해 동작 22종과 시장 상태 7종이 들어 있습니다.

![달리기, 피격, 공중제비 미리보기](preview.gif)

[index.html](index.html)을 브라우저에서 열면 각 동작의 시장 상태 7종을 함께 볼 수 있습니다.

![사진에 없던 동작 미리보기](added_motions.gif)

## 동작별 에셋

| 시트 | 동작 | 프레임 | 시간 |
|---|---|---:|---:|
| [run.png](sheets/run.png) | 달리기 | 12 | 75 ms |
| [sprint.png](sheets/sprint.png) | 질주 | 12 | 55 ms |
| [jump_prepare.png](sheets/jump_prepare.png) | 점프 준비 | 5 | 65 ms |
| [rise.png](sheets/rise.png) | 상승 | 6 | 65 ms |
| [fall.png](sheets/fall.png) | 낙하 | 5 | 65 ms |
| [land.png](sheets/land.png) | 착지 | 5 | 65 ms |
| [hit.png](sheets/hit.png) | 피격 | 6 | 70 ms |
| [knockout.png](sheets/knockout.png) | 쓰러짐 | 12 | 90 ms |
| [double_jump.png](sheets/double_jump.png) | 2단 점프 공중제비 | 12 | 55 ms |
| [idle.png](sheets/idle.png) | 대기 | 8 | 135 ms |
| [jump.png](sheets/jump.png) | 1단 점프 | 8 | 65 ms |
| [flip.png](sheets/flip.png) | 공중 회전 | 12 | 65 ms |
| [duck.png](sheets/duck.png) | 숙이기 | 8 | 70 ms |
| [slide.png](sheets/slide.png) | 슬라이딩 | 8 | 75 ms |
| [thrust.png](sheets/thrust.png) | 죽창 찌르기 | 8 | 55 ms |
| [guard.png](sheets/guard.png) | 방어 | 8 | 75 ms |
| [brake.png](sheets/brake.png) | 급제동 | 8 | 75 ms |
| [ride.png](sheets/ride.png) | 탑승 | 8 | 110 ms |
| [cheer.png](sheets/cheer.png) | 환호 | 8 | 95 ms |
| [turnaround.png](sheets/turnaround.png) | 뒤돌기 | 8 | 65 ms |
| [reverse_run.png](sheets/reverse_run.png) | 반대 방향 달리기 | 12 | 80 ms |
| [air_dash.png](sheets/air_dash.png) | 공중 돌진 | 8 | 55 ms |

## 사용 방법

- 투명 PNG를 가로 12칸, 세로 7행으로 자릅니다. 한 칸은 288×256 px이며 기본 피벗은 (116, 224)입니다.
- [animations.json](animations.json)의 `row`, `frames`, `ms`, `loop`로 재생 범위를 정합니다. 짧은 동작의 오른쪽 여분 칸은 투명합니다.
- 공중에서 두 번째 점프를 입력하면 `double_jump`를 한 번 재생합니다. 실제 상승 높이와 충돌 판정은 게임에서 계산합니다.
- 스크린샷의 표시 배율에서 프레임을 추출했으므로 원본 PNG 수준의 해상도와 투명도는 복원할 수 없습니다. 이름이 표시되지 않은 동작 행은 자세와 순서에 맞춰 이름을 붙였습니다.

## 시장 상태 행 순서

| 행 | 키 | 시장 상태 |
|---:|---|---|
| 0 | `normal` | 평소 |
| 1 | `bull` | 상승 |
| 2 | `bear` | 하락 |
| 3 | `surge` | 급상승 |
| 4 | `crash` | 급락 |
| 5 | `burning` | 버닝 |
| 6 | `invincible` | 무적 |

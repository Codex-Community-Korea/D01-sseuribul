# 탈것 기본 모션 4종

![4종 기본 모션](preview.gif)

[index.html](index.html)을 로컬 브라우저에서 열면 재생·정지·프레임 이동·속도 조절·탑승 기준점 표시를 할 수 있습니다.

| 탈것 | GIF | 설명 |
|---|---|---|
| 황소 | [달리기](bull/move.gif) | [구성 및 적용](bull/move.txt) |
| 리무진 | [주행](limousine/move.gif) | [구성 및 적용](limousine/move.txt) |
| 로켓 | [추진](rocket/move.gif) | [구성 및 적용](rocket/move.txt) |
| 지폐 양탄자 | [물결](carpet/move.gif) | [구성 및 적용](carpet/move.txt) |

공통 셀은 512×320px이고 시트는 가로 8칸×1행입니다. 8프레임 × 110ms = 0.88초 반복입니다.
각 폴더의 animations.json에 프레임별 seat_anchor를 기록했습니다. 페페의 rider_anchor와 같은 위상에서 맞춥니다.
리무진은 move → 페페 → foreground 순서로 합성합니다.

128×80 논리 픽셀을 4배 내보냈으며 투명 배경을 유지합니다.
내장 image_gen으로 연속 프레임을 만들고 공통 셀·팔레트로 정리했습니다. 제작기록에 생성 프롬프트를 보관했습니다.

현재는 기본 이동 모션의 첫 시안입니다. 게임 엔진의 탑승 합성·충돌 검증과 추가 동작은 별도 작업입니다.

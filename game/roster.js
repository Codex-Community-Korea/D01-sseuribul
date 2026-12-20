'use strict';
// One local file per event. Files stay separate during development and are
// embedded once by the offline builder. Load an image only when it is needed.
const roster=[
  ['launch','김로켓','누를까 말까 누를까 말까 쏴쏴쏴쏴？','rocketRain','assets/characters/김정은/누를까 말까 누를까 말까 쏴쏴쏴쏴？.gif'],
  ['naeng','김로켓','동무, 물타기는 냉면에만 하라우','heart','assets/characters/김정은/동무, 물타기는 냉면에만 하라우.gif'],
  ['toys','김로켓','한 발만 더 쏘면 본전이야','rocketRain','assets/characters/김정은/한 발만 더 쏘면 본전이야.gif'],
  ['stockRocket','김로켓','동무, 이게 진짜 로켓주야','bull','assets/characters/김정은/동무, 이게 진짜 로켓주야.gif'],
  ['myRocket','김로켓','저게 내 로켓이야','rocketRain','assets/characters/김정은/저게 내 로켓이야.gif'],
  ['rocketDip','김로켓','내 로켓은 가는데 주가는 왜 이래','dip','assets/characters/김정은/내 로켓은 가는데 주가는 왜 이래.gif'],
  ['cut','조 바이둥','내가 금리를 내렸던가？','swing','assets/characters/조 바이든/내가 금리를 내렸던가？.gif'],
  ['ice','조 바이둥','아이스크림은 기억나','heart','assets/characters/조 바이든/아이스크림은 기억나.gif'],
  ['glasses','조 바이둥','내 선글라스 어디 갔지？','cash','assets/characters/조 바이든/내 선글라스 어디 갔지？.gif'],
  ['flipOrder','조 바이둥','방금 매수했나, 매도했나？','swing','assets/characters/조 바이든/방금 매수했나, 매도했나？.gif'],
  ['askRate','조 바이둥','파월한테 뭐 물어보려고 했더라？','swing','assets/characters/조 바이든/파월한테 뭐 물어보려고 했더라？.gif'],
  ['reunion','도넛 트럼펫 & 일론 머쓱','우리 다시 친해진 거지','heart','assets/characters/도널드 트럼프 & 일론 머스크/우리 다시 친해진 거지.gif'],
  ['rates','도넛 트럼펫 & 제롬 파워','내려. 싫어요','swing','assets/characters/도널드 트럼프 & 제롬 파월/내려. 싫어요.gif'],
  ['kospi','이재룡 & 최태웅','오늘은 누가 코스피 올릴래','bull','assets/characters/이재용 & 최태원/오늘은 누가 코스피 올릴래.gif'],
  ['steps','이재룡','쉿! 세력전용 계단 열어줄게','bull','assets/characters/이재용/쉿! 세력전용 계단 열어줄게.gif'],
  ['mars','일론 머쓱','화성갈끄니까!!!!!!!','bull','assets/characters/일론 머스크/화성갈끄니까!!!!!!!.gif'],
  ['family','존슨황 & 리사 슈','가족끼리 왜 이래','gpu','assets/characters/젠슨 황 & 리사 수/가족끼리 왜 이래.gif'],
  ['관세는 제가 정합니다','도넛 트럼펫','관세는 제가 정합니다','tax','assets/characters/도널드 트럼프/관세는 제가 정합니다.gif'],
  ['다시 위대하게','도넛 트럼펫','다시 위대하게','bull','assets/characters/도널드 트럼프/다시 위대하게.gif'],
  ['dividend','도넛 트럼펫','이 거래는 아주 훌륭합니다','cash','assets/characters/도널드 트럼프/이 거래는 아주 훌륭합니다.gif'],
  ['잠깐만요. 이건 제가 설명하죠','도넛 트럼펫','잠깐만요. 이건 제가 설명하죠','beam','assets/characters/도널드 트럼프/잠깐만요. 이건 제가 설명하죠.gif'],
  ['차트가 제 얘길 듣고 있군요','도넛 트럼펫','차트가 제 얘길 듣고 있군요','swing','assets/characters/도널드 트럼프/차트가 제 얘길 듣고 있군요.gif'],
  ['광고는 잘 나갑니다. 주가만 쉬는 중이죠','마크 저금버그','광고는 잘 나갑니다. 주가만 쉬는 중이죠','dip','assets/characters/마크 저커버그/광고는 잘 나갑니다. 주가만 쉬는 중이죠.gif'],
  ['이 수익률, 친구한테만 공개할게요','마크 저금버그','이 수익률, 친구한테만 공개할게요','cash','assets/characters/마크 저커버그/이 수익률, 친구한테만 공개할게요.gif'],
  ['일단 좋아요부터 눌러주시죠','마크 저금버그','일단 좋아요부터 눌러주시죠','heart','assets/characters/마크 저커버그/일단 좋아요부터 눌러주시죠.gif'],
  ['잠깐, 알고리즘이 손절부터 추천하네요','마크 저금버그','잠깐, 알고리즘이 손절부터 추천하네요','beam','assets/characters/마크 저커버그/잠깐, 알고리즘이 손절부터 추천하네요.gif'],
  ['현실 계좌는 아직 베타입니다','마크 저금버그','현실 계좌는 아직 베타입니다','swing','assets/characters/마크 저커버그/현실 계좌는 아직 베타입니다.gif'],
  ['분명 분산했는데 다 같이 빠지네요','슈캐','분명 분산했는데 다 같이 빠지네요','dip','assets/characters/슈카/분명 분산했는데 다 같이 빠지네요.gif'],
  ['이게 진짜 이렇게 된다고요','슈캐','이게 진짜 이렇게 된다고요','swing','assets/characters/슈카/이게 진짜 이렇게 된다고요.gif'],
  ['일단 한 박자 쉬어갑시다','슈캐','일단 한 박자 쉬어갑시다','heart','assets/characters/슈카/일단 한 박자 쉬어갑시다.gif'],
  ['자 여기서 중요한 건 딱 하나예요','슈캐','자 여기서 중요한 건 딱 하나예요','cash','assets/characters/슈카/자 여기서 중요한 건 딱 하나예요.gif'],
  ['차트가 왜 제 멘탈을 따라가죠','슈캐','차트가 왜 제 멘탈을 따라가죠','beam','assets/characters/슈카/차트가 왜 제 멘탈을 따라가죠.gif'],
  ['반등했다고요？ 제 평단까지 오려면 두 번 더 와야죠','이재몽','반등했다고요？ 제 평단까지 오려면 두 번 더 와야죠','bull','assets/characters/이재명/반등했다고요？ 제 평단까지 오려면 두 번 더 와야죠.gif'],
  ['예의가 없어. 매도 버튼 당장 뽑아','이재몽','예의가 없어. 매도 버튼 당장 뽑아','bull','assets/characters/이재명/예의가 없어. 매도 버튼 당장 뽑아.gif'],
  ['오함마 들기','이재몽','오함마 들기','hammer','assets/characters/이재명/오함마 들기.gif'],
  ['왜 이렇게 극단적이세요','이재몽','왜 이렇게 극단적이세요','swing','assets/characters/이재명/왜 이렇게 극단적이세요.gif'],
  ['잠깐만요. 이 수익률, 소수점 위치부터 다시 봅시다','이재몽','잠깐만요. 이 수익률, 소수점 위치부터 다시 봅시다','tax','assets/characters/이재명/잠깐만요. 이 수익률, 소수점 위치부터 다시 봅시다.gif'],
  ['우린 깐부잖아','이재룡 & 존슨황','우린 깐부잖아','heart','assets/characters/이재용 & 젠슨 황/우린 깐부잖아.gif'],
  ['반도체는 잘 굽고 있습니다','이재룡','반도체는 잘 굽고 있습니다','gpu','assets/characters/이재용/반도체는 잘 굽고 있습니다.gif'],
  ['빨간불 들어올 때까지 제가 보겠습니다','이재룡','빨간불 들어올 때까지 제가 보겠습니다','bull','assets/characters/이재용/빨간불 들어올 때까지 제가 보겠습니다.gif'],
  ['이건 장기로 봐주셔야 합니다','이재룡','이건 장기로 봐주셔야 합니다','cash','assets/characters/이재용/이건 장기로 봐주셔야 합니다.gif'],
  ['주주님들, 조금만 더 기다려 주세요','이재룡','주주님들, 조금만 더 기다려 주세요','cash','assets/characters/이재용/주주님들, 조금만 더 기다려 주세요.gif'],
  ['치킨 먹고 다시 얘기하시죠','이재룡','치킨 먹고 다시 얘기하시죠','heart','assets/characters/이재용/치킨 먹고 다시 얘기하시죠.gif'],
  ['그 정도 하락이면 업데이트로 고치죠','일론 머쓱','그 정도 하락이면 업데이트로 고치죠','bull','assets/characters/일론 머스크/그 정도 하락이면 업데이트로 고치죠.gif'],
  ['글 하나 올렸는데 차트가 먼저 반응하네요','일론 머쓱','글 하나 올렸는데 차트가 먼저 반응하네요','swing','assets/characters/일론 머스크/글 하나 올렸는데 차트가 먼저 반응하네요.gif'],
  ['변동성이요 그냥 시험 비행 중입니다','일론 머쓱','변동성이요 그냥 시험 비행 중입니다','beam','assets/characters/일론 머스크/변동성이요 그냥 시험 비행 중입니다.gif'],
  ['자 이제 화성까지 쏩니다','일론 머쓱','자 이제 화성까지 쏩니다','bull','assets/characters/일론 머스크/자 이제 화성까지 쏩니다.gif'],
  ['자율주행은 되는데 주가는 수동이네요','일론 머쓱','자율주행은 되는데 주가는 수동이네요','tax','assets/characters/일론 머스크/자율주행은 되는데 주가는 수동이네요.gif'],
  ['0.25만 움직이죠','제롬 파워','0.25만 움직이죠','beam','assets/characters/제롬 파월/0.25만 움직이죠.gif'],
  ['데이터를 더 보겠습니다','제롬 파워','데이터를 더 보겠습니다','dip','assets/characters/제롬 파월/데이터를 더 보겠습니다.gif'],
  ['시장은 너무 앞서갔군요','제롬 파워','시장은 너무 앞서갔군요','tax','assets/characters/제롬 파월/시장은 너무 앞서갔군요.gif'],
  ['아직은 때가 아닙니다','제롬 파워','아직은 때가 아닙니다','swing','assets/characters/제롬 파월/아직은 때가 아닙니다.gif'],
  ['오늘은 여기까지 하죠','제롬 파워','오늘은 여기까지 하죠','cash','assets/characters/제롬 파월/오늘은 여기까지 하죠.gif'],
  ['AI가 다했다. 그래픽카드나 받아라','존슨황','AI가 다했다. 그래픽카드나 받아라','gpu','assets/characters/젠슨 황/AI가 다했다. 그래픽카드나 받아라.gif'],
  ['GPU는 품절인데, 주가는 왜 할인 중이죠','존슨황','GPU는 품절인데, 주가는 왜 할인 중이죠','dip','assets/characters/젠슨 황/GPU는 품절인데, 주가는 왜 할인 중이죠.gif'],
  ['손절이요？ 이 가죽 재킷도 아직 존버중인데','존슨황','손절이요？ 이 가죽 재킷도 아직 존버중인데','heart','assets/characters/젠슨 황/손절이요？ 이 가죽 재킷도 아직 존버중인데.gif'],
  ['잠깐, 차트 거꾸로 보고 있었네','존슨황','잠깐, 차트 거꾸로 보고 있었네','swing','assets/characters/젠슨 황/잠깐, 차트 거꾸로 보고 있었네.gif'],
  ['call','존슨황','잠깐만 여자친구한테 전화가 왔네','phone','assets/characters/젠슨 황/잠깐만 여자친구한테 전화가 왔네.gif'],
];
const trends={rocketRain:-1,phone:0,gpu:1,tax:0,hammer:-1,beam:-1,cash:0,bull:1,dip:-1,swing:0,heart:0};
// The same kinds of news can send different objects back across the chart.
const signatures={
  '김로켓':['rocket','내 로켓이 돌아온다고？'],
  '조 바이둥':['rate','아, 이게 반등이었나？'],
  '도넛 트럼펫 & 일론 머쓱':['rocket','협상은 다시 합시다!'],
  '도넛 트럼펫 & 제롬 파워':['rate','금리도 튕겨 나가네요!'],
  '이재룡 & 최태웅':['chip','이건 공동 투자입니다!'],
  '존슨황 & 리사 슈':['chip','반품은 누구한테 하려고요?'],
  '도넛 트럼펫':['tariff','관세 고지서가 반송됐습니다!'],
  '마크 저금버그':['sell','이건 알고리즘에 없는데요?'],
  '슈캐':['sell','자, 이게 바로 반등입니다!'],
  '이재몽':['hammer','이걸 받아친다고요?'],
  '이재룡 & 존슨황':['chip','역시 깐부네요!'],
  '이재룡':['chip','이 칩, 수율이 좋네요.'],
  '일론 머쓱':['rocket','로켓이 왜 돌아오죠?'],
  '제롬 파워':['rate','금리는 그대로 두겠습니다.'],
  '존슨황':['chip','그래픽카드는 살살 다뤄 주세요!']
};
const EVENTS=Object.fromEntries(roster.map(([id,cast,title,pattern,portrait])=>{
  const trend=trends[pattern];
  const kind=({heart:'cash',dip:'cash',swing:'cash',gpu:'phone',hammer:'tax'})[pattern]||pattern;
  const [object,reply]=pattern==='phone'?['phone','전화가 다시 왔잖아!']:signatures[cast];
  const skill=id==='예의가 없어. 매도 버튼 당장 뽑아'?'earbuds':pattern==='rocketRain'?'salvo':
    cast==='슈캐'&&['beam','dip','swing'].includes(pattern)?'laser':
    cast==='도넛 트럼펫'&&pattern==='tax'?'stamp':
    cast==='조 바이둥'&&pattern==='swing'?'reverse':
    cast==='마크 저금버그'&&['beam','dip','swing'].includes(pattern)?'fake':
    cast==='제롬 파워'?'rates':pattern;
  return [id,{id,skill,cast,title,pattern,portrait,trend,kind,object,reply,duration:kind==='phone'?4.6:4.2}];
}));
const rides={
  bull:{name:'황소',ability:'질주 · 단차 돌파',height:48,seat:36},
  limo:{name:'리무진',ability:'무적 질주',height:44,seat:24},
  rocket:{name:'로켓',ability:'꾹 눌러 상승',height:45,seat:30},
  carpet:{name:'지폐 양탄자',ability:'연타 비행 · 자석',height:34,seat:17}
};

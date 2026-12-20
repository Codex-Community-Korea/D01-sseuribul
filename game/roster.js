'use strict';
// One local file per event. Files stay separate during development and are
// embedded once by the offline builder. Load an image only when it is needed.
const roster=[
  ['launch','salvo','누를까 말까 누를까 말까 쏴쏴쏴쏴？','rocketRain','assets/playable/portraits/news-01.gif'],
  ['naeng','salvo','동무, 물타기는 냉면에만 하라우','heart','assets/playable/portraits/news-02.gif'],
  ['toys','salvo','한 발만 더 쏘면 본전이야','rocketRain','assets/playable/portraits/news-03.gif'],
  ['stockRocket','salvo','동무, 이게 진짜 로켓주야','bull','assets/playable/portraits/news-04.gif'],
  ['myRocket','salvo','저게 내 로켓이야','rocketRain','assets/playable/portraits/news-05.gif'],
  ['rocketDip','salvo','내 로켓은 가는데 주가는 왜 이래','dip','assets/playable/portraits/news-06.gif'],
  ['cut','ice','내가 금리를 내렸던가？','swing','assets/playable/portraits/news-07.gif'],
  ['ice','ice','아이스크림은 기억나','heart','assets/playable/portraits/news-08.gif'],
  ['glasses','ice','내 선글라스 어디 갔지？','cash','assets/playable/portraits/news-09.gif'],
  ['flipOrder','ice','방금 매수했나, 매도했나？','swing','assets/playable/portraits/news-10.gif'],
  ['askRate','ice','금리 얘길 어디까지 했더라？','swing','assets/playable/portraits/news-11.gif'],
  ['reunion','truce','우리 다시 친해진 거지','heart','assets/playable/portraits/news-12.gif'],
  ['rates','debate','내려. 싫어요','swing','assets/playable/portraits/news-13.gif'],
  ['kospi','partners','오늘은 누가 코스피 올릴래','bull','assets/playable/portraits/news-14.gif'],
  ['steps','fab','쉿! 세력전용 계단 열어줄게','bull','assets/playable/portraits/news-15.gif'],
  ['mars','mars','화성갈끄니까!!!!!!!','bull','assets/playable/portraits/news-16.gif'],
  ['family','family','가족끼리 왜 이래','gpu','assets/playable/portraits/news-17.gif'],
  ['관세는 제가 정합니다','tariff','관세는 제가 정합니다','tax','assets/playable/portraits/news-18.gif'],
  ['다시 위대하게','tariff','다시 위대하게','bull','assets/playable/portraits/news-19.gif'],
  ['dividend','tariff','이 거래는 아주 훌륭합니다','cash','assets/playable/portraits/news-20.gif'],
  ['잠깐만요. 이건 제가 설명하죠','tariff','잠깐만요. 이건 제가 설명하죠','beam','assets/playable/portraits/news-21.gif'],
  ['차트가 제 얘길 듣고 있군요','tariff','차트가 제 얘길 듣고 있군요','swing','assets/playable/portraits/news-22.gif'],
  ['광고는 잘 나갑니다. 주가만 쉬는 중이죠','social','광고는 잘 나갑니다. 주가만 쉬는 중이죠','dip','assets/playable/portraits/news-23.gif'],
  ['이 수익률, 친구한테만 공개할게요','social','이 수익률, 친구한테만 공개할게요','cash','assets/playable/portraits/news-24.gif'],
  ['일단 좋아요부터 눌러주시죠','social','일단 좋아요부터 눌러주시죠','heart','assets/playable/portraits/news-25.gif'],
  ['잠깐, 알고리즘이 손절부터 추천하네요','social','잠깐, 알고리즘이 손절부터 추천하네요','beam','assets/playable/portraits/news-26.gif'],
  ['현실 계좌는 아직 베타입니다','social','현실 계좌는 아직 베타입니다','swing','assets/playable/portraits/news-27.gif'],
  ['분명 분산했는데 다 같이 빠지네요','studio','분명 분산했는데 다 같이 빠지네요','dip','assets/playable/portraits/news-28.gif'],
  ['이게 진짜 이렇게 된다고요','studio','이게 진짜 이렇게 된다고요','swing','assets/playable/portraits/news-29.gif'],
  ['일단 한 박자 쉬어갑시다','studio','일단 한 박자 쉬어갑시다','heart','assets/playable/portraits/news-30.gif'],
  ['자 여기서 중요한 건 딱 하나예요','studio','자 여기서 중요한 건 딱 하나예요','cash','assets/playable/portraits/news-31.gif'],
  ['차트가 왜 제 멘탈을 따라가죠','studio','차트가 왜 제 멘탈을 따라가죠','beam','assets/playable/portraits/news-32.gif'],
  ['반등했다고요？ 제 평단까지 오려면 두 번 더 와야죠','hammer','반등했다고요？ 제 평단까지 오려면 두 번 더 와야죠','bull','assets/playable/portraits/news-33.gif'],
  ['예의가 없어. 매도 버튼 당장 뽑아','hammer','예의가 없어. 매도 버튼 당장 뽑아','bull','assets/playable/portraits/news-34.gif'],
  ['오함마 들기','hammer','오함마 들기','hammer','assets/playable/portraits/news-35.gif'],
  ['왜 이렇게 극단적이세요','hammer','왜 이렇게 극단적이세요','swing','assets/playable/portraits/news-36.gif'],
  ['잠깐만요. 이 수익률, 소수점 위치부터 다시 봅시다','hammer','잠깐만요. 이 수익률, 소수점 위치부터 다시 봅시다','tax','assets/playable/portraits/news-37.gif'],
  ['우린 깐부잖아','friends','우린 깐부잖아','heart','assets/playable/portraits/news-38.gif'],
  ['반도체는 잘 굽고 있습니다','fab','반도체는 잘 굽고 있습니다','gpu','assets/playable/portraits/news-39.gif'],
  ['빨간불 들어올 때까지 제가 보겠습니다','fab','빨간불 들어올 때까지 제가 보겠습니다','bull','assets/playable/portraits/news-40.gif'],
  ['이건 장기로 봐주셔야 합니다','fab','이건 장기로 봐주셔야 합니다','cash','assets/playable/portraits/news-41.gif'],
  ['주주님들, 조금만 더 기다려 주세요','fab','주주님들, 조금만 더 기다려 주세요','cash','assets/playable/portraits/news-42.gif'],
  ['치킨 먹고 다시 얘기하시죠','fab','치킨 먹고 다시 얘기하시죠','heart','assets/playable/portraits/news-43.gif'],
  ['그 정도 하락이면 업데이트로 고치죠','mars','그 정도 하락이면 업데이트로 고치죠','bull','assets/playable/portraits/news-44.gif'],
  ['글 하나 올렸는데 차트가 먼저 반응하네요','mars','글 하나 올렸는데 차트가 먼저 반응하네요','swing','assets/playable/portraits/news-45.gif'],
  ['변동성이요 그냥 시험 비행 중입니다','mars','변동성이요 그냥 시험 비행 중입니다','beam','assets/playable/portraits/news-46.gif'],
  ['자 이제 화성까지 쏩니다','mars','자 이제 화성까지 쏩니다','bull','assets/playable/portraits/news-47.gif'],
  ['자율주행은 되는데 주가는 수동이네요','mars','자율주행은 되는데 주가는 수동이네요','tax','assets/playable/portraits/news-48.gif'],
  ['0.25만 움직이죠','rates','0.25만 움직이죠','beam','assets/playable/portraits/news-49.gif'],
  ['데이터를 더 보겠습니다','rates','데이터를 더 보겠습니다','dip','assets/playable/portraits/news-50.gif'],
  ['시장은 너무 앞서갔군요','rates','시장은 너무 앞서갔군요','tax','assets/playable/portraits/news-51.gif'],
  ['아직은 때가 아닙니다','rates','아직은 때가 아닙니다','swing','assets/playable/portraits/news-52.gif'],
  ['오늘은 여기까지 하죠','rates','오늘은 여기까지 하죠','cash','assets/playable/portraits/news-53.gif'],
  ['AI가 다했다. 그래픽카드나 받아라','gpu','AI가 다했다. 그래픽카드나 받아라','gpu','assets/playable/portraits/news-54.gif'],
  ['GPU는 품절인데, 주가는 왜 할인 중이죠','gpu','GPU는 품절인데, 주가는 왜 할인 중이죠','dip','assets/playable/portraits/news-55.gif'],
  ['손절이요？ 이 가죽 재킷도 아직 존버중인데','gpu','손절이요？ 이 가죽 재킷도 아직 존버중인데','heart','assets/playable/portraits/news-56.gif'],
  ['잠깐, 차트 거꾸로 보고 있었네','gpu','잠깐, 차트 거꾸로 보고 있었네','swing','assets/playable/portraits/news-57.gif'],
  ['call','gpu','잠깐만 여자친구한테 전화가 왔네','phone','assets/playable/portraits/news-58.gif'],
];
const trends={rocketRain:-1,phone:0,gpu:1,tax:0,hammer:-1,beam:-1,cash:0,bull:1,dip:-1,swing:0,heart:0};
// The same kinds of news can send different objects back across the chart.
const signatures={
  'salvo':['rocket','내 로켓이 돌아온다고？'],
  'ice':['rate','아, 이게 반등이었나？'],
  'truce':['rocket','협상은 다시 합시다!'],
  'debate':['rate','금리도 튕겨 나가네요!'],
  'partners':['chip','이건 공동 투자입니다!'],
  'family':['chip','반품은 누구한테 하려고요?'],
  'tariff':['tariff','관세 고지서가 반송됐습니다!'],
  'social':['sell','이건 알고리즘에 없는데요?'],
  'studio':['sell','자, 이게 바로 반등입니다!'],
  'hammer':['hammer','이걸 받아친다고요?'],
  'friends':['chip','역시 깐부네요!'],
  'fab':['chip','이 칩, 수율이 좋네요.'],
  'mars':['rocket','로켓이 왜 돌아오죠?'],
  'rates':['rate','금리는 그대로 두겠습니다.'],
  'gpu':['chip','그래픽카드는 살살 다뤄 주세요!']
};
const EVENTS=Object.fromEntries(roster.map(([id,cast,title,pattern,portrait])=>{
  const trend=trends[pattern];
  const kind=({heart:'cash',dip:'cash',swing:'cash',gpu:'phone',hammer:'tax'})[pattern]||pattern;
  const [object,reply]=pattern==='phone'?['phone','전화가 다시 왔잖아!']:signatures[cast];
  const skill=id==='예의가 없어. 매도 버튼 당장 뽑아'?'earbuds':pattern==='rocketRain'?'salvo':
    cast==='studio'&&['beam','dip','swing'].includes(pattern)?'laser':
    cast==='tariff'&&pattern==='tax'?'stamp':
    cast==='ice'&&pattern==='swing'?'reverse':
    cast==='social'&&['beam','dip','swing'].includes(pattern)?'fake':
    cast==='rates'?'rates':pattern;
  return [id,{id,skill,cast,duo:['truce','debate','partners','family','friends'].includes(cast),title,pattern,portrait,trend,kind,object,reply,duration:kind==='phone'?4.6:4.2}];
}));
const rides={
  bull:{name:'황소',ability:'질주 · 단차 돌파',height:48,seat:36},
  limo:{name:'리무진',ability:'무적 질주',height:44,seat:24},
  rocket:{name:'로켓',ability:'꾹 눌러 상승',height:45,seat:30},
  carpet:{name:'지폐 양탄자',ability:'연타 비행 · 자석',height:34,seat:17}
};

'use strict';
// origin is the prop or hand position in percent of the unmirrored portrait.
// One local file per event. Files stay separate during development and are
// embedded once by the offline builder. Load an image only when it is needed.
const roster=[
  ['launch','salvo','누를까 말까 누를까 말까','rocketRain','assets/playable/poses/news-01.gif',{origin:[54,72]}],
  ['naeng','salvo','동무, 냉면이 참 맛있갔구나','heart','assets/playable/poses/news-02.gif',{origin:[53,71],healIcon:'noodles'}],
  ['toys','salvo','동해안으로 미사일 세 방만 쏘라우!','rocketRain','assets/playable/poses/news-03.gif',{origin:[56,72]}],
  ['stockRocket','salvo','동무, 이게 진짜 로켓주라우','bull','assets/playable/poses/news-04.gif',{origin:[78,43],liftIcon:'rocket'}],
  ['myRocket','salvo','저게 와 이리로 날아오디？','rocketRain','assets/playable/poses/news-05.gif',{origin:[78,14]}],
  ['rocketDip','salvo','내 로켓은 가는데 주가는 와 이러디？','dip','assets/playable/poses/news-06.gif',{origin:[81,51],liftIcon:'loss'}],
  ['cut','ice','내가 금리를 내렸던가？','bull','assets/playable/poses/news-07.gif',{origin:[81,56]}],
  ['ice','ice','아이스크림은 기억나','heart','assets/playable/poses/news-08.gif',{origin:[82,42]}],
  ['glasses','ice','내 선글라스 어디 갔지？','cash','assets/playable/poses/news-09.gif',{origin:[64,24],hint:'선글라스 발견 · 배당'}],
  ['flipOrder','ice','방금 매수 눌렀지？','swing','assets/playable/poses/news-10.gif',{origin:[81,60]}],
  ['askRate','ice','내가 왜 전화했더라？','swing','assets/playable/poses/news-11.gif',{origin:[19,44],ring:true}],
  ['reunion','truce','우리 다시 깐부지?','heart','assets/playable/poses/news-12.gif',{origin:[52,23]}],
  ['rates','debate','내려. 싫어요','swing','assets/playable/poses/news-13.gif',{origin:[34,72]}],
  ['kospi','partners','오늘은 누가 코스피 올릴래','bull','assets/playable/poses/news-14.gif',{origin:[50,69]}],
  ['steps','fab','쉿 비밀 정보 줄게요.','bull','assets/playable/poses/news-15.gif',{origin:[46,51]}],
  ['mars','mars','화성갈끄니까!!!!!!!','bull','assets/playable/poses/news-16.gif',{origin:[82,29],liftIcon:'planet'}],
  ['family','family','우리 사이에 왜 이래','gpu','assets/playable/poses/news-17.gif',{origin:[32,68]}],
  ['관세는 제가 정합니다','tariff','나는 관세맨입니다.','tax','assets/playable/poses/news-18.gif',{origin:[17,58]}],
  ['다시 위대하게','tariff','개미를 다시 위대하게!','bull','assets/playable/poses/news-19.gif',{origin:[28,60]}],
  ['dividend','tariff','지금이 사기 딱 좋은 때입니다!','cash','assets/playable/poses/news-20.gif',{origin:[22,56]}],
  ['잠깐만요. 이건 제가 설명하죠','tariff','오늘 하락합니다.','beam','assets/playable/poses/news-21.gif',{origin:[22,72]}],
  ['차트가 제 얘길 듣고 있군요','tariff','뭐라고요？ 올랐다가 또 떨어져요？','swing','assets/playable/poses/news-22.gif',{origin:[80,51],turn:true}],
  ['광고는 잘 나갑니다. 주가만 쉬는 중이죠','social','금화가 가짜라고요？ 전 몰라요!','dip','assets/playable/poses/news-23.gif',{origin:[24,73],reward:'그 가짜를 알아봤다고요？',reply:'저한테 돌려주시면 어떡해요！'}],
  ['이 수익률, 친구한테만 공개할게요','social','이 수익률, 친구한테만 공개할게요','cash','assets/playable/poses/news-24.gif',{origin:[31,49]}],
  ['일단 좋아요부터 눌러주시죠','social','일단 좋아요부터 눌러주시죠','heart','assets/playable/poses/news-25.gif',{origin:[26,61]}],
  ['잠깐, 알고리즘이 손절부터 추천하네요','social','회원님을 위한 추천… 손절!','beam','assets/playable/poses/news-26.gif',{origin:[31,65],reward:'추천을 건너뛰셨네요！',reply:'이건 추천 취소할게요！'}],
  ['현실 계좌는 아직 베타입니다','social','가상 수익입니다. 손실은 진짜고요.','swing','assets/playable/poses/news-27.gif',{origin:[48,35],reward:'이번 배당은 진짜예요！',reply:'이것도 가상인 줄 알았는데！'}],
  ['분명 분산했는데 다 같이 빠지네요','studio','여러분, 이걸 어떻게 피합니까？','dip','assets/playable/poses/news-28.gif',{hat:'fish',origin:[17,72]}],
  ['이게 진짜 이렇게 된다고요','studio','안경 좀 올리고… 쏩니다!','swing','assets/playable/poses/news-29.gif',{hat:'crab',origin:[37,39]}],
  ['일단 한 박자 쉬어갑시다','studio','눈 좀 붙이죠. 체력도 챙기고.','heart','assets/playable/poses/news-30.gif',{hat:'bunny',origin:[44,49]}],
  ['자 여기서 중요한 건 딱 하나예요','studio','딱 하나만 기억하세요. 배당일!','cash','assets/playable/poses/news-31.gif',{hat:'antlers',origin:[26,58]}],
  ['차트가 왜 제 멘탈을 따라가죠','studio','자, 이게 바로 하락 빔입니다!','beam','assets/playable/poses/news-32.gif',{hat:'shark',origin:[26,63],hint:'하락 빔'}],
  ['반등했다고요？ 제 평단까지 오려면 두 번 더 와야죠','hammer','반등이요？ 아직 제 평단 밑인데요.','bull','assets/playable/poses/news-33.gif',{origin:[21,68]}],
  ['예의가 없어. 매도 버튼 당장 뽑아','hammer','예의가 없어. 안 해.','earbuds','assets/playable/poses/news-34.gif',{origin:[73,66],reply:'이제 들리네요!'}],
  ['오함마 들기','hammer','무섭습니까？','hammer','assets/playable/poses/news-35.gif',{origin:[21,81],lead:'균열 주의!',beat:1.55}],
  ['왜 이렇게 극단적이세요','hammer','왜 이렇게 극단적이세요','swing','assets/playable/poses/news-36.gif',{origin:[21,71]}],
  ['잠깐만요. 이 수익률, 소수점 위치부터 다시 봅시다','hammer','잠깐, 세금 9% 빼셨나요？','tax','assets/playable/poses/news-37.gif',{origin:[37,77]}],
  ['우린 깐부잖아','friends','여러분, 오늘 저녁은 공짜예요!','heart','assets/playable/poses/news-38.gif',{origin:[51,57],followUp:'많이들 드십시오!',beat:2.74}],
  ['반도체는 잘 굽고 있습니다','fab','수율 잘 나왔습니다. 특별 배당 갑니다!','gpu','assets/playable/poses/news-39.gif',{origin:[20,59],prize:'wafer',hint:'웨이퍼 배당'}],
  ['빨간불 들어올 때까지 제가 보겠습니다','fab','상한가까지 몇 초 남았죠？','bull','assets/playable/poses/news-40.gif',{origin:[48,72],hint:'상한가 카운트다운'}],
  ['이건 장기로 봐주셔야 합니다','fab','이 칩, 오래 들고 가시죠.','cash','assets/playable/poses/news-41.gif',{origin:[22,53],prize:'chip'}],
  ['주주님들, 조금만 더 기다려 주세요','fab','기다리신 주주님들, 배당 나갑니다.','cash','assets/playable/poses/news-42.gif',{origin:[46,74]}],
  ['치킨 먹고 다시 얘기하시죠','fab','치킨 드시고 기운 내세요!','heart','assets/playable/poses/news-43.gif',{origin:[21,54],healIcon:'chicken'}],
  ['그 정도 하락이면 업데이트로 고치죠','mars','그 정도 하락이면 업데이트로 고치죠','bull','assets/playable/poses/news-44.gif',{origin:[38,46]}],
  ['글 하나 올렸는데 차트가 먼저 반응하네요','mars','글 하나에 올랐다 내렸다 하네요.','swing','assets/playable/poses/news-45.gif',{origin:[31,66],turn:true}],
  ['변동성이요 그냥 시험 비행 중입니다','mars','시험 비행 중입니다. 착륙은 알아서!','beam','assets/playable/poses/news-46.gif',{origin:[47,65],landing:true}],
  ['자 이제 화성까지 쏩니다','mars','자 이제 화성까지 쏩니다','bull','assets/playable/poses/news-47.gif',{origin:[23,54],liftIcon:'rocket'}],
  ['자율주행은 되는데 주가는 수동이네요','mars','자율주행은 되는데 주가는 수동이네요.','tax','assets/playable/poses/news-48.gif',{origin:[43,69],skill:'rush',hint:'자율주행 폭주',reply:'이게 왜 후진하죠？'}],
  ['0.25만 움직이죠','rates','금리, 딱 이만큼만 올리죠.','dip','assets/playable/poses/news-49.gif',{origin:[22,58],hint:'금리 0.25%p 인상'}],
  ['데이터를 더 보겠습니다','rates','물가가 또 올랐습니다.','dip','assets/playable/poses/news-50.gif',{origin:[32,68]}],
  ['시장은 너무 앞서갔군요','rates','조정할 때가 왔습니다.','dip','assets/playable/poses/news-51.gif',{origin:[19,70],hint:'주가 조정'}],
  ['아직은 때가 아닙니다','rates','금리 인상？ 아직은 때가 아닙니다.','bull','assets/playable/poses/news-52.gif',{origin:[45,74]}],
  ['오늘은 여기까지 하죠','rates','오늘은 여기까지 하죠','cash','assets/playable/poses/news-53.gif',{origin:[41,73],hint:'회견 종료 배당'}],
  ['AI가 다했다. 그래픽카드나 받아라','gpu','그래픽카드, 한 장씩 받아 가세요!','gpu','assets/playable/poses/news-54.gif',{origin:[25,54],prize:'card',hint:'그래픽카드 배당'}],
  ['GPU는 품절인데, 주가는 왜 할인 중이죠','gpu','GPU는 품절인데, 주가는 왜 할인 중이죠','dip','assets/playable/poses/news-55.gif',{origin:[24,66]}],
  ['손절이요？ 이 가죽 재킷도 아직 존버중인데','gpu','손절이요？ 이 가죽 재킷도 아직 존버중인데','heart','assets/playable/poses/news-56.gif',{origin:[26,66]}],
  ['잠깐, 차트 거꾸로 보고 있었네','gpu','잠깐, 차트 거꾸로 보고 있었네','swing','assets/playable/poses/news-57.gif',{origin:[33,67],turn:true}],
  ['call','gpu','잠깐만 여자친구한테 전화가 왔네','phone','assets/playable/poses/news-58.gif',{origin:[25,51],afterThrow:'GPU는 품절인데, 주가는 왜 할인 중이죠',reply:'여보세요？ 왜 다시 걸었지？',reward:'수신 거절! 배당금 받아요!'}],
];
const trends={earbuds:-1,rocketRain:-1,phone:0,gpu:1,tax:0,hammer:-1,beam:-1,cash:0,bull:1,dip:-1,swing:0,heart:0};
// The same kinds of news can send different objects back across the chart.
const signatures={
  'salvo':['rocket','동무, 그걸 도로 쏘면 어카네!'],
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
const secondBeat=2.28;
const followUps={
  cut:'그럼 한 번 더 내리자!',
  glasses:'아, 쓰고 있었네!',
  flipOrder:'아차, 매도였네!',
  askRate:'아, 매수 취소하려고!'
};
const EVENTS=Object.fromEntries(roster.map(([id,cast,title,pattern,portrait,options])=>{
  const trend=trends[pattern];
  const kind=({heart:'cash',dip:'cash',swing:'cash',gpu:'bull',hammer:'tax'})[pattern]||pattern;
  const [object,reply]=pattern==='phone'?['phone','전화가 다시 왔잖아!']:signatures[cast];
  const skill=options?.turn?'turn':id==='myRocket'?'boomerang':id==='cut'?'doubleCut':id==='ice'?'sundae':
    pattern==='rocketRain'?'salvo':
    cast==='studio'&&['beam','dip','swing'].includes(pattern)?'laser':
    cast==='tariff'&&pattern==='tax'?'stamp':
    cast==='ice'&&pattern==='swing'?'reverse':
    cast==='social'&&['beam','dip','swing'].includes(pattern)?'fake':
    cast==='rates'?'rates':pattern;
  return [id,{id,skill,cast,followUp:followUps[id],duo:['truce','debate','partners','family','friends'].includes(cast),title,pattern,portrait,trend,kind,object,reply,duration:kind==='phone'?4.6:4.2,...options}];
}));
const rides={
  bull:{name:'황소',ability:'질주 · 단차 돌파',height:48,seat:36},
  limo:{name:'리무진',ability:'무적 질주',height:44,seat:24},
  rocket:{name:'로켓',ability:'꾹 눌러 상승',height:45,seat:30},
  carpet:{name:'지폐 양탄자',ability:'연타 비행 · 자석',height:34,seat:17}
};

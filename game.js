'use strict'
const $=id=>document.getElementById(id), pad=n=>String(n).padStart(2,'0'),rand=n=>Math.floor(Math.random()*n)
const names=['Кухня','Холод','Склад','Коридор','Пекарня','Фасовка','Погрузка','Шкафчики','Щитовая','Лестница','Пост','Камера 22'],num=i=>i===11?'22':pad(i+1)
const kinds=['Коробка','Дверь / ворота','Нет сигнала','Человек','Двойник','Подмена','Пропажа','Следы','Пожар','Искры','Двое на посту']
const loadImage=url=>{const im=new Image;im.src=url;return im}
const scenes=names.map((n,i)=>loadImage(['443e','ddfa','d2fd'][i>>2]+'-'+i%4+'.webp')),face=loadImage('end.webp')
const pics=names.map((n,i)=>{let im=new Image;im.src=['43b','bfa','6f0'][i>>2]+'-'+i%4+'.webp';let b=document.createElement('button');b.innerHTML=num(i)+'<span>'+n+'</span>';b.style.backgroundImage='linear-gradient(#0003,#020605dd),url('+im.src+')';b.onclick=()=>choose(i);$('cams').append(b);return im})
let ac,bus,mute=false,s,playing=false,last=0,frame=0
const bank={"intro": [0.25, 17.36737], "t5": [17.78404, 11.37858], "t8": [29.32929, 11.65492], "t14": [41.15087, 14.01929], "call": [55.33683, 9.60988], "hint": [65.11338, 7.34046], "log": [72.6205, 10.04333], "mic": [82.8305, 7.16796], "choice": [90.16513, 8.915], "end0": [99.24679, 6.65875], "end1": [106.07221, 6.78379], "end2": [113.02267, 10.20675], "end3": [123.39608, 7.61883], "end4": [131.18158, 10.16846], "post": [141.51671, 14.39038], "lock": [156.07375, 3.11396], "clear": [159.35438, 3.01442], "lost": [162.53546, 3.50408], "look": [166.20621, 2.22337], "help": [168.59625, 6.64487], "radio": [175.40779, 2.3615], "radio2": [177.93596, 2.15367], "radio3": [180.25629, 2.51121], "radio4": [182.93417, 2.77133], "start": [185.87217, 4.20971], "box": [190.24854, 5.38663], "learnlock": [195.80183, 3.57829], "unlock": [199.54679, 4.02813], "scan": [203.74158, 3.77254], "cold": [207.68079, 4.08988], "laugh": [211.93733, 4.56371], "walk": [216.66771, 6.49992], "switch": [223.33429, 0.21996], "hiss": [223.72092, 1.59996], "bang": [225.48754, 2.99992], "latch": [228.65412, 2.99992], "crack": [231.82071, 2.99992], "pulse": [234.98729, 0.99996]}
const lines={"intro": "Это Илья. Я дежурил вчера. В пять пятьдесят девять мне позвонила дочь. Спросила, почему я ещё на работе, если я уже дома. Потом я услышал в трубке свой голос. Я спрятал три записи. Найди их до шести. И если я постучу, не открывай.", "t5": "Видишь человека у конвейера? Это я. А теперь посмотри на время. В ту минуту я сидел на посту. Когда я поднял руку, он повторил за мной. Секундой позже.", "t8": "Слышишь смех? Это голос моей дочери. Он проигрывает его, чтобы я вышел. На кухне остались мои следы. Обратно нас шло двое. Следы остались только от меня.", "t14": "Я понял, почему он отстаёт на секунду. Он учится по записям. Я отключил камеры, но он уже добрался до поста. Отправь все три фрагмента диспетчеру. Если я попрошу стереть их, это уже не я.", "call": "Ты меня видишь? Не вешай трубку. Через секунду я повторю всё, что ты скажешь. Ты ведь хочешь узнать, кто из нас настоящий?", "hint": "Ищи человека у конвейера. Потом следы на кухне. И двоих на посту. Запиши все три события.", "log": "Проверь журнал. Кто-то уже расписался за твою завтрашнюю смену. Вот только почерк мой. Если увидишь его на лестнице, включи свет.", "mic": "Микрофон поста включился сам. Он записывает твой голос. У тебя девять секунд. Нажми свет.", "choice": "Послушай. Там на плёнке голос моей дочери. Если отправишь запись, они заберут и её. Пожалуйста. Сотри всё.", "end0": "Питание отключено. В темноте кто-то подвигает второй стул. Теперь очередь за тобой.", "end1": "На утренней записи ты всё ещё сидишь за пультом. Только теперь у тебя чужое лицо.", "end2": "В шесть утра диспетчер сравнил три записи. На выходе задержали твою копию. Илья позвонил из дома. На этот раз голос в трубке был один.", "end3": "Ты стёр плёнку. Илья выходит из ворот. На улице он поворачивается к камере. У него твоё лицо.", "end4": "Ты дожил до рассвета. В архиве не хватает улик. На проходной тебе выдали ещё один пропуск. На нём твоя фотография и завтрашняя дата.", "post": "После той ночи камеры подключили к системе Эйджент Флоус. Теперь она сама отмечает движение и открытые двери. Сегодня в пять пятьдесят девять пришло первое уведомление. На пустом посту двое.", "lock": "Запри дверь. Быстро!", "clear": "Тихо. Можешь отпереть.", "lost": "Связь потеряна. Дальше ты сам.", "look": "Не оборачивайся.", "help": "Красная точка отмечает камеры для проверки. Найди, что изменилось, и отправь отчёт.", "radio": "Ты слышишь меня?", "radio2": "Я уже внутри.", "radio3": "Не верь моему голосу.", "radio4": "Проверь, что у тебя за спиной.", "start": "Сначала проверь склад. Нажми на третью камеру.", "box": "Видишь коробку? Нажми сообщить о событии. Выбери коробку.", "learnlock": "Когда услышишь стук, нажми запереть.", "unlock": "Теперь отопри дверь. Замок расходует заряд.", "scan": "Нажми скан. Он покажет нужную камеру.", "cold": "Проверь вторую камеру. Сообщи об открытой двери."}
let scope,score,volume,voice,bankReady,voiceRun=0,sceneId='',fxNodes=new Set(),pausedAudio=false
const bankBytes=typeof fetch==='function'&&typeof window!=='undefined'?fetch('tape.mp3?v=4').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null):null
function audio(){
 if(typeof window==='undefined')return
 try{
 if(!ac){
 const CT=window.AudioContext||window.webkitAudioContext
 try{ac=new CT({sampleRate:24000})}catch{ac=new CT()}
 bus=ac.createGain()
 const limiter=ac.createDynamicsCompressor();limiter.threshold.value=-10;limiter.ratio.value=5
 scope=ac.createAnalyser();scope.fftSize=256;bus.connect(limiter).connect(scope).connect(ac.destination)
 score=new Audio('score.mp3');score.loop=true;score.preload='auto'
 volume=ac.createGain();volume.gain.value=.46
 ac.createMediaElementSource(score).connect(volume).connect(bus)
 bankReady=bankBytes.then(b=>b&&ac.decodeAudioData(b)).catch(()=>null).then(b=>{window.tapeLoaded=true;if(!b)bankReady=null;return b})
 }
 ac.resume().catch(()=>{});bus.gain.value=mute?0:.88
 if(score&&score.paused&&!pausedAudio)score.play().catch(()=>{})
 }catch{}
}
function duck(v){if(volume)volume.gain.setTargetAtTime(v,ac.currentTime,.12)}
function silence(){
 voiceRun++;if(voice){voice.onended=null;voice.stop();voice=null}
 duck(.46)
}
function halt(){
 silence();for(let x of fxNodes)x.stop();fxNodes.clear();score?.pause();pausedAudio=true
 if(bus)bus.gain.value=0
}
async function clip(k,gain=.5,rate=1,spoken=false,after=null){
 if(!ac||!bankReady||pausedAudio)return
 const token=voiceRun,t=ac.currentTime,buffer=await bankReady
 if(!buffer||pausedAudio||token!==voiceRun&&spoken||!spoken&&ac.currentTime-t>1)return
 const src=ac.createBufferSource(),g=ac.createGain(),[offset,len]=bank[k]
 src.buffer=buffer;src.playbackRate.value=rate;g.gain.value=gain;src.connect(g).connect(bus)
 if(spoken){window.tapeLoaded=true;voice=src;duck(.16);src.onended=()=>{if(token===voiceRun){voice=null;duck(.46);if(after)after()}}}
 else{fxNodes.add(src);src.onended=()=>fxNodes.delete(src)}
 src.start(0,offset,len)
}
function speak(k,after=null){silence();clip(k,.97,1,true,after)}
function scare(){
 s.glitch=.53;s.flash=.68;clip('crack',.78);clip('hiss',.24,.88)
 const el=$('screen');el.classList.remove('rupture');void el.offsetWidth;el.classList.add('rupture')
}
function narrate(k,after=null){
 sceneId=k
 $('replay').hidden=false
 $('replay').onclick=()=>{if(mute)$('sound').click();audio();speak(k,after)}
 speak(k,after)
}
function archive(){
 if(!playing||s.lesson)return
 let entries=s.tapes.map(r=>['Запись '+([5,8,14].indexOf(r)+1),()=>{modal('Архив / Илья','Камера '+num(script[r][0]),clues[r],[['К пульту',resume,true]]);narrate('t'+r)}])
 modal('Личная кассета','Архив Ильи',entries.length?'Выбери запись, чтобы прослушать её ещё раз.':'Найди человека у конвейера, следы на кухне и двоих на посту. Верный отчёт сохранит запись.',[...entries,['К пульту',resume,true]])
}
$('tape').onclick=e=>{e.stopPropagation();archive()}
$('replay').hidden=true
$('credits').onclick=()=>modal('AgentFlows / Night Shift','Звук и музыка','«Long Note Two» — <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100420&Search=Search" target="_blank" rel="noopener">Kevin MacLeod</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Изменены громкость и формат. Музыка сведена с игрой.<br><br>Шаги — georgisound, смех — ashjenx, радио — RutgerMuller (Freesound, CC0). Голос Ильи — Supertonic 3, M5. Обработка и звуковые эффекты — AgentFlows.<br><br>Все события вымышлены. Игра не запрашивает доступ к камере и микрофону.',[['Назад',home,true]])

function sound(f=380,d=.1,v=.13,type='sine',end=f*.65,delay=0){
 if(!bus||mute)return
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d)
}
function knock(){clip('bang',.65)}
$('sound').onclick=()=>{mute=!mute;$('sound').lastElementChild.textContent=mute?'Звук выкл.':'Звук вкл.';audio();sound()}
function modal(k,t,d,opts){
 $('replay').hidden=true;playing=false;$('shade').hidden=false;$('kicker').textContent=k;$('title').textContent=t;$('desc').innerHTML=d;$('opts').replaceChildren()
 for(let [name,fn,primary] of opts){let b=document.createElement('button');b.textContent=name;if(primary)b.className='primary';b.onclick=()=>{if(!$('replay').hidden)silence();$('shade').hidden=true;fn()};$('opts').append(b)}
}
const rules='До 06:00 отмечай события. Красная точка сужает поиск до нескольких камер. Открой нужную и нажми «Сообщить». За верный отчёт +100 ₽, за ошибку −50 ₽ и −3% заряда.<br><br>Скан укажет камеру. Свет проявит тени. Если услышишь стук или увидишь предупреждение, запри пост до отбоя. Затем открой замок для экономии.<br><br>Касание кадра — зум. На ПК работают стрелки, пробел и Esc. В игре есть резкие звуки.'
$('help').onclick=()=>modal('AgentFlows / Night Shift','Памятка оператора',rules,[['Назад',home],['Начать смену',brief,true]])
function home(){halt();playing=false;$('game').hidden=true;$('home').hidden=false;$('home').firstElementChild.append($('sound'));if(bus)bus.gain.value=0}
function resume(){pausedAudio=false;audio();last=performance.now();playing=true;ui()}
$('pause').onclick=()=>{if(!playing)return;halt();modal('Смена приостановлена','Пауза',rules,[['Выйти',home],['Продолжить',resume,true]])}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)$('pause').click();score?.pause();ac?.suspend()}else if(ac&&!pausedAudio)audio()})
function brief(){
 pausedAudio=false;audio();if(score)score.currentTime=0
 modal('Объект 22 / 23:59','Пропавший сменщик',lines.intro+'<br><br><small>Резкие звуки · искажение экрана</small>',[['Без подсказок',()=>start(false)],['С обучением',()=>start(true),true]])
 narrate('intro')
}
function start(coach=true){
 $('home').hidden=true;$('game').hidden=false;$('pause').before($('sound'))
 s={t:0,cam:0,energy:100,scan:30,score:0,hit:0,ai:0,fast:0,miss:0,errors:0,round:0,next:0,zoom:1,attack:0,blocks:0,lock:false,light:false,see:false,noise:0,msg:'',exposed:0,coach,lesson:coach?1:0,tapes:[],choice:null,mem:[],done:new Set(),glitch:0,flash:0}
 resume();select(0);nextEvent();guide();speak(coach?'start':'help')
}
$('start').onclick=brief
function guide(){
 document.querySelectorAll('.guide').forEach(el=>el.classList.remove('guide'))
 if(!s.lesson)return
 let n=s.lesson
 let el=n===1?$('cams').children[2]:$(['','','report','door','door','vision'][n])
 el.classList.add('guide')
 say(['','Нажми «03 Склад» в сетке камер.','Видишь открытую коробку? Нажми «Сообщить о событии».','Теперь потренируемся. Нажми «Запереть», когда услышишь стук.','Он ушёл. Нажми «Отпереть», чтобы не тратить заряд.','Нажми «Скан». Он оставит метку только на нужной камере.'][n],'Обучение · '+n+'/5 · время остановлено')
}
function lesson(n){s.lesson=n;guide();if(n)speak(["","start","box","learnlock","unlock","scan"][n])}
function choose(i){if(s.lesson&&s.lesson!==1&&s.lesson!==2)return;if(s.lesson&&i!==2)return;select(i);if(s.lesson===1)lesson(2);if(s.radio?.dest===i)sound(1010,.28)}
function say(msg,who='AgentFlows / Диспетчер'){s.msg=msg;$('msg').innerHTML='<small>'+who+'</small>'+msg}
function select(i){if(i!==s.cam)s.exposed=0;s.cam=i;s.zoom=1;s.noise=.18;clip('switch',.22,.93+Math.random()*.15);ui();draw()}
const script=[
 [2,0,'Илья оставил на складе посылку. Сверь её с накладной.'],
 [1,1,'Тянет холодом. Проверь, всё ли закрыто.'],
 [8,9,'Слышишь треск? Откуда он?'],
 [6,1,'Сработал датчик на погрузочной рампе.'],
 [4,8,'Температура резко выросла. Найди источник.'],
 [5,3,'Пропуск Ильи отметился на линии. Но его пропуск лежит перед тобой.'],
 [7,4,'Две метки с одним номером. Они стоят рядом.'],
 [2,6,'Посылка то есть, то нет. Посмотри на склад несколько секунд.'],
 [0,7,'«Не ходи за мной». Кто оставил дорожку на полу?'],
 [9,3,'Он поднялся на этаж. С тех пор ступени не скрипят.'],
 [3,5,'На мониторе чужое помещение. Сверь номер камеры и название.'],
 [11,1,'Дверь 22 открыта более 300 секунд. За ней должен быть выход.'],
 [8,2,'Кто-то перерезал кабель. Найди мёртвый канал.'],
 [3,3,'«Я почти дошёл. Ты ведь откроешь?»'],
 [10,10,'На посту двое. Который из них ты?'],
 [7,4,'Они надели одинаковую форму. Самое время сверить запись.'],
 [9,3,'Он снова на лестнице. На этот раз смотрит прямо в объектив.'],
 [10,10,'Последняя запись. За твоим плечом кто-то читает этот текст.']
]
function nextEvent(){
 s.radio=null;let r=s.round++,[i,k,msg]=script[r]
 if(r===12)i=rand(10)
 if(r===10)i=[8,4,0][rand(3)]
 const group=[i]
 while(group.length<(r===0?1:r<5?3:4)){let j=rand(12);if(!group.includes(j))group.push(j)}
 if([5,9,13,16].includes(r))clip('walk',.39,r===16?1.18:.91);if([6,8,15].includes(r))clip('laugh',r===8?.28:.19,r===15?.81:1);if([2,10,12].includes(r))clip('hiss',.25);if(r===14)speak('look');s.ev={i,k,group,start:s.t,limit:s.t+(r<5?18:16),delay:6+rand(5),r}
 s.next=s.coach?1+21.15*(s.round-1):20*s.round;sound(890,.3,.11);if(r>=5)sound(98,2,.19,'triangle',31)
 say(msg,r>=12?'Локальный журнал':r>=5?'Канал Ильи / 05:59':'AgentFlows Vision / Симуляция')
 if(r===1&&s.coach)lesson(5)
 if([14,17].includes(r)){select(i);s.glitch=.25;knock()}
}
const clues={5:lines.t5,8:lines.t8,14:lines.t14}
function record(r){
 if(!clues[r])return
 if(s.tapes.includes(r))return;s.tapes.push(r);clip('hiss',.12)
 modal('Кассета Ильи / '+s.tapes.length+' из 3','Запись '+([5,8,14].indexOf(r)+1),'«'+clues[r]+'»',[['Сохранить фрагмент',resume,true]]);narrate('t'+r)
}
function story(){
 for(const [t,id] of [[48,0],[106,1],[176,2],[223,3],[266,4],[322,5]]){
 if(s.t<t||s.done.has(id)||s.attack)continue
 s.done.add(id);s.glitch=.22;sound(130,1,.16,'triangle',46)
 if(id===0||id===3){
 const seq=Array.from({length:3},()=>rand(4)+1);let index=0
 function panel(){modal('Резервное питание / '+(index+1)+' из 3','Восстанови цепь','Нажми цифры по порядку, чтобы вернуть 8% заряда.<br><br><b style="font:24px monospace">'+seq.map((n,j)=>j<index?'✓':n).join(' · ')+'</b>',[1,2,3,4].map(n=>[''+n,()=>{if(n!==seq[index]){say('Цепь разомкнута. Заряд без изменений.');sound(120);resume();return}sound(600+index*90);if(++index<3)panel();else{s.energy=Math.min(100,s.energy+8);say('Цепь восстановлена. Резерв подключён.');resume()}}]))}
 panel()
 }else if(id===1){
 modal('Входящий вызов / Илья','«Ты меня видишь?»',lines.call,[['Отключить',()=>{s.call=false;s.scan+=10;resume();say('Линия отключена. Скан +10 секунд.')}],['Слушать',()=>{s.call=true;resume();speak("hint");say('«Запиши человека, следы и двоих на посту. Это доказательства».','Илья')} ,true]]);narrate('call')
 }else if(id===2){
 modal('Архив поста / 05:59','Кто-то правил журнал',lines.log,[['Вернуться к пульту',resume,true]]);narrate('log')
 }else if(id===4){
 modal('Сбой видеосвязи','Тебя слышно',lines.mic,[['Вернуться',()=>{s.light=false;s.task=s.t+9;resume()},true]]);narrate('mic')
 }else{
 modal('Архив / '+s.tapes.length+' из 3','Куда отправить запись?',lines.choice,[['Стереть',()=>{s.choice='erase';resume()}],['В диспетчерскую',()=>{s.choice='send';resume()},true]]);narrate('choice')
 }
 return
 }
}
function matches(){let e=s.ev;return e&&(e.i===s.cam)}
function resolve(k){
 let e=s.ev
 if(s.lesson===2&&k!==0){guide();return}
 if(!e||!matches()||e.k!==k){s.errors++;s.score=Math.max(0,s.score-50);s.energy-=3;sound(160,.52);say('Не подтверждено. −3% заряда. Проверь тип события.');return}
 let first=e.r<5&&s.t-e.start<e.delay
 s.lastReport=s.t;s.score+=100;s.hit++;if(first)s.fast++;else if(e.r<5)s.ai++
 s.ev=null;s.see=false;sound(550,.3,.14,'sine',880)
 say('Отчёт принят. +100 ₽. '+(e.r<5?(first?'Ты быстрее Vision.':'Vision уже заметил событие.'):e.r===14?'На записи ты не один.':'Продолжай наблюдение.'))
}
$('report').onclick=()=>{
 if(!playing||s.lesson&&s.lesson!==2)return
 if(s.radio&&s.radio.dest!==s.cam){let low=Math.floor(s.radio.dest/4)*4;choose(s.cam<low||s.cam>=low+3?low:s.cam+1);return}
 if(s.radio&&s.radio.dest===s.cam){s.energy=Math.min(100,s.energy+2);s.radio=null;let q=['radio','radio2','radio3','radio4'][rand(4)];speak(q);say(lines[q],'Радио · +2%');ui();return}
 if(!s.ev){if(s.attack||s.task)return;say(s.radio?'Сигнал слабый. Переключай камеры, пока не увидишь волну.':'Сейчас всё тихо. Следи за красными точками.');return}
 const e=s.ev, guided=s.lesson===2
 let choices=guided?[0,1]:[e.k]
 while(!guided&&choices.length<6){let v=rand(kinds.length);if(!choices.includes(v))choices.push(v)}
 choices.sort((a,b)=>a-b)
 modal('CAM '+num(s.cam)+' / '+names[s.cam],'Что ты заметил?',guided?'Выбери «Коробка». Ошибки в обучении бесплатны.':'Выбери событие на открытой камере.',[...choices.map(k=>[kinds[k],()=>{
 let ok=matches()&&e.k===k;resolve(k);resume()
 if(guided&&ok){lesson(3);knock()}else if(ok)record(e.r)
 },guided&&k===0]),['Отмена',resume]])
}
$('screen').onclick=()=>{if(s.lesson)return;s.zoom=s.zoom===1?1.65:1;sound();ui();draw()}
$('lamp').onclick=()=>{if(s.lesson)return;s.light=!s.light;sound(480);if(s.task){s.task=0;say('Микрофон отключён. Ты снова слышишь только себя.')}ui()}
$('door').onclick=()=>{if(s.lesson&&![3,4].includes(s.lesson))return;s.lock=!s.lock;clip('latch',.4);if(s.lesson===3)lesson(4);else if(s.lesson===4){lesson(0);s.next=1;say('Молодец. Ищи события на отмеченных камерах.')}ui()}
$('vision').onclick=()=>{if(s.lesson&&s.lesson!==5)return;if(s.scan>0&&s.t<240){s.see=!s.see;sound(1100);if(s.lesson===5){lesson(0);speak('cold');say('Открой 02 «Холод». Сообщи о двери. Дальше ищи события по красным точкам.')}ui()}}
document.onkeydown=e=>{if(!playing||e.repeat)return;if(e.code==='Escape')$('pause').click();if(e.code==='Space'){e.preventDefault();$('report').click()}if(e.code==='ArrowRight'||e.code==='ArrowLeft')choose((s.cam+(e.code==='ArrowRight'?1:11))%12)}
function finish(why){
 let win=!why,perfect=win&&s.tapes.length===3&&s.choice==='send'
 let t=why==='power'?'Тишина':why?'Пост занят':perfect?'Свидетель':s.choice==='erase'?'Свободен':'Вторая смена'
 playing=false
 silence()
 if(!win){s.scare=true;s.noise=0;scare();draw()}else clip('latch',.32)
 const id=why==='power'?'end0':why?'end1':perfect?'end2':s.choice==='erase'?'end3':'end4'
 setTimeout(()=>{
 modal('AgentFlows / '+$('clock').textContent,t,lines[id]+'<br><br>Кассета '+s.tapes.length+' / 3 · Отчёты '+s.hit+' / 18 · Ошибки '+s.errors+'<br>Ты '+s.fast+' : '+s.ai+' Vision · '+s.score+' ₽<br><br><a href="https://t.me/agentflows_ai" target="_blank" rel="noopener">Telegram AgentFlows ↗</a>',[['В меню',home],['Ещё смена',brief],['После титров →',epilogue,true]])
 narrate(id)
 },win?300:1150)
}
function epilogue(){
 modal('Архив / 30 дней спустя','Камера 22',lines.post.replace('Эйджент Флоус','AgentFlows')+'<br><br><a href="https://t.me/agentflows_ai" target="_blank" rel="noopener">Следить за продолжением в Telegram ↗</a><br><br><a href="https://agentflows.ru" target="_blank" rel="noopener">AgentFlows · Видеоаналитика ↗</a>',[['В меню',home],['Ещё смена',brief,true]])
 narrate('post',()=>clip('laugh',.2,.89))
}
const attacks=[154,234,292,350]
function tick(dt){
 s.noise-=dt;s.glitch-=dt;s.flash-=dt
 if(s.lesson)return
 s.t+=dt
 if(s.attack&&Math.floor(s.t)!==Math.floor(s.t-dt))clip('pulse',.29,1.08)
 if(s.ev&&s.ev.k===3&&matches()&&s.exposed>3&&!s.ev.warn){s.ev.warn=true;clip('pulse',.49)}
 if(s.t>=204&&!s.done.has('freeze')&&!s.attack){
  s.done.add('freeze');s.glitch=.5;clip('hiss',.3)
  modal('Запись 05:59 / рассинхронизация','Кто из них копия?','Две камеры записали один жест. Слева человек поднял руку в 05:59:03, справа — в 05:59:04. Илья говорил, что копия отстаёт на секунду. Отметь её, чтобы восстановить потерянный фрагмент.',[['Слева',()=>{resume();scare();say('Ошибся. Копия всегда запаздывает.')}],['Справа',()=>{resume();const missing=[5,8].find(k=>!s.tapes.includes(k));if(missing)record(missing);else{s.energy=Math.min(100,s.energy+6);say('Копия найдена. Резерв +6%.')}}]])
  return
 }
 if(!s.ev&&!s.attack&&s.next-s.t>4&&s.t-s.lastReport>2&&s.round<18&&s.t>3&&!s.done.has('echo'+s.round)){
 s.done.add('echo'+s.round)
 if(s.round>4){
 const echo=['«Ты слышишь меня?»','Кто-то дышит рядом с микрофоном.','«Не оставляй меня на плёнке».','Один удар по стеклу. Потом второй.','«Ты тоже видишь красную лампу?»','По лестнице скребут ботинки.','«Если я здесь, то кто дома?»','Слышно, как перематывается кассета.','На линии кто-то шепчет твоё имя.','«Он умеет говорить моим голосом».','Микрофон ловит два сердцебиения.','«Тебя уже ждут на проходной».','«Я стою прямо за тобой».'][s.round-5]
 s.glitch=.2;sound(76,1.2,.22,'triangle',32);say(echo,s.call?'Илья':'Помехи / линия 22')
 }
 }
 if(!s.ev&&!s.attack&&!s.task&&s.round<18&&s.next-s.t>=6&&s.t-s.lastReport>4&&!s.done.has('radio'+s.round)){
 s.done.add('radio'+s.round);let dest=(s.cam+1+rand(11))%12;s.radio={dest,end:s.next-.5}
 say('Ищи источник в секторе '+['01–04','05–08','09–22'][Math.floor(dest/4)]+'. На канале с волной нажми «Принять».','Радиопоиск · бонус +2%')
}
if(s.radio&&(s.t>=s.radio.end||s.attack))s.radio=null
if(s.task&&s.t>=s.task){s.task=0;s.energy-=8;scare();say('Передача завершена. Потеряно 8% заряда.')}
 if(s.ev&&matches()&&s.ev.k===3&&!s.light){
 s.exposed+=dt;if(s.exposed>=5){scare();s.exposed=0}
 }else s.exposed=0
 if(s.t>95&&rand(330)===0){s.glitch=.12;clip('switch',.15)}
 s.energy-=dt*(.126+(s.lock? .62:0)+(s.light?.36:0)+(s.see?.16:0))
 if(s.energy<=0){s.energy=0;ui();finish('power');return}
 if(s.see){s.scan=Math.max(0,s.scan-dt);if(!s.scan)s.see=false}
 if(s.t>=240&&!s.off){s.off=true;clip('hiss',.23);speak('lost');s.see=false;s.noise=.7;say('Vision отключён. Остались локальные датчики.','Ошибка сети');sound(710,1,.15,'triangle',50)}
 if(s.ev&&s.t>=s.ev.limit){let e=s.ev;s.miss++;if(e.r<5)s.ai++;s.ev=null;s.see=false;say('Пропуск · CAM '+num(e.i)+' / '+kinds[e.k]+'.');sound(120,.6)}
 if(s.t>=s.next&&s.round<18)nextEvent()
 let a=attacks[s.blocks]
 if(s.t>=a-8&&!s.attack){s.attack=a;s.radio=null;knock();speak('lock');say('Стук в дверь. Запри пост до отбоя!','Тревога / Пост')}
 if(s.attack&&s.t>=a){if(!s.lock){finish('entry');return}s.blocks++;s.attack=0;speak('clear');say('Отбой. Открой замок, чтобы сберечь заряд.');sound(80,1)}
 if(s.t>=(s.coach?83:98.5)&&!s.duel){s.duel=true;say('Ты '+s.fast+' : '+s.ai+' Vision. В журнале шестая запись. Её оставил ты?','Дуэль завершена')}
 if(s.t<360&&playing)story()
 if(s.t>=360){s.t=360;ui();finish();return}
 if(s.t>90&&Math.floor(s.t/37)!==Math.floor((s.t-dt)/37))clip('walk',.14,.86)
}
function ui(){
 $('clock').textContent=pad(Math.floor(s.t/60))+':'+pad(Math.floor(s.t%60))
 $('stat').textContent='⚡ '+Math.ceil(s.energy)+'% · '+s.score+' ₽'
 $('bar').style.width=s.energy+'%';$('bar').style.background=s.energy<24?'var(--red)':'var(--mint)'
 $('label').textContent='CAM '+num(s.cam)+' / '+names[s.cam]
 $('zoom').textContent=s.zoom===1?'＋ 1×':'− 1.65×'
 let e=s.ev
 Array.from($('cams').children).forEach((b,i)=>b.className=(s.lesson===1&&i===2?'guide ':'')+(i===s.cam?'sel ':'')+(e&&(s.see?e.i===i:e.group.includes(i))?'ping':''))
 $('alert').textContent=s.attack?(s.lock?'Заперто · ':'ЗАПРИ ПОСТ · ')+Math.ceil(s.attack-s.t)+' с':e?(s.see?'CAM '+num(e.i):e.r<5&&s.t-e.start>=e.delay?'Vision ✓':'Поиск')+' · '+Math.ceil(e.limit-s.t)+' с':'Эфир чист'
 $('vision').textContent=s.off?'Нет сети':'Скан '+Math.ceil(s.scan)+' с';$('vision').disabled=s.off||!s.scan
 $('door').textContent=s.lock?'Отпереть':'Запереть';$('lamp').textContent=s.light?'Свет вкл.':'Свет'
 for(let [id,v] of [['door',s.lock],['lamp',s.light],['vision',s.see]])$(id).className=v?'on':''
 $('report').textContent=s.radio&&s.radio.dest===s.cam?'Принять сигнал':s.radio?'Искать сигнал':'Сообщить о событии'
 if(s.radio){$('alert').textContent='Радио '+['01–04','05–08','09–22'][Math.floor(s.radio.dest/4)]+' · '+Math.ceil(s.radio.end-s.t)+' с'}
 $('tape').textContent='▣ '+s.tapes.length+'/3'
 if(s.task)$('alert').textContent='СВЕТ · '+Math.ceil(s.task-s.t)+' с'
 if(s.lesson)$('alert').textContent='Обучение'
 $('screen').classList.toggle('danger',!!s.attack)
 $('door').style.background=s.attack&&!s.lock?'#b82e18':''
}
const c=$('feed').getContext('2d'),g=$('grain').getContext('2d'),pixels=g.createImageData(180,120)
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function draw(){
 let e=s.ev,hit=matches(),i=s.cam,t=s.t,k=hit?e.k:-1,age=hit?t-e.start:0
 for(let j=0;j<pixels.data.length;j+=4){let n=rand(255);pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=n;pixels.data[j+3]=255}
 g.putImageData(pixels,0,0);$('grain').style.opacity=s.noise>0||k===2?.77:.095
 c.save();box(0,0,768,512,'#030605');c.translate(384,256);c.scale(s.zoom,s.zoom);c.translate(-384,-256)
 let pic=hit?scenes[i]:pics[i]
 if(k===5)pic=pics[3]
 if(k===6&&age%4>1.8)pic=pics[i]
 if(k===2)pic=pics[i]
 if(pic.naturalWidth)c.drawImage(pic,0,0,768,512)
 if(k===2){box(0,0,768,512,'black');c.font='bold 34px monospace';c.fillStyle='white';c.fillText('НЕТ СИГНАЛА',267,261)}
 if(k===5){c.fillStyle='#cee8da';c.font='bold 42px monospace';c.fillText('CAM 00 / ???',233,262);box(0,299,768,23,'#000b')}
 if(hit&&s.see){c.strokeStyle='#89ffbe';c.lineWidth=3;c.strokeRect(182,86,410,323);box(182,64,200,22,'#95ffd4');c.font='bold 17px monospace';c.fillStyle='#000';c.fillText(kinds[k],190,81)}
 if(hit&&[1,8,9].includes(k)){
 let a=k===8?189:k===9?538:365,b=k===8?225:k===9?204:280
 let glow=c.createRadialGradient(a,b,0,a,b,240);glow.addColorStop(0,k===8?'#ff6000':k===9?'#9aefff':i===11?'#ff2510':'#bdeeff');glow.addColorStop(1,'#0000')
 c.globalAlpha=.12+Math.random()*.22;c.globalCompositeOperation='screen';box(0,0,768,512,glow);c.globalAlpha=1;c.globalCompositeOperation='source-over'
 for(let j=0;j<20;j++){let v=(t*.45+j*.137)%1;let x=a+Math.sin(j*79)*v*126,y=b+(k===1?1:-1)*145*v;box(x,y,2,3,k===8?'#ffbd7099':'#c7ffff66')}
 }
 c.restore()
 if(s.radio&&s.radio.dest===i){box(85,201,595,110,'#00150bc9');for(let j=0;j<93;j++){let v=4+Math.abs(Math.sin(j*.6+t*4)*Math.cos(j*.15-t))*43;box(104+j*6,256-v,3,v*2,'#83ffd1')}}
 if(s.attack)box(0,0,768,512,'rgba(215,20,8,'+(.11+.06*Math.sin(t*5))+')')
 if(s.glitch>0&&s.flash<=0)for(let j=0;j<7;j++){let y=rand(455);c.drawImage(c.canvas,0,y,768,44,rand(90)-45,y,768,44)}
 if((s.scare||s.flash>0)&&face.naturalWidth){c.drawImage(face,0,0,768,512);$('grain').style.opacity=.21;for(let j=0;j<9;j++){let y=rand(484);c.drawImage(c.canvas,0,y,768,15,rand(96)-48,y,768,15)}}
 let shade=c.createRadialGradient(384,256,90,384,256,500);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#000b');box(0,0,768,512,shade)
 $('feed').style.filter='brightness('+((s.light?1.65:1.04)-(t>120&&!s.light?.19:0)+.025*Math.sin(t*38))+')'
}
const wave=new Uint8Array(256)
function loop(now){
 if(scope&&frame++%4===0){
 scope.getByteTimeDomainData(wave)
 let peak=Math.max(...wave)-128
 $('sound').firstElementChild.style.transform='scaleY('+(mute?.22:Math.min(1.3,.28+peak/48))+')'
 if(!$('replay').hidden){
 let label=mute?'Включить звук и слушать':voice?'▶ Воспроизведение · с начала':bankReady&&!window.tapeLoaded?'Загрузка озвучки…':'↻ Слушать ещё раз'
 if($('replay').textContent!==label)$('replay').textContent=label
 $('replay').style.boxShadow='inset 0 -3px rgba(146,243,210,'+Math.min(1,peak/65)+')'
 }
 }
if(playing&&now-last>=65){let dt=Math.min(.35,(now-last)/1000);last=now;tick(dt);if(playing){ui();draw()}}requestAnimationFrame(loop)}
requestAnimationFrame(loop)

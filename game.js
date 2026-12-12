'use strict'
const $=id=>document.getElementById(id), pad=n=>String(n).padStart(2,'0'),rand=n=>Math.floor(Math.random()*n)
const names=['Кухня','Холод','Склад','Коридор','Пекарня','Фасовка','Погрузка','Шкафчики','Щитовая','Лестница','Пост','Камера 22'],num=i=>i===11?'22':pad(i+1)
const kinds=['Коробка','Дверь / ворота','Нет сигнала','Человек','Двойник','Подмена','Пропажа','Следы','Пожар','Искры','Двое на посту']
const loadImage=url=>{const im=new Image;im.src=url;return im}
const scenes=names.map((n,i)=>loadImage(['443e','ddfa','d2fd'][i>>2]+'-'+i%4+'.webp')),face=loadImage('end.webp')
const pics=names.map((n,i)=>{let im=new Image;im.src=['43b','bfa','6f0'][i>>2]+'-'+i%4+'.webp';let b=document.createElement('button');b.innerHTML=num(i)+'<span>'+n+'</span>';b.style.backgroundImage='linear-gradient(#0003,#020605dd),url('+im.src+')';b.onclick=()=>choose(i);$('cams').append(b);return im})
let ac,bus,mute=false,s,playing=false,last=0,frame=0
function audio(){
 try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.connect(ac.destination)
 for(let f of [49,49.34,98.2]){let o=ac.createOscillator(),g=ac.createGain();g.gain.value=.032;o.frequency.value=f;o.connect(g).connect(bus);o.start()}}
 ac.resume();bus.gain.value=mute?0:.65}catch{}
}
function sound(f=380,d=.1,v=.13,type='sine',end=f*.65,delay=0){
 if(!bus||mute)return
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d)
}
function knock(){for(let i=0;i<3;i++)sound(145,.42,.45,'triangle',35,i*.32)}
$('sound').onclick=()=>{mute=!mute;$('sound').lastElementChild.textContent=mute?'Звук выкл.':'Звук вкл.';audio();sound()}
function modal(k,t,d,opts){
 playing=false;$('shade').hidden=false;$('kicker').textContent=k;$('title').textContent=t;$('desc').innerHTML=d;$('opts').replaceChildren()
 for(let [name,fn,primary] of opts){let b=document.createElement('button');b.textContent=name;if(primary)b.className='primary';b.onclick=()=>{$('shade').hidden=true;fn()};$('opts').append(b)}
}
const rules='До 06:00 отмечай события. Красная точка сужает поиск до нескольких камер. Открой нужную и нажми «Сообщить». За верный отчёт +100 ₽, за ошибку −50 ₽ и −3% заряда.<br><br>Скан укажет камеру. Свет проявит тени. Если услышишь стук или увидишь предупреждение, запри пост до отбоя. Затем открой замок для экономии.<br><br>Касание кадра — зум. На ПК работают стрелки, пробел и Esc. В игре есть резкие звуки.'
$('help').onclick=()=>modal('AgentFlows / Night Shift','Памятка оператора',rules,[['Назад',home],['Начать смену',brief,true]])
function home(){playing=false;$('game').hidden=true;$('home').hidden=false;$('home').firstElementChild.append($('sound'));if(bus)bus.gain.value=0}
function resume(){audio();last=performance.now();playing=true;ui()}
$('pause').onclick=()=>{if(!playing)return;if(bus)bus.gain.value=0;modal('Смена приостановлена','Пауза',rules,[['Выйти',home],['Продолжить',resume,true]])}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)$('pause').click();ac?.suspend()}else if(playing)audio()})
function brief(){
 audio();sound(160,1,.1)
 modal('Объект 22 / 23:59','Пропавший сменщик','Вчера в 05:59 оператор Илья исчез. На столе осталась кассета с твоим именем.<br><br>«Если услышишь мой голос за дверью, проверь камеры. Я ещё здесь».<br><br>Собери три фрагмента записи и доживи до 06:00. В игре есть резкие звуки и пугающие сцены.',[['Без подсказок',()=>start(false)],['С обучением',()=>start(true),true]])
}
function start(coach=true){
 $('home').hidden=true;$('game').hidden=false;$('pause').before($('sound'))
 s={t:0,cam:0,energy:100,scan:30,score:0,hit:0,ai:0,fast:0,miss:0,errors:0,round:0,next:0,zoom:1,attack:0,blocks:0,lock:false,light:false,see:false,noise:0,msg:'',exposed:0,coach,lesson:coach?1:0,tapes:[],choice:null,mem:[],done:new Set(),glitch:0,flash:0}
 resume();select(0);nextEvent();sound(640,.6);guide()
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
function lesson(n){s.lesson=n;guide()}
function choose(i){if(s.lesson&&s.lesson!==1&&s.lesson!==2)return;if(s.lesson&&i!==2)return;select(i);if(s.lesson===1)lesson(2);if(s.radio?.dest===i)sound(1010,.28)}
function say(msg,who='AgentFlows / Диспетчер'){s.msg=msg;$('msg').innerHTML='<small>'+who+'</small>'+msg}
function select(i){s.cam=i;s.zoom=1;s.noise=.18;sound(260,.09,.09,'sawtooth');ui();draw()}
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
 s.ev={i,k,group,start:s.t,limit:s.t+(r<5?18:16),delay:6+rand(5),r}
 s.next=s.coach?1+21.15*(s.round-1):20*s.round;sound(890,.3,.11);if(r>=5)sound(98,2,.19,'triangle',31)
 say(msg,r>=12?'Локальный журнал':r>=5?'Канал Ильи / 05:59':'AgentFlows Vision / Симуляция')
 if(r===1&&s.coach)lesson(5)
 if([14,17].includes(r)){select(i);s.glitch=.25;knock()}
}
const clues={5:'Я запер его в морозилке. Через минуту увидел себя у конвейера.',8:'У копии нет следов. Мои ведут от кухни к двери 22.',14:'Он повторяет всё с задержкой в одну секунду. Отправь плёнку до шести.'}
function record(r){
 if(!clues[r])return
 s.tapes.push(r);sound(430,.5)
 modal('Кассета Ильи / '+s.tapes.length+' из 3','Запись '+([5,8,14].indexOf(r)+1),'«'+clues[r]+'»',[['Сохранить фрагмент',resume,true]])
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
 modal('Входящий вызов / Илья','«Ты меня видишь?»','Из трубки слышно твоё дыхание. За ним — голос Ильи. «Я могу подсказать тебе путь. Только оставь линию открытой».',[['Отключить',()=>{s.call=false;s.scan+=10;resume();say('Линия отключена. Скан +10 секунд.')}],['Слушать',()=>{s.call=true;resume();say('«Запиши человека, следы и двоих на посту. Это доказательства».','Илья')} ,true]])
 }else if(id===2){
 modal('Архив поста / 05:59','Кто-то правил журнал','В журнале есть завтрашняя смена. Её уже подписали твоим именем. Включи свет на камере с лестницей, если он начнёт приближаться.',[['Вернуться к пульту',resume,true]])
 }else if(id===4){
 modal('Сбой видеосвязи','Тебя слышно','Микрофон поста включился сам. Из динамика доносится обратный отсчёт. Нажми «Свет», чтобы прервать передачу за 9 секунд.',[['Вернуться',()=>{s.light=false;s.task=s.t+9;resume()},true]])
 }else{
 modal('Архив / '+s.tapes.length+' из 3','Куда отправить запись?','На экране два адреса. Диспетчерская просит оригинал. Илья просит стереть всё, пока он ещё может уйти.',[['Стереть',()=>{s.choice='erase';resume()}],['В диспетчерскую',()=>{s.choice='send';resume()},true]])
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
 if(s.radio&&s.radio.dest===s.cam){s.energy=Math.min(100,s.energy+2);s.radio=null;sound(660,.36);say(['«Он боится света».','«Плёнку можно собрать из трёх записей».','«Не оставляй замок под током».','«Следы, человек и двое на посту».'][rand(4)],'Радио · +2%');ui();return}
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
$('door').onclick=()=>{if(s.lesson&&![3,4].includes(s.lesson))return;s.lock=!s.lock;sound(180,.18,.29,'triangle',43);if(s.lesson===3)lesson(4);else if(s.lesson===4){lesson(0);s.next=1;say('Молодец. Ищи события на отмеченных камерах.')}ui()}
$('vision').onclick=()=>{if(s.lesson&&s.lesson!==5)return;if(s.scan>0&&s.t<240){s.see=!s.see;sound(1100);if(s.lesson===5){lesson(0);say('Открой 02 «Холод». Сообщи о двери. Дальше ищи события по красным точкам.')}ui()}}
document.onkeydown=e=>{if(!playing||e.repeat)return;if(e.code==='Escape')$('pause').click();if(e.code==='Space'){e.preventDefault();$('report').click()}if(e.code==='ArrowRight'||e.code==='ArrowLeft')choose((s.cam+(e.code==='ArrowRight'?1:11))%12)}
function finish(why){
 let win=!why,perfect=win&&s.tapes.length===3&&s.choice==='send'
 let t=why==='power'?'Тишина':why?'Пост занят':perfect?'Свидетель':s.choice==='erase'?'Свободен':'Вторая смена'
 playing=false
 if(!win){s.scare=true;s.noise=0;draw();sound(330,1.8,.29,'sawtooth',28);knock()}else sound(440,1,.17,'sine',880)
 let msg=why==='power'?'Аккумулятор разряжен. Из темноты слышно, как кто-то подвигает второй стул.':why?'Замок остался открыт. На утренней записи ты всё ещё сидишь за пультом. Только теперь у тебя чужое лицо.':perfect?'Архив ушёл на внешний сервер. На последнем кадре ты выходишь один. Дверь №22 впервые закрыта.':s.choice==='erase'?'Плёнка стёрта. Илья выходит из ворот. На улице он поворачивается к камере. У него твоё лицо.':'Ты дожил до рассвета. На проходной тебе выдали ещё один пропуск. На нём твоя фотография и завтрашняя дата.'
 setTimeout(()=>{if(bus)bus.gain.value=0;modal('AgentFlows / '+$('clock').textContent,t,msg+'<br><br>Кассета: '+s.tapes.length+' / 3 · Отчёты: '+s.hit+' / 18 · Ошибки: '+s.errors+'<br>Ты '+s.fast+' : '+s.ai+' Vision (игровая дуэль)<br>Заработано: '+s.score+' ₽',[['В меню',home],['Ещё смена',brief,true]])},win?300:1150)
}
const attacks=[154,234,292,350]
function tick(dt){
 s.noise-=dt;s.glitch-=dt;s.flash-=dt
 if(s.lesson)return
 s.t+=dt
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
if(s.task&&s.t>=s.task){s.task=0;s.energy-=8;s.flash=.65;say('Передача завершена. Потеряно 8% заряда.')}
 if(s.ev&&matches()&&s.ev.k===3&&!s.light){
 s.exposed+=dt;if(s.exposed>=5){s.flash=.6;s.exposed=0;sound(210,.55,.16,'sawtooth',35)}
 }else s.exposed=0
 if(s.t>95&&rand(330)===0)s.glitch=.12
 s.energy-=dt*(.126+(s.lock? .62:0)+(s.light?.36:0)+(s.see?.16:0))
 if(s.energy<=0){s.energy=0;ui();finish('power');return}
 if(s.see){s.scan=Math.max(0,s.scan-dt);if(!s.scan)s.see=false}
 if(s.t>=240&&!s.off){s.off=true;s.see=false;s.noise=.7;say('Vision отключён. Остались локальные датчики.','Ошибка сети');sound(710,1,.15,'triangle',50)}
 if(s.ev&&s.t>=s.ev.limit){let e=s.ev;s.miss++;if(e.r<5)s.ai++;s.ev=null;s.see=false;say('Пропуск · CAM '+num(e.i)+' / '+kinds[e.k]+'.');sound(120,.6)}
 if(s.t>=s.next&&s.round<18)nextEvent()
 let a=attacks[s.blocks]
 if(s.t>=a-8&&!s.attack){s.attack=a;s.radio=null;knock();say('Стук в дверь. Запри пост до отбоя!','Тревога / Пост')}
 if(s.attack&&s.t>=a){if(!s.lock){finish('entry');return}s.blocks++;s.attack=0;say('Отбой. Открой замок, чтобы сберечь заряд.');sound(80,1)}
 if(s.t>=(s.coach?83:98.5)&&!s.duel){s.duel=true;say('Ты '+s.fast+' : '+s.ai+' Vision. В журнале шестая запись. Её оставил ты?','Дуэль завершена')}
 if(s.t<360)story()
 if(s.t>=360){s.t=360;ui();finish();return}
 if(Math.floor(s.t/4)!==Math.floor((s.t-dt)/4))sound(50+rand(25),2,.09,'triangle',39)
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
 if(s.glitch>0)for(let j=0;j<7;j++){let y=rand(455);c.drawImage(c.canvas,0,y,768,44,rand(90)-45,y,768,44)}
 if((s.scare||s.flash>0)&&face.naturalWidth){c.drawImage(face,0,0,768,512);$('grain').style.opacity=.08}
 let shade=c.createRadialGradient(384,256,90,384,256,500);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#000b');box(0,0,768,512,shade)
 $('feed').style.filter='brightness('+((s.light?1.65:1.04)-(t>120&&!s.light?.19:0)+.025*Math.sin(t*38))+')'
}
function loop(now){if(playing&&now-last>=65){let dt=Math.min(.35,(now-last)/1000);last=now;tick(dt);if(playing){ui();draw()}}requestAnimationFrame(loop)}
requestAnimationFrame(loop)

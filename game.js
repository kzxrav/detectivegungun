const $=id=>document.getElementById(id), box=$('panel'), key='gungunTulipsV1', names=['The office','Last Light Café','Fern & Finch','The evidence board','Room 28','The missing tulips'];
let state={room:0,step:0,items:[],notes:[],asked:{},hints:0},playing=false,action,walkX=165,aim=165,face=1,audio,music,muted=false;
try{let v=JSON.parse(localStorage.getItem(key));if(v)state=v}catch{}
const tasks=[
['Open the envelope on your desk.','Look near the green lamp.','Select Envelope.'],
['Find a way to read the invisible ink.','Try the drawers on the left.','Take the lens and examine the envelope again.'],
['Read the hidden message on the envelope.','Use the magnifier near the bottom right.','Hold it over the lower right corner of the paper.'],
['Decode the address on the envelope.','Move every letter back one.','MBTU MJHIU becomes LAST LIGHT.'],
['Question Mira about the collection.','Use the map to reach the café.','Ask the barista both questions.'],
['Find the matching till receipt.','Compare Mira’s testimony with the till.','Only ticket 17 has coffee and chocolate after 5:10.'],
['Reconstruct the café timeline at the window table.','The handover came four minutes after payment.','Arrange payment, handover, tram, phone call.'],
['Ask the florist about the delivery.','Travel to Fern & Finch.','Ask Leela about both the order and the change.'],
['Restore the torn dispatch slip.','Match the torn edge symbols, starting with START.','The order is 17, tulips, diversion, 28.'],
['Identify the bouquet in the flower ledger.','Check the flower buckets. The stems are counted in the notebook.','Use the row with five tulips, two lilies and three roses.'],
['Connect the facts on the office board.','Travel to the evidence board. Match each item with its consequence.','Ticket proves payment, tram proves departure, slip proves destination, ledger proves authorisation.'],
['Interview the keeper outside Room 28.','Open the map and go to Room 28.','Ask about the duplicate and the seal.'],
['Identify the person who redirected the flowers.','Check who had the original brass key when the slip changed.','The assistant signed the order. Use the original key and matching seal as proof.'],
['Unlock the mechanical box at the door.','The flowers give the numbers. Read the order engraved on the box.','Set lilies, roses, tulips to 2, 3, 5.'],
['Knock on the crimson door.','Use the room key.','Choose Knock on Room 28.'],
['Read the letter beside the tulips.','Check the table.','Open the sealed letter.'],
['Case closed. You can revisit the letter and your notes.','Use the map to revisit any location.','The final letter is in the last room.']];
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}$('goal').textContent=tasks[state.step][0]}
function gain(note,item){if(note)state.notes.push(note);if(item)state.items.push(item);state.step++;state.hints=0;save();tone(540,.25)}
function show(title,body='',wide=false,by='GUNGUN'){box.className=wide?'wide':'';box.innerHTML='<button class="close" aria-label="Close">×</button><small>'+by+'</small><h2>'+title+'</h2><p>'+body+'</p><div id="ui"></div><p id="feedback" role="status"></p>';box.querySelector('button').onclick=()=>box.close();if(playing){let pause=btn('❚❚',pauseCase,box);pause.className='panelPause';pause.setAttribute('aria-label','Pause investigation')}if(!box.open)box.showModal();box.scrollTop=0}
function el(tag,cls='',parent=$('ui')){let n=document.createElement(tag);n.className=cls;parent.append(n);return n}
function btn(label,fn,parent=$('ui')){let b=el('button','',parent);b.textContent=label;b.onclick=()=>{tone(235,.06);fn(b)};return b}
function feedback(t){$('feedback').textContent=t;$('feedback').scrollIntoView({block:'nearest'})}
function result(note,item,room){gain(note,item);show('Noted.',note,false,'CASEBOOK');if(room!==undefined)btn('Go to '+names[room],()=>go(room));else btn('Continue',()=>box.close())}
function paper(t){el('div','paper').textContent=t}
function clue(){const u=tasks[state.step];show('A little help',u[0],false,'YOUR ASSISTANT');let n=Math.min(2,++state.hints);save();paper(u[n]);if(n<2)btn('A stronger hint',clue);btn('Back to the case',()=>box.close())}
function book(){show('Casebook',tasks[state.step][0],true,'INVENTORY & NOTES');paper(state.items.join('   /   ')||'Nothing collected yet.');state.notes.slice().reverse().forEach(n=>el('p').textContent='◆  '+n);btn('Read opening letter',()=>letter(false));btn('Restart case',restart)}
function restart(){show('Start over?','This clears the saved investigation on this device.');btn('Erase this case and restart',()=>{try{localStorage.removeItem(key)}catch{}location.reload()});btn('Keep playing',()=>box.close())}
function limit(){return state.step>=15?5:state.step>=11?4:state.step>=10?3:state.step>=7?2:state.step>=4?1:0}
function map(){show('Locations',tasks[state.step][0],true,'CITY MAP');let grid=el('div','grid');names.forEach((n,j)=>{let b=btn(j<=limit()?n:'Locked',()=>go(j),grid);b.disabled=j>limit();b.style.cssText='height:100px;text-shadow:0 1px 3px black;background:center/cover linear-gradient(#1117,#111a),center/cover url('+j+'.jpg)';if(b.disabled)b.style.filter='grayscale(1)'})}
function letter(first=true){if(first&&state.step===0)gain('An unsigned letter arrived at six. The wax bears a split star.','Brass key ✧');show('The missing tulips','Dear Detective Gungun,\n\nA bouquet of pink tulips never reached your office. Four people know why. One of them has given you a very misleading account.\n\nEnclosed is a key. I would have sent a more experienced investigator, but none of them were quite as funny.\n\nYours,\nThe anonymous assistant',false,'CONFIDENTIAL  /  6:00 PM');btn('Turn the envelope over',envelope)}
function envelope(){if(!state.step)return letter();if(state.step===1){show('A blank back','The paper has shallow impressions. I need the lens from the filing drawer.');return}
if(state.step===2){show('Invisible ink','Move the lens across the paper.');let p=el('div','paper');p.id='glass';p.innerHTML='To Detective Gungun<br>By hand only<span id="ink" hidden>−1 · MBTU MJHIU</span><div id="lens" style="left:20%;top:45%"></div>';let scan=e=>{let r=p.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;$('lens').style.left=x+'px';$('lens').style.top=y+'px';if(x>r.width*.52&&y>92&&state.step===2){$('ink').hidden=false;gain('Hidden ink reads −1 · MBTU MJHIU');btn('Decode the message',envelope)}};p.onpointermove=p.onpointerdown=scan;return}
show('The café cipher','Each letter was moved one place forward in the alphabet. Undo that shift.');paper('−1   MBTU MJHIU');if(state.step===3){let a=el('input');a.placeholder='Café name';a.setAttribute('aria-label','Café name');btn('Check address',()=>a.value.toUpperCase().replace(/[^A-Z]/g,'').replace(/CAFE$/,'')==='LASTLIGHT'?result('The envelope points to Last Light Café.','Café address',1):feedback('M becomes L. Try the next letter.'))}else btn('Visit Last Light Café',()=>go(1))}
function drawer(){if(state.step===1)return result('A reading lens in a velvet sleeve. Try it on the envelope.','Magnifier');show('Filing drawer',state.step?'An old photo tucked behind the files. On the back someone wrote “Ambience Mall. The first time.”':'A stack of unopened bills. The envelope on the desk looks much more interesting.')}
const interviews=[
['Mira','Barista','Who took the parcel?','A man with a brass key. A little star was cut into it. He paid for coffee and chocolate after 5:10. I handed him the flowers four minutes later.','Did he stay?','He caught the 5:20 tram. The florist rang two minutes after it left. I never touched her ledger.','Mira saw the star key. Coffee and chocolate after 5:10, handover four minutes later. Tram at 5:20, call two minutes later.'],
['Leela','Florist','What did you wrap?','Five pink tulips, two lilies and three roses. I added a little gypsophila because he knew she liked it.','Who changed the order?','I told the courier I changed it myself. That was a lie. The buyer used his seal at five past five. I was trying to keep his surprise safe.','Leela admits the buyer changed the route at 5:05. Five tulips, two lilies, three roses.'],
['Mrs Sen','Keeper','Why do you have a duplicate?','I cut it at 5:30, after the tram arrived. Mine has a circle. The original has a split star.','Who owned the original?','The anonymous assistant signed for it at four. I watched him stamp the order with the same star before leaving.','The keeper’s round duplicate was made at 5:30. The assistant held the split-star key from 4:00.']];
function talk(j,say){let [name,job,q,a,r,b,n]=interviews[j],step=[4,7,11][j];show(name,say||'What would you like to know, Detective?',false,job.toUpperCase());[q,r].forEach((question,k)=>btn((state.asked[j+'-'+k]?'✓ ':'')+question,()=>{state.asked[j+'-'+k]=1;save();if(state.step===step&&state.asked[j+'-0']&&state.asked[j+'-1'])gain(n);talk(j,k?b:a)}));if(state.step>step)btn('Finish interview',()=>box.close())}
function waitFor(step){if(state.step===step)return false;show(state.step>step?'Already filed':'Another lead first',state.step>step?'The evidence is in the casebook.':tasks[state.step][0]);btn('Open casebook',book);return true}
function till(){if(waitFor(5))return;show('Till roll','Which order did the collector pay for?');['12   5:08   Coffee + chocolate','17   5:14   Coffee + chocolate','19   5:16   Coffee + fries','21   5:23   Tea + chocolate'].forEach((n,j)=>btn(n,()=>j===1?result('Ticket 17. Coffee and chocolate paid at 5:14.','Till receipt 17'):feedback('Check the drink, the snack and the time in Mira’s statement.')))}
function sequence(title,desc,items,order,finish){show(title,desc,true);let sel=[],out=el('div','paper'),grid=el('div','grid');out.textContent='Choose the first piece.';items.forEach((n,j)=>btn(n,b=>{sel.push(j);b.disabled=true;out.textContent=sel.map(k=>items[k]).join('  /  ');if(sel.length===items.length){if(sel.join()==order.join())finish();else feedback('There’s a break in that sequence. Try rearranging the pieces.')}},grid));btn('Clear selection',()=>sequence(title,desc,items,order,finish))}
function timeline(){if(waitFor(6))return;sequence('Four minutes later','Put the events in time order. Payment was at 5:14. The tram left at 5:20.',['Tram departs','Florist calls','Customer pays','Bouquet collected'],[2,3,0,1],()=>result('5:14 payment, 5:18 collection, 5:20 departure, 5:22 call. The wrapping reads Fern & Finch.','Tram stub',2))}
function slip(){if(waitFor(8))return;sequence('Torn dispatch slip','Reassemble the slip by matching the symbols on its torn edges. Start at the left margin.',['◆  Diversion  ▲','▲  Room 28  END','START  17  ●','●  Pink tulips  ◆'],[2,3,0,1],()=>result('Order 17 was redirected to Room 28. The slip carries a split-star seal.','Dispatch slip'))}
function ledger(){if(waitFor(9))return;show('Flower ledger','Which entry matches Leela’s bouquet?');paper('TULIPS  /  LILIES  /  ROSES');['5   /   3   /   2','2   /   5   /   3','5   /   2   /   3'].forEach((n,j)=>btn(n,()=>j===2?result('The ledger requires the original buyer’s key to authorise a diversion. The box dial order is lilies, roses, tulips.','Flower ledger',3):feedback('The florist gave you the stem counts.')))}
function board(){if(waitFor(10))return;show('Follow the thread','Drag from each clue to its conclusion, or tap a clue and then a conclusion.',true);let grid=el('div','grid');grid.id='board';grid.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg>';let pick=null,matched=[],links=[2,0,3,1],nodes=[];function choose(j){if(matched.includes(j))return;nodes.forEach(n=>n.classList.remove('selected'));pick=j;nodes[j].classList.add('selected')}
function end(k){if(pick===null)return;if(links[pick]!==k)return feedback('That clue alone does not establish this.');grid.firstChild.innerHTML+='<line x1="42" x2="58" y1="'+(pick*25+12.5)+'" y2="'+(k*25+12.5)+'" stroke="#c06148" stroke-width="1"/>';matched.push(pick);nodes[pick].className='marked';nodes[pick].disabled=true;pick=null;feedback('Connection recorded.');if(matched.length===4)result('The buyer collected the parcel with permission. The only question left is who held the original key.','Room 28 address',4)}
;['Till receipt','Tram stub','Dispatch slip','Flower ledger'].forEach((n,j)=>{let a=btn(n,()=>choose(j),grid);nodes.push(a);a.className='node';a.onpointerdown=()=>choose(j);a.onpointerup=e=>{let b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-end]');if(b)end(+b.dataset.end)};let b=btn(['Departure','Permission','Payment','Destination'][j],()=>end(j),grid);b.dataset.end=j})}
function accuse(){if(waitFor(12))return;show('Who redirected the tulips?','Leela covered for the buyer. Whose key authorised the change?');['Mira','Leela','Mrs Sen','The anonymous assistant'].forEach((n,k)=>btn(n,()=>{if(k!==3)return feedback(['Mira saw the key after the route had changed.','Leela covered for someone. Whose seal did the ledger require?','The duplicate was cut after the change.'][k]);show('Prove your case','Which two facts establish his authority and connect him to this order?');let chosen=new Set();['He bought chocolate.','He signed for the original star key.','The dispatch seal matches his key.','The keeper has a duplicate.'].forEach((a,j)=>btn(a,b=>{if(chosen.has(j))chosen.delete(j);else chosen.add(j);b.classList.toggle('selected');if(chosen.size===2){if(chosen.has(1)&&chosen.has(2))result('The assistant authorised the diversion. The flowers were never stolen. His brass key fits the box.','Signed statement');else feedback('That pair does not prove both ownership and use. Tap again to deselect.')}}))}))}
function lock(){if(waitFor(13))return;show('The brass box','Three dials beneath a split-star keyhole.');btn('Insert the brass key',()=>{show('Turn the dials','Set each dial to the number of stems in the bouquet.');let d=[0,0,0],row=el('div','row');['Lilies','Roses','Tulips'].forEach((n,k)=>btn(n+' 0',b=>{d[k]=(d[k]+1)%10;b.textContent=n+' '+d[k];b.animate([{transform:'translateY(-3px)'},{transform:'none'}],130)},row));btn('Turn the key',()=>d.join('')==='235'?result('The lid clicks open. Inside is a door key tied with a scrap of pink ribbon.','Room key'):feedback('The lock resists. Check the flower counts in the casebook.'))})}
function door(){show('Room 28','Someone has left the light on.',false,'GUNGUN');btn('1 — Check the florist’s receipt',book);btn('2 — Knock on Room 28.',()=>{if(state.step<14)return feedback(tasks[state.step][0]);if(state.step===14)gain('A voice inside says, “Baby hai naaa.”');go(5)});if(state.step===12)btn('Make an accusation',accuse);if(state.step===13)btn('Examine brass box',lock)}
function finalLetter(){if(state.step===15)gain('Case closed. The tulips were waiting for Gungun.');show('Case closed, Detective.','Gungun,\n\nI owe you one confession. I sent the flowers here because I wanted to be there when you found them.\n\nIf you asked me what I’d put in a room full of my favourite things, I’d start with a table for two, jamun khatta and cheesy fries. Then I’d sit opposite you and forget to eat because you’d be making me laugh.\n\nI still think about holding your hands outside Vasant Square that December. I meant every word then. I hope I make you feel that loved on ordinary days too, especially the quiet ones.\n\nI love you, Somya. Happy birthday week.\n\nAlways your favourite assistant,\nKrishna',true,'ROOM 28  /  FOR MY SOMYA');btn('Stay a little longer',()=>box.close());btn('Return to title',()=>location.reload())}
function aside(title,msg){return ()=>show(title,msg)}
const rooms=[
[[60,62,'Envelope',envelope],[17,65,'Drawer',drawer],[43,56,'Telephone',aside('One recorded message','“Please tell Detective Gungun that nobody has forgotten her coffee.”')]],
[[85,37,'Mira',()=>talk(0)],[73,50,'Till',till],[24,61,'Table',timeline]],
[[80,36,'Leela',()=>talk(1)],[61,59,'Torn slip',slip],[17,55,'Ledger',ledger]],
[[52,32,'Evidence',board],[28,67,'Notebook',book]],
[[74,39,'Mrs Sen',()=>talk(2)],[51,48,'Door',door],[50,68,'Box',lock],[18,43,'Poster',aside('A rain-damaged poster','A faded advertisement for a water park. Someone circled “admit two” in red pencil.')]],
[[51,46,'Tulips',aside('Five pink tulips','Two lilies, three roses and just a little gypsophila. Every stem accounted for.')],[65,65,'Letter',finalLetter],[78,52,'Cake',aside('Chocolate truffle','A card reads “For the most iconic birthday girl. Yes, you get the biggest slice.”')]]];
function go(j){box.close();state.room=j;save();action=null;walkX=aim=156;face=1;$('room').style.backgroundImage='url('+j+'.jpg)';$('chapter').textContent='CHAPTER '+(j+1)+' / 6';$('place').textContent=names[j];$('spots').replaceChildren();$('stage').classList.remove('enter');void $('stage').offsetWidth;$('stage').classList.add('enter');rooms[j].forEach(([x,y,label,fn])=>{let b=btn('',()=>{aim=x*6.4+(walkX<x*6.4?-52:52);action=fn},$('spots'));b.innerHTML='<span>'+label+'</span>';b.className='spot';b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label',label)})}
$('spots').onclick=e=>{if(e.target===$('spots')){action=null;aim=Math.min(615,Math.max(25,e.offsetX*640/e.target.clientWidth))}};
$('find').onclick=()=>{$('find').textContent=$('spots').classList.toggle('reveal')?'Hide clues':'Show clues'};
$('bag').onclick=book;$('map').onclick=map;$('hint').onclick=clue;$('fresh').onclick=restart;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen()}catch{show('Full screen unavailable','Try landscape mode in your browser.')}};
const menu=$('breakMenu'),prefs=key+'Audio';
let mix={score:100,effects:100},scoreBus,fxBus,paused=false,elapsed=0;
try{Object.assign(mix,JSON.parse(localStorage.getItem(prefs)));muted=!!mix.muted}catch{}
function levels(){
 for(const k of ['score','effects']){
  $(k).value=mix[k];$(k+'Value').textContent=mix[k]+'%';
  const bus=k==='score'?scoreBus:fxBus;
  if(bus)bus.gain.value=muted?0:mix[k]/100
 }
 $('sound').textContent=muted?'Sound':'Mute';
 $('quiet').textContent=muted?'Unmute all':'Mute all';
 try{localStorage.setItem(prefs,JSON.stringify({...mix,muted}))}catch{}
}
for(const k of ['score','effects'])$(k).oninput=()=>{mix[k]=+$(k).value;muted=false;levels()};
$('quiet').onclick=$('sound').onclick=()=>{muted=!muted;levels()};
levels();
function confirmReset(on){
 $('options').hidden=on;$('confirmReset').hidden=!on;
 $(on?'cancelReset':'resume').focus()
}
function pauseCase(){
 if(!playing||paused)return;
 paused=true;audio?.suspend();$('stage').classList.add('paused');
 $('notice').textContent='Save and exit keeps completed clues. An unfinished puzzle starts over.';
 menu.showModal();confirmReset(false)
}
function resumeCase(){
 if(!paused)return;
 menu.close();paused=false;$('stage').classList.remove('paused');audio?.resume()
}
$('pause').onclick=pauseCase;$('resume').onclick=resumeCase;
$('resetCase').onclick=()=>confirmReset(true);
$('cancelReset').onclick=()=>confirmReset(false);
$('erase').onclick=()=>{try{localStorage.removeItem(key);location.reload()}catch{$('cancelReset').textContent='Cannot clear storage. Go back'}};
$('exitCase').onclick=()=>{
 try{localStorage.setItem(key,JSON.stringify(state));location.reload()}
 catch{$('notice').textContent='Saving is unavailable. Resume to keep playing.'}
};
function togglePause(){if(!paused)pauseCase();else if(!$('confirmReset').hidden)confirmReset(false);else resumeCase()}
document.addEventListener('keydown',e=>{
 if(playing&&e.key==='Escape'){e.preventDefault();if(!e.repeat)togglePause()}
 else if(!paused&&box.open&&/^[1-9]$/.test(e.key)&&e.target.tagName!=='INPUT')$('ui').querySelectorAll('button')[+e.key-1]?.click()
});
menu.oncancel=e=>{e.preventDefault();togglePause()};

function tone(h,d,vol=.045,bus=fxBus){if(paused||!audio||muted||document.hidden)return;let osc=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;osc.frequency.value=h;osc.type='triangle';v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.02);v.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(v).connect(bus);osc.start();osc.stop(t+d+.01)}
function soundscape(){try{audio=new AudioContext();scoreBus=audio.createGain();fxBus=audio.createGain();scoreBus.connect(audio.destination);fxBus.connect(audio.destination);levels();let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),arr=b.getChannelData(0);for(let j=0;j<arr.length;j++)arr[j]=(Math.random()-.5)*.047;let a=audio.createBufferSource(),f=audio.createBiquadFilter();f.frequency.value=1250;a.buffer=b;a.loop=true;a.connect(f).connect(fxBus);a.start();let j=0;setInterval(()=>{if(paused)return;let n=[146.83,220,293.66,329.63,174.61,261.63,220,164.81][j++%8];tone(n,3,.026,scoreBus);if(j%2)tone(n/2,4,.024,scoreBus)},1550)}catch{}}
if(state.step||state.room){$('begin').textContent='Continue case';$('fresh').hidden=false}
$('begin').onclick=()=>{playing=true;$('cover').hidden=true;$('hud').hidden=false;soundscape();go(state.room);if(!state.step)show('An envelope at six','The rain has washed the return address away. Someone has sealed the flap with a split star.\n\nSelect the diamonds to walk over and investigate. Use Show clues for labels. Your casebook records each discovery.',false,'THE INVESTIGATION BEGINS')};
const ctx=$('fx').getContext('2d'),rain=Array.from({length:170},()=>[Math.random()*640,Math.random()*360,240+Math.random()*145]);let last=0,foot=0;
function sprite(x,y,t,walk){
let c=ctx;c.save();c.translate(Math.round(x),y);c.scale(face,1);
function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
let black='#16161b',dark='#432b26',tan='#9e6742',lit='#c48a54',shade='#66402d',hair='#1d1b21',scarf='#53232a',skin='#bf8057',stride=walk?Math.sin(t*11):0;
r(-29,-3,61,4,'#09090999');
for(let side of [-1,1]){let step=side*stride*12,lift=walk?Math.max(0,side*Math.cos(t*11))*6:0;for(let j=0;j<14;j++){let a=side*6+step*j/13;r(a-6,-48+j*3-lift,13,6,black);r(a-4,-48+j*3-lift,6,5,side<0?'#30292a':'#443536')}let a=side*6+step;r(a-6,-11-lift,13,10,black);r(a-5,-8-lift,17,6,dark);r(a-5,-4-lift,20,4,black)}
c.translate(0,Math.round(walk?Math.abs(stride)*3:Math.sin(t*2)));
for(let a=0;a<29;a++){let w=14+Math.round(Math.abs(a-10)*.48),u=-w+Math.min(0,(10-a)*.25);r(u,-124+a*3,w*2+2,4,black);r(u+2,-124+a*3,w*2-2,3,shade);r(u+8,-124+a*3,w*2-10,3,tan);r(w-5,-124+a*3,4,3,lit);if(a>12)r(8+(a-12)*.25,-124+a*3,2,3,dark)}
r(-16,-94,35,6,dark);r(10,-94,7,5,'#d4a361');r(12,-93,4,3,dark);
r(-18,-118,14,31,dark);r(-16,-119,12,29,tan);r(-15,-116,4,21,lit);for(let a=0;a<9;a++){r(-16+a*2,-94+a*2,13,4,dark);r(-13+a*2,-94+a*2,10,3,'#895638')}r(-2,-78,12,4,black);
r(-14,-157,30,27,black);r(-10,-162,21,6,black);r(-6,-164,12,3,black);r(-11,-157,25,21,hair);r(4,-153,12,20,skin);r(12,-150,4,15,'#e2a26f');r(15,-144,4,4,skin);r(7,-134,8,4,skin);r(8,-148,7,2,dark);if(t%4>.15)r(11,-145,3,3,black);r(13,-138,4,2,dark);
r(-9,-157,25,6,hair);r(-5,-154,15,6,hair);r(-6,-152,11,13,hair);r(-6,-159,10,2,'#473739');r(-16,-144,7,6,scarf);
for(let a=0;a<12;a++){let v=-17-Math.sin(a*.36)*4+stride*a*.3;r(v-4,-140+a*3,11-a*.45,5,hair)}
r(-10,-131,26,13,scarf);r(-7,-128,23,3,'#8b4340');r(6,-120,10,23,scarf);r(8,-112,3,17,'#81393b');r(9,-100,8,4,'#321d21');c.restore()}
function draw(ms){let dt=Math.min(.05,(ms-last)/1000),t=elapsed;last=ms;if(paused){requestAnimationFrame(draw);return}elapsed+=dt;ctx.clearRect(0,0,640,360);
let j=playing?state.room:-1;
if(j===4||j===-1||j===0||j===1||j===2||j===5){ctx.save();ctx.beginPath();let area=({'-1':[0,0,340,360],0:[522,0,115,255],1:[12,0,232,160],2:[267,78,56,178],4:[0,0,640,360],5:[97,0,120,166]})[j];ctx.rect(...area);ctx.clip();ctx.fillStyle='#abc9d445';for(let a of rain){a[1]=(a[1]+dt*a[2])%360;a[0]=(a[0]-dt*35+640)%640;ctx.fillRect(a[0]|0,a[1]|0,1,5)}ctx.restore()}
if(j===4||j===-1){for(let a=0;a<19;a++){ctx.fillStyle=a%2?'#eab05b45':'#84cbd134';ctx.fillRect((a*91+Math.sin(t*4+a)*5)%620,317+a*2,6+6*Math.sin(t*3+a),1)}}
if(playing){let dx=aim-walkX,moving=Math.abs(dx)>1&&!box.open;if(moving){face=Math.sign(dx);walkX+=face*Math.min(Math.abs(dx),dt*145);if(t-foot>.29){tone(86,.09,.035);foot=t}}else if(!box.open&&action){let fn=action;action=null;fn()}
sprite(walkX,313,t,moving);
if(j!==3){let [x,y]=[[433,162],[145,54],[270,43],[],[326,45],[50,105]][j];let glow=ctx.createRadialGradient(x,y,0,x,y,74);glow.addColorStop(0,'rgba(252,180,79,'+(.10+.035*Math.sin(t*6)+.02*Math.cos(t*14))+')');glow.addColorStop(1,'#ffaf5500');ctx.fillStyle=glow;ctx.fillRect(x-74,y-74,148,148)}}
requestAnimationFrame(draw)}
requestAnimationFrame(draw);

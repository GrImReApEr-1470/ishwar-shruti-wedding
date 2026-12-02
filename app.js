const CFG=JSON.parse(document.getElementById('wedding-config').textContent);
const localSetup=location.protocol==='file:';
const originalDoc=localSetup?document.documentElement.cloneNode(true):null;
var $=function(i){return document.getElementById(i)};
const clean=v=>String(v||'').trim();
const value=(v,f)=>clean(v)||f;
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel=d=>d?new Date(d+'T12:00:00+05:30').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kolkata'}):'Date to be announced';
const timeLabel=t=>t?new Date('2000-01-01T'+t+':00+05:30').toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'}):'Time to be announced';
const groom=value(CFG.groom,'Groom'),bride=value(CFG.bride,'Bride'),weddingDay=dateLabel(CFG.weddingDate),weddingTime=timeLabel(CFG.startTime);
var D={venue:value(CFG.venue,'Venue to be announced'),phone:CFG.wishesPhone,maps:CFG.maps,fn:CFG.events.map(e=>[e.name,e.date,e.time,e.venue,e.colors,e.dress,e.description])};
function applyDetails(){
 $('mono').textContent=groom[0]+' '+bride[0];$('closing-mono').textContent=groom[0]+' & '+bride[0];
 $('names').innerHTML=escapeHtml(groom)+'<br><span class="gold" style="font-size:.5em">AND</span><br>'+escapeHtml(bride);
 $('date').textContent=weddingDay;$('venue1').textContent=D.venue;$('venue2').textContent=D.venue;
 ['groomFather','groomMother','brideFather','brideMother'].forEach(k=>$(k).textContent=value(CFG[k],'To be announced'));
 const fam=document.querySelectorAll('#s4 .h');const pair=(a,b)=>[clean(a),clean(b)].filter(Boolean).map(escapeHtml).join('<br>')||'Our family';fam[0].innerHTML=pair(CFG.groomFather,CFG.groomMother)+'<br><span class="gold">&amp;</span><br>'+pair(CFG.brideFather,CFG.brideMother);fam[1].innerHTML=$('names').innerHTML;
 document.querySelector('#s4 .rv.d3').textContent=weddingDay+' · '+weddingTime;document.querySelector('#s8 .rv.d2').textContent=weddingDay+' · '+weddingTime;
 document.querySelectorAll('#s9 .sm,#s10 .sm').forEach(el=>el.textContent='For '+groom+' & '+bride);
 document.title=groom+' & '+bride+' | Wedding Invitation';
}
applyDetails();
function validPhone(p){return /^\d{10,15}$/.test(String(p||'').replace(/\D/g,''))}
const indiaPhone=p=>{let n=String(p||'').replace(/\D/g,'');return n.length===10?'91'+n:n};
var WA=indiaPhone(CFG.wishesPhone);
function waUrl(t,n=WA){return 'https://wa.me/'+n+'?text='+encodeURIComponent(t)}
function disableLink(el){el.removeAttribute('href');el.setAttribute('aria-disabled','true');el.classList.add('is-disabled');el.addEventListener('click',e=>e.preventDefault())}
['groom','bride'].forEach(side=>{const p=CFG[side+'ConfirmPhone'],a=$(side+'-confirm'),label=$(side+'-confirm-number');if(validPhone(p)){label.textContent='+'+indiaPhone(p);a.href=waUrl('Hello! I would like to confirm my presence at '+groom+' and '+bride+'’s wedding, from the '+side+'’s side.',indiaPhone(p))}else{label.textContent='Contact number coming soon';a.textContent='Confirmation coming soon';disableLink(a)}});
if(clean(CFG.maps)&&/^https:\/\/(www\.google\.com\/maps(?:[/?]|$)|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.google\.com(?:[/?]|$))/.test(CFG.maps))$('map').href=CFG.maps;else if(clean(CFG.venue))$('map').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(CFG.venue);else disableLink($('map'));
// Direct wedding guestbook, using the same deployed Apps Script as photo uploads.
const gbEndpoint=clean(CFG.driveUploadUrl);
const gbReady=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(gbEndpoint);
let wishBusy=false,gbBusy=false;
function wishStatus(message,kind){const p=$('wstat');p.textContent=message;p.className=kind||'';}
async function gbRequest(url,options={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
 try{const r=await fetch(url,{credentials:'omit',redirect:'follow',...options,signal:controller.signal});let j;try{j=await r.json()}catch(e){throw Error('Could not verify the server response.');}if(!r.ok||j.success!==true)throw Error(String(j.message||'Request failed.').slice(0,200));return j;}finally{clearTimeout(timer);}
}
async function loadGuestbook(){
 if(gbBusy||!gbReady)return;gbBusy=true;$('gb-refresh').disabled=true;$('gb-status').textContent='Loading wishes…';
 try{const j=await gbRequest(gbEndpoint+'?action=wishes&_='+Date.now());if(!Array.isArray(j.wishes))throw Error('Invalid wishes response');const entries=j.wishes.filter(x=>x&&typeof x.name==='string'&&typeof x.message==='string').slice(0,30);const list=$('gb-list');list.replaceChildren();entries.forEach((w,i)=>{const article=document.createElement('article');article.className='gb-entry';article.style.animationDelay=Math.min(i,5)*.08+'s';const msg=document.createElement('p'),name=document.createElement('span');msg.textContent='“'+w.message.slice(0,500)+'”';name.textContent='— '+w.name.slice(0,80);article.append(msg,name);list.appendChild(article)});$('gb-status').textContent=entries.length?'':'Be the first to leave your blessings. Wishes appear here after approval.';}
 catch(e){$('gb-status').textContent='Unable to load wishes right now. Tap Refresh wishes to try again.';}
 finally{gbBusy=false;$('gb-refresh').disabled=false;}
}
$('wmsg').addEventListener('input',function(){$('cnt').textContent=this.value.length+'/500';$('merr').textContent='';});
$('wname').addEventListener('input',()=>{$('nerr').textContent='';});
$('wf').addEventListener('submit',async function(e){e.preventDefault();if(wishBusy)return;
 const n=$('wname').value.trim(),m=$('wmsg').value.trim();const ne=!n?'Please enter your name.':n.length>80?'Name is too long.':'',me=!m?'Please write your wishes.':m.length>500?'Please use at most 500 characters.':'';
 $('nerr').textContent=ne;$('merr').textContent=me;$('gb-thanks').hidden=true;wishStatus('','');if(ne||me){(ne?$('wname'):$('wmsg')).focus();return;}
 if(!gbReady){wishStatus('The guestbook is not configured yet.','fail');return;}
 wishBusy=true;const btn=$('wish-submit');btn.disabled=true;btn.textContent='Sending…';$('wname').readOnly=true;$('wmsg').readOnly=true;
 try{await gbRequest(gbEndpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'wish',name:n,message:m})});$('gb-thanks').hidden=false;wishStatus('Thank you, '+n+'! Your blessings have been saved. They may appear here once approved.','good');this.reset();$('cnt').textContent='0/500';}
 catch(err){wishStatus(err.name==='AbortError'||err instanceof TypeError?'Could not confirm your wish was saved. Please check with the organizer before retrying.':err.message||'Unable to send wishes. Please try again.','fail');}
 finally{wishBusy=false;btn.disabled=false;btn.textContent='Send Your Blessings';$('wname').readOnly=false;$('wmsg').readOnly=false;}
});
$('gb-refresh').addEventListener('click',loadGuestbook);
if(gbReady){if('IntersectionObserver' in window){const gbo=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){gbo.disconnect();loadGuestbook();}});gbo.observe($('guestbook'));}else loadGuestbook();}else{$('wish-submit').disabled=true;$('gb-refresh').disabled=true;$('gb-status').textContent='Guestbook not configured.';}
// reveal
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');if(e.target.id==='s1')shloka();io.unobserve(e.target)}})},{threshold:.25});
document.querySelectorAll('.rv,#s1').forEach(function(e){io.observe(e)});
// shloka
function shloka(){var p=$('shloka');p.innerHTML=p.dataset.t.split(' ').map(function(w){return'<span>'+w+'</span> '}).join('');
p.querySelectorAll('span').forEach(function(s,i){setTimeout(function(){s.classList.add('on')},900+i*450)})}
// scroll
var opened=false;
$('scrollWrap').addEventListener('click',function(){if(opened)return;opened=true;$('sheet').style.maxHeight=$('sp').offsetHeight+'px';$('sheet').classList.add('open');$('scrollWrap').setAttribute('aria-expanded','true');$('scrollWrap').removeAttribute('role');$('scrollWrap').removeAttribute('tabindex');$('hint').style.opacity=0;petals();setTimeout(function(){$('hint').textContent='Tap the date to save it to your calendar';$('hint').style.opacity=1},3200)});
$('scrollWrap').addEventListener('keydown',function(e){if(!opened&&(e.key==='Enter'||e.key===' ')){e.preventDefault();this.click()}});
function petals(){if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var box=document.createElement('div');box.className='petals';document.body.appendChild(box);
var cols=[['#b8223f','#e0577a'],['#e0577a','#f4a6bb'],['#ffffff','#f6b8cc'],['#fdeef3','#f08fb0']],n=innerWidth<500?44:70;
for(var i=0;i<n;i++){var lotus=i%3===0,w=9+Math.random()*17,dur=3.6+Math.random()*2.6,delay=i<10?0:Math.random()*(6.9-dur),y0=i<10?Math.random()*35:-12,c=cols[Math.floor(Math.random()*cols.length)];
var p=document.createElement('div');p.className='petal';
p.style.cssText='left:'+(Math.random()*100)+'vw;--y0:'+y0+'vh;--dx:'+(Math.random()*160-80)+'px;--r:'+(Math.random()*720-360)+'deg;animation-duration:'+dur+'s;animation-delay:'+delay+'s';
var s=document.createElement('span');
s.style.cssText='width:'+w+'px;height:'+(lotus?w*1.7:w*1.15)+'px;background:linear-gradient(160deg,'+c[0]+','+c[1]+');border-radius:'+(lotus?'50% 50% 50% 50%/78% 78% 22% 22%':'70% 0 70% 0')+';animation-duration:'+(1.2+Math.random()*1.4)+'s';
p.appendChild(s);box.appendChild(p)}
setTimeout(function(){box.remove()},7600)}
// cards
const artClasses={'Mehndi':'mehndi','Sangeet':'sangeet','Haldi':'haldi','Shubh Vivah':'vivah'};
function eventClass(f){return 'card event-card event-'+artClasses[f[0]]}
function fcard(f){let dt=f[1]?new Date(f[1]+'T12:00:00+05:30'):null;let day=dt?dt.getUTCDate():null;let suf=day&&day%100>=11&&day%100<=13?'TH':({1:'ST',2:'ND',3:'RD'}[day%10]||'TH');let month=dt?dt.toLocaleDateString('en-IN',{month:'short',year:'numeric',timeZone:'Asia/Kolkata'})+', '+dt.toLocaleDateString('en-IN',{weekday:'long',timeZone:'Asia/Kolkata'}):'Date to be announced';return '<div class="event-copy"><div class="event-day">'+(day?day+suf:'')+'</div><div class="event-date">'+escapeHtml(month)+'</div><p class="event-note">'+escapeHtml(f[6])+'</p><h3 class="event-name">'+escapeHtml(f[0])+'</h3><div class="event-detail">'+escapeHtml(value(f[2],'Time to be announced'))+'</div><div class="event-detail">'+escapeHtml(value(f[3],clean(CFG.venue)||'Venue to be announced'))+'</div></div>'}
function dress(f){return '<div class="dress"><p class="lab">Dress code</p><p class="nm">'+escapeHtml(f[5])+'</p><div class="sws">'+f[4].map(function(c){return'<b style="background:'+c+'"></b>'}).join('')+'</div></div>'}
var fn=$('fn');fn.innerHTML=D.fn.map(function(f,i){return'<div class="slide" data-i="'+i+'"><div class="'+eventClass(f)+'" role="button" tabindex="0" aria-label="Open '+escapeHtml(f[0])+' card">'+fcard(f)+'</div>'+dress(f)+'</div>'}).join('');
var ph=$('ph');const photos=CFG.photos.filter(x=>/^data:image\/(jpeg|png|webp);base64,/.test(x)||/^https:\/\//.test(x)||/^assets\/images\/gallery\/[A-Za-z0-9._-]+\.webp$/.test(x));
if(photos.length){ph.innerHTML=photos.map((url,i)=>'<div class="card"><img class="gallery-img" src="'+escapeHtml(url)+'" alt="Pre-wedding photo '+(i+1)+'" loading="lazy"></div>').join('')}else{document.querySelector('#s6').hidden=true}
function dots(row,box){var n=row.children.length;if(!n)return;box.innerHTML=Array.from({length:n},(_,i)=>'<button type="button" aria-label="Go to card '+(i+1)+'"></button>').join('');var d=box.children;function u(){var w=row.children[0].offsetWidth+14,i=Math.round(row.scrollLeft/w);for(var k=0;k<n;k++){d[k].className=k===i?'a':'';d[k].setAttribute('aria-current',k===i?'true':'false')}}row.addEventListener('scroll',u);u();Array.from(d).forEach((el,k)=>el.onclick=()=>row.scrollTo({left:k*(row.children[0].offsetWidth+14),behavior:'smooth'}))}
dots(fn,$('fd'));dots(ph,$('pd'));
function go(d){var w=fn.children[0].offsetWidth+14,i=Math.max(0,Math.min(fn.children.length-1,Math.round(fn.scrollLeft/w)+d));fn.scrollTo({left:i*w,behavior:'smooth'})}
$('fp').onclick=function(){go(-1)};$('fnx').onclick=function(){go(1)};
// modal
var mi=0;function show(i){var n=D.fn.length;mi=(i+n)%n;$('mc').innerHTML='<div class="'+eventClass(D.fn[mi])+'">'+fcard(D.fn[mi])+'</div>'+dress(D.fn[mi]);$('modal').classList.add('show')}
fn.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('event-card')){e.preventDefault();show(+e.target.closest('.slide').dataset.i)}});
fn.addEventListener('click',function(e){var s=e.target.closest('.slide');if(s&&e.target.closest('.card'))show(+s.dataset.i)});
$('mp').onclick=function(e){e.stopPropagation();show(mi-1)};$('mn').onclick=function(e){e.stopPropagation();show(mi+1)};
var tx=0;$('mc').addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
$('mc').addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(mi+(d<0?1:-1))});
document.addEventListener('keydown',function(e){var open=$('modal').classList.contains('show');if(e.key==='Escape')$('modal').classList.remove('show');else if(e.key==='ArrowLeft'&&open)show(mi-1);else if(e.key==='ArrowRight'&&open)show(mi+1)});
$('modal').addEventListener('click',function(e){if(e.target.id==='modal'||e.target.className==='x')$('modal').classList.remove('show')});
// Calendar details: edit these (local time, 24h format YYYYMMDDTHHMMSS)
const calReady=!!CFG.weddingDate;
const allDay=!(CFG.startTime&&CFG.endTime);
const compact=(d,t)=>d.replace(/-/g,'')+'T'+t.replace(':','')+'00';
const nextDate=d=>{let n=new Date(d+'T12:00:00Z');n.setUTCDate(n.getUTCDate()+1);return n.toISOString().slice(0,10)};
var C={title:groom+' & '+bride+"’s Wedding",start:calReady?(allDay?CFG.weddingDate.replace(/-/g,''):compact(CFG.weddingDate,CFG.startTime)):'',end:calReady?(allDay?nextDate(CFG.weddingDate).replace(/-/g,''):compact(CFG.endTime<=CFG.startTime?nextDate(CFG.weddingDate):CFG.weddingDate,CFG.endTime)):'',ctz:'Asia/Kolkata',loc:D.venue,show:allDay?'Save the date · timings to be announced':weddingTime+' – '+timeLabel(CFG.endTime),desc:'Join us in celebrating our wedding.'+(allDay?' Timings to be announced; this is a date-only reminder.':'')};
const utcStamp=t=>new Date(t.slice(0,4)+'-'+t.slice(4,6)+'-'+t.slice(6,8)+'T'+t.slice(9,11)+':'+t.slice(11,13)+':00+05:30').toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
function gUrl(){return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(C.title)+'&dates='+C.start+'/'+C.end+'&ctz='+encodeURIComponent(C.ctz)+'&location='+encodeURIComponent(C.loc)+'&details='+encodeURIComponent(C.desc)}
function esc(s){return s.replace(/[\\;,]/g,function(m){return'\\'+m}).replace(/\n/g,'\\n')}
function ics(){return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding Invite//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+C.start+'-wedding@invite','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',(allDay?'DTSTART;VALUE=DATE:'+C.start:'DTSTART:'+utcStamp(C.start)),(allDay?'DTEND;VALUE=DATE:'+C.end:'DTEND:'+utcStamp(C.end)),'SUMMARY:'+esc(C.title),'LOCATION:'+esc(C.loc),'DESCRIPTION:'+esc(C.desc),'END:VEVENT','END:VCALENDAR'].join('\r\n')}
$('date').addEventListener('click',function(e){e.stopPropagation();if(!calReady){$('hint').textContent='Calendar will be available once the date and timings are confirmed.';$('hint').style.opacity=1;return}$('ctitle').textContent=C.title;$('cwhen').textContent=$('date').textContent+' · '+C.show+' · '+C.loc;$('gcal').href=gUrl();$('cal').classList.add('show')});
$('icsb').addEventListener('click',function(e){e.preventDefault();var u=URL.createObjectURL(new Blob([ics()],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='wedding-invite.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)});
$('cx').addEventListener('click',function(){$('cal').classList.remove('show')});
$('cal').addEventListener('click',function(e){if(e.target.id==='cal')$('cal').classList.remove('show')});
// ---- Guest photo uploads via Google Apps Script / private Google Drive ----
const driveEndpoint=clean(CFG.driveUploadUrl);
const ready=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(driveEndpoint);
let items=[],upBusy=false;
if(!ready){$('s10').style.display='none';$('pf').disabled=true;}
function mark(it,c,t){var o=it.el.querySelector('.ok,.bad');if(o)o.remove();if(!c)return;var z=document.createElement('span');z.className=c;z.textContent=t;it.el.appendChild(z)}
const MAX_BATCH=10, MAX_SOURCE=25*1048576, MAX_COMPRESSED=2*1048576;
const accepted={ 'image/jpeg': 'jpg', 'image/png':'png', 'image/webp':'webp' };
function photoType(f){return accepted[f.type]?f.type:(!f.type?({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'}[f.name.split('.').pop().toLowerCase()]||''):'')}
function setPhotoButton(){const pending=items.filter(x=>!x.done).length; $('pup').style.display=pending?'inline-block':'none';$('pup').textContent='Upload '+pending+' photo'+(pending===1?'':'s');}
function removeItem(it){if(upBusy)return;URL.revokeObjectURL(it.preview);it.el.remove();items=items.filter(x=>x!==it);setPhotoButton();}
$('pf').addEventListener('change',function(){if(upBusy||!ready)return;let skip=0,over=0;for(const f of this.files){if(!photoType(f)||f.size>MAX_SOURCE||f.size===0){skip++;continue}if(items.filter(x=>!x.done).length>=MAX_BATCH){over++;continue}
const el=document.createElement('div'),im=document.createElement('img'),b=document.createElement('div'),i=document.createElement('i'),remove=document.createElement('button');el.className='th';b.className='bar';b.appendChild(i);remove.className='photo-remove';remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remove '+f.name);im.alt='Selected photo';const preview=URL.createObjectURL(f);im.src=preview;im.onerror=()=>{im.alt='Preview unavailable'};el.append(im,b,remove);$('pg').appendChild(el);const it={f,el,bar:i,preview,remove,done:false,error:''};remove.onclick=()=>removeItem(it);items.push(it)}
this.value='';$('pmsg').textContent=[skip?skip+' unsupported or oversized file(s). Use JPG, PNG or WebP under 25 MB.':'',over?'Only 10 pending photos per batch.':'' ].filter(Boolean).join(' ');setPhotoButton()});
async function compressPhoto(file){const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();if(!im.naturalWidth||!im.naturalHeight)throw Error('Unreadable image');const cv=document.createElement('canvas'),ctx=cv.getContext('2d');let scale=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight));for(let n=0;n<5;n++){cv.width=Math.max(1,Math.round(im.naturalWidth*scale));cv.height=Math.max(1,Math.round(im.naturalHeight*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(im,0,0,cv.width,cv.height);for(const q of [.86,.74,.62]){const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/jpeg',q));if(blob&&blob.size<=MAX_COMPRESSED)return blob}scale*=.72}throw Error('Unable to compress photo')}finally{URL.revokeObjectURL(url)}}
function photoBase64(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(Error('Could not prepare photo.'));r.readAsDataURL(blob);});}
async function send(it){
 it.error='';mark(it,'','');it.bar.style.width='0';let controller,timer;
 try{
  if(!it.compressed)it.compressed=await compressPhoto(it.f);
  const base64=await photoBase64(it.compressed);
  controller=new AbortController();timer=setTimeout(()=>controller.abort(),120000);
  it.bar.classList.add('sending');
  // A simple POST avoids an OPTIONS preflight. Never use no-cors: the reply must confirm storage.
  const r=await fetch(driveEndpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({mimeType:'image/jpeg',base64}),credentials:'omit',redirect:'follow',signal:controller.signal});
  let j;try{j=await r.json()}catch(e){throw Error('Could not verify the upload. Ask the organizer to check Drive before retrying.');}
  if(!r.ok||j.success!==true)throw Error(String(j.message||'Upload was rejected.').slice(0,180));
  it.done=true;it.bar.style.width='100%';it.remove.remove();mark(it,'ok','✓');
 }catch(e){it.error=e.name==='AbortError'||e instanceof TypeError?'Upload could not be verified. Check internet or ask the organizer to check Drive before retrying.':e.message||'Upload failed';it.bar.style.width='0';mark(it,'bad','!');it.el.title=it.error;}
 finally{clearTimeout(timer);it.bar.classList.remove('sending');}
}
$('pup').addEventListener('click',async function(){if(upBusy||!ready)return;const q=items.filter(x=>!x.done);if(!q.length)return;upBusy=true;this.disabled=true;$('pf').disabled=true;$('drop').classList.add('off');try{for(let i=0;i<q.length;i++){$('pmsg').textContent='Preparing and uploading photo '+(i+1)+' of '+q.length+'…';await send(q[i]);if(/could not be verified|could not verify/i.test(q[i].error))break;}const bad=q.filter(x=>!x.done),success=q.length-bad.length;$('pmsg').textContent=bad.length?success+' uploaded, '+bad.length+' not confirmed. '+(bad.find(x=>x.error)?.error||''):'Thank you! '+success+' photo'+(success===1?' was':'s were')+' added to the private wedding album.'}finally{upBusy=false;this.disabled=false;$('pf').disabled=false;$('drop').classList.remove('off');setPhotoButton()}});

const target=CFG.weddingDate?new Date(CFG.weddingDate+'T'+(CFG.startTime||'00:00')+':00+05:30').getTime():NaN;
function updateCountdown(){if(!Number.isFinite(target))return;let sec=Math.max(0,Math.floor((target-Date.now())/1000));$('cd-days').textContent=Math.floor(sec/86400);$('cd-hours').textContent=String(Math.floor(sec/3600)%24).padStart(2,'0');$('cd-mins').textContent=String(Math.floor(sec/60)%60).padStart(2,'0');$('cd-secs').textContent=String(sec%60).padStart(2,'0');$('countnote').textContent=sec?(CFG.startTime?'Until we say “I do”':'Until the wedding date begins (IST)'):'The wedding day has arrived!'}updateCountdown();if(Number.isFinite(target))setInterval(updateCountdown,1000);
$('music-audio').volume=.42;$('music-toggle').onclick=async function(){let a=$('music-audio');if(a.paused){try{await a.play();this.textContent='♪ Music on';this.setAttribute('aria-pressed','true');this.setAttribute('aria-label','Pause background music')}catch(e){this.textContent='♪ Tap to retry'}}else{a.pause();this.textContent='♪ Music off';this.setAttribute('aria-pressed','false');this.setAttribute('aria-label','Play background music')}};
document.addEventListener('visibilitychange',function(){if(document.hidden){const a=$('music-audio'),toggle=$('music-toggle');a.pause();toggle.textContent='♪ Music off';toggle.setAttribute('aria-pressed','false');toggle.setAttribute('aria-label','Play background music')}});

if(localSetup){
 const launch=document.createElement('button');launch.type='button';launch.className='setup-launch';launch.textContent='Edit wedding details';document.body.appendChild(launch);
 const panel=document.createElement('div');panel.className='setup-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Wedding setup');
 const field=(key,label,type='text')=>`<label for="setup-${key}">${label}</label><input id="setup-${key}" name="${key}" type="${type}" value="${escapeHtml(CFG[key]||'')}">`;
 panel.innerHTML=`<div class="setup-inner"><h2>Personalize your wedding invitation</h2><p>Fill in the real details below, then export a new HTML file. Keep the exported HTML beside styles.css, app.js, and assets/ to preserve the design. This editor is only shown when the file is opened locally.</p><form id="setup-form"><fieldset><legend>Couple & family</legend><div class="fields">${field('groom','Groom name')}${field('bride','Bride name')}${field('groomFather','Groom’s father')}${field('groomMother','Groom’s mother')}${field('brideFather','Bride’s father')}${field('brideMother','Bride’s mother')}${field('groomConfirmPhone','Groom’s side confirmation phone','tel')}${field('brideConfirmPhone','Bride’s side confirmation phone','tel')}</div></fieldset><fieldset><legend>Wedding date & venue (India time)</legend><div class="fields">${field('weddingDate','Wedding date','date')}${field('startTime','Start time','time')}${field('endTime','End time','time')}${field('venue','Venue and full address')}${field('maps','Google Maps share link','url')}</div></fieldset><h3>Wedding functions</h3>${CFG.events.map((e,i)=>`<fieldset><legend>${escapeHtml(e.name)}</legend><div class="fields"><div><label>Date</label><input type="date" name="ev${i}date" value="${escapeHtml(e.date)}"></div><div><label>Time / schedule (e.g. 7 pm onwards)</label><textarea rows="2" name="ev${i}time">${escapeHtml(e.time)}</textarea></div><div><label>Venue</label><input name="ev${i}venue" value="${escapeHtml(e.venue)}"></div><div><label>Dress code</label><input name="ev${i}dress" value="${escapeHtml(e.dress)}"></div><div><label>Description</label><textarea rows="2" name="ev${i}description">${escapeHtml(e.description)}</textarea></div><div><label>Three dress code colours</label><div style="display:flex;gap:6px">${e.colors.map((c,j)=>`<input aria-label="Colour ${j+1}" type="color" name="ev${i}color${j}" value="${escapeHtml(c)}">`).join('')}</div></div></div></fieldset>`).join('')}<fieldset><legend>Pre-wedding photos</legend><p class="help">Select up to 8 photos. They'll be embedded in your invitation; leave blank to retain existing photos. Guests will be able to see these photos.</p><input id="setup-photos" type="file" accept="image/*" multiple><label><input type="checkbox" id="setup-clear" style="display:inline;width:auto"> Remove existing gallery photos</label><p class="help">Currently ${CFG.photos.length} gallery photo(s).</p></fieldset><fieldset><legend>Google Drive photo uploads &amp; wedding guestbook (optional)</legend><p class="help">Use your deployed Google Apps Script web app URL. Guests can upload photos and send wishes without a code or Google login. Keep the Drive folder private and configure server-side abuse limits before sharing the invitation.</p>${field('driveUploadUrl','Google Apps Script web app URL','url')}</fieldset><p class="warn" id="setup-error" role="alert"></p><button type="submit">Export personalized invitation</button><button type="button" id="setup-close">Close</button></form></div>`;
 document.body.appendChild(panel);launch.onclick=()=>{panel.hidden=false;panel.scrollTop=0};panel.querySelector('#setup-close').onclick=()=>panel.hidden=true;
 const embedPhoto=file=>new Promise((resolve,reject)=>{let im=new Image(),url=URL.createObjectURL(file);im.onload=()=>{URL.revokeObjectURL(url);let ratio=Math.min(1,1400/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*ratio);cv.height=Math.round(im.height*ratio);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);resolve(cv.toDataURL('image/jpeg',.89))};im.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Could not read '+file.name))};im.src=url});
 panel.querySelector('form').onsubmit=async e=>{e.preventDefault();let form=e.target,btn=form.querySelector('button[type=submit]'),err=panel.querySelector('#setup-error');btn.disabled=true;err.textContent='';try{let f=new FormData(form),n=JSON.parse(JSON.stringify(CFG));['groom','bride','groomFather','groomMother','brideFather','brideMother','groomConfirmPhone','brideConfirmPhone','venue','maps','weddingDate','startTime','endTime','driveUploadUrl'].forEach(k=>n[k]=clean(f.get(k)));n.events.forEach((ev,i)=>{['date','time','venue','dress','description'].forEach(k=>ev[k]=clean(f.get('ev'+i+k)));ev.colors=ev.colors.map((c,j)=>f.get('ev'+i+'color'+j))});if(['groomConfirmPhone','brideConfirmPhone'].some(k=>n[k]&&!validPhone(n[k])))throw Error('Enter phone numbers with country code (10–15 digits).');if(n.driveUploadUrl&&!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(n.driveUploadUrl))throw Error('Enter the deployed Apps Script web app URL ending in /exec.');let files=Array.from(panel.querySelector('#setup-photos').files);if(files.length>8)throw Error('Select at most 8 photos.');if(files.length)n.photos=await Promise.all(files.map(embedPhoto));else if(panel.querySelector('#setup-clear').checked)n.photos=[];let doc=originalDoc.cloneNode(true);doc.querySelector('#wedding-config').textContent=JSON.stringify(n).replace(/</g,'\\u003c');let blob=new Blob(['<!DOCTYPE html>\n'+doc.outerHTML],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='index.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);err.style.color='#3d7046';err.textContent='Exported! Place the HTML in this project folder with styles.css, app.js, and assets/ to preview it.'}catch(ex){err.style.color='#9b392c';err.textContent=ex.message||'Could not export.'}finally{btn.disabled=false}};
}


// Add motion without mutating the embedded source images or wedding configuration.
(function royalMotion(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 document.body.classList.add('royal-motion');
 if(reduce.matches)return;
 const q=(x,p=document)=>p.querySelector(x), qa=(x,p=document)=>Array.from(p.querySelectorAll(x));
 const mk=(tag,cls)=>{let el=document.createElement(tag);el.className=cls;el.setAttribute('aria-hidden','true');return el};
 const svgNS='http://www.w3.org/2000/svg';
 const border=card=>{let el=document.createElementNS(svgNS,'svg');el.setAttribute('class','motion-border');el.setAttribute('viewBox','0 0 100 100');el.setAttribute('preserveAspectRatio','none');el.setAttribute('aria-hidden','true');let r=document.createElementNS(svgNS,'rect');r.setAttribute('x','.5');r.setAttribute('y','.5');r.setAttribute('width','99');r.setAttribute('height','99');r.setAttribute('pathLength','100');r.setAttribute('rx','1.2');el.append(r);card.append(el)};
 const layer=card=>{let el=mk('div','motion-layer');card.append(el);return el};
 const sparkle=(l,n)=>{for(let i=0;i<n;i++){let t=mk('i','spark');t.style.cssText=`--x:${i%2?85+i%6:7+i%5}%;--y:${12+(i*13)%77}%;--delay:${i*.39}s`;l.append(t)}};
 const petalLayer=(l,colors,n)=>{for(let i=0;i<n;i++){let t=mk('i','drift');t.style.cssText=`--x:${i%2?77+(i*7)%18:3+(i*7)%14}%;--sz:${6+i%5}px;--delay:${i*.67}s;--dx:${i%2?-24:28}px;--p1:${colors[0]};--p2:${colors[1]}`;l.append(t)}};
 const diya=()=>{let el=mk('div','royal-diya');el.innerHTML='<svg viewBox="0 0 44 31" aria-hidden="true"><ellipse class="halo" cx="22" cy="10" rx="13" ry="10" fill="#f7d47c" opacity=".4"/><g class="flame"><path d="M22 1 C24 6 30 10 25 17 C21 20 16 16 18 12 C19 9 21 5 22 1Z" fill="#d78c32"/><path d="M22 8 Q27 15 22 17 Q18 16 22 8" fill="#fff0a5"/></g><path d="M5 19 Q22 28 39 19 L34 26 Q22 32 10 26Z" fill="#a3672f" stroke="#75491f"/><ellipse cx="22" cy="19" rx="17" ry="3" fill="#d6a04b" stroke="#9b6b2d"/><path d="M11 24 Q22 27 33 24" fill="none" stroke="#f6db90"/></svg>';return el};
 const butterfly=l=>{let el=mk('i','butterfly');el.innerHTML='<svg viewBox="0 0 24 24"><g class="wing" fill="#e7bf79" stroke="#a36b3c" stroke-width=".7"><path d="M12 12C2 -1 -5 9 5 15C-2 24 10 23 12 14Z"/><path d="M12 12C22 -1 29 9 19 15C26 24 14 23 12 14Z"/></g><path d="M12 9V18M12 9L9 5M12 9L15 5" stroke="#805e3b" stroke-width="1" fill="none"/></svg>';l.append(el)};
 let closingShown=false;
 const active=new IntersectionObserver(es=>es.forEach(e=>{let on=e.isIntersecting&&e.intersectionRatio>=.6;e.target.classList.toggle('motion-active',on);if(on){e.target.classList.add('motion-seen');if(e.target.closest('#closing')&&!closingShown){closingShown=true;petals()}}}),{threshold:[0,.6]});
 const decorate=card=>{if(!card||card.dataset.motionReady)return;card.dataset.motionReady='1';active.observe(card);let ev=card.classList.contains('event-card');if(!ev){if(!card.closest('#ph'))border(card);return}let l=layer(card);
 if(card.classList.contains('event-mehndi')){let h=mk('div','henna-wrap');h.innerHTML='<svg class="henna" viewBox="0 0 80 80"><path pathLength="100" d="M40 7 Q60 10 61 30 Q62 49 40 61 Q18 49 19 30 Q20 10 40 7 M40 61 Q35 70 40 78 M40 7 Q27 25 40 40 Q53 25 40 7 M19 30 Q31 25 40 40 Q49 25 61 30 M40 40 Q26 51 40 61 Q54 51 40 40 M18 48 Q4 45 5 32 Q15 28 19 38 M62 48 Q76 45 75 32 Q65 28 61 38"/><circle pathLength="100" cx="40" cy="40" r="4"/></svg>';l.append(h);butterfly(l)}
 if(card.classList.contains('event-sangeet')){for(let i=0;i<4;i++){let n=mk('span','music-note');n.textContent=['♪','♫','♩','♪'][i];n.style.cssText=`--x:${9+i*7}%;--y:${34+i*3}%;--delay:${i*1.03}s`;l.append(n)}sparkle(l,6)}
 if(card.classList.contains('event-haldi')){l.append(mk('div','sunbeam'));petalLayer(l,['#e5b42e','#f8df80'],9)}
 if(card.classList.contains('event-vivah')){sparkle(l,10);petalLayer(l,['#c65a79','#f5c1ce'],7)}
 };
 qa('.sec .card').forEach(decorate);
 new MutationObserver(()=>qa('#mc .event-card').forEach(decorate)).observe(q('#mc'),{childList:true});
 const intro=q('#s1 .card');q('.om',intro).before(diya());let curtain=mk('div','curtain-wrap');curtain.append(mk('i',''),mk('i',''));intro.append(curtain);setTimeout(()=>curtain.remove(),2600);
 const fl=layer(intro);butterfly(fl);sparkle(fl,5);
 const cl=layer(q('#closing .card'));sparkle(cl,8);
 const m=q('#mono');m.textContent=m.textContent.trim().replace(/\s+/g,' & ');
 qa('#confirm .confirm-group').forEach(g=>{let a=q('.btn',g),seal=mk('span','wax-seal');seal.textContent=groom[0]+' & '+bride[0];a.before(seal);if(a.hasAttribute('href')){a.addEventListener('click',()=>{seal.classList.remove('seal-open');void seal.offsetWidth;seal.classList.add('seal-open')})}});
 qa('.countdown strong').forEach(n=>{let prev=n.textContent;new MutationObserver(()=>{let now=n.textContent;if(now===prev)return;prev=now;if(!n.closest('.motion-active'))return;n.classList.remove('flip-tick');void n.offsetWidth;n.classList.add('flip-tick')}).observe(n,{childList:true,characterData:true,subtree:true})});
 let frame=0;const shift=()=>{frame=0;if(reduce.matches)return;qa('.sec .card.motion-active').forEach(c=>{let b=c.getBoundingClientRect(),dy=Math.max(-10,Math.min(10,(b.top+b.height/2-innerHeight/2)*.035));c.style.setProperty('--parallax',dy.toFixed(1)+'px')})};window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(shift)},{passive:true});shift();
})();
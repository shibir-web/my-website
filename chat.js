(function(){
/* ================= SETTINGS ================= */
const CFG={
  TG_WORKER:"",      /* Cloudflare Worker URL, e.g. https://medix-notify.yourname.workers.dev */
  PAUSE_MIN:15,      /* after the admin replies (or "Talk to Admin" is used) the bot stays quiet this many minutes */
  NOTIFY_GAP_MIN:1   /* minimum gap between Telegram alerts for the same user */
};

/* ================= STATIC ANSWERS (edit freely) ================= */
const TXT={
  welcome:"Hi! Ask me anything about the website: departments, subjects & books, 3D models, exams, notices or contact info. If you need the admin personally, tap 'Talk to Admin'.",
  exam:"Weekly Exam: open the menu (☰), then PRACTICE, then Weekly Exam. To sit an exam you apply on the exam page and the admin approves your application. Your identity (KYC) must be approved first. Results appear after they are published.",
  about:"MEDIX FORUM is the study forum of Bangladesh Islami Chhatrashibir, IHT Branch, Rajshahi. It has first-year books and PDFs, board questions, a weekly exam, 3D anatomy models, teacher sheets and notices. President: Sakibur Rahman Siam. Secretary: Masum Reza (see the About tab).",
  login:"Sign in with Email or Google, then create your profile (photo, name, mobile) to enter the site. Forgot your password? Tap 'Forgot password?' on the sign-in screen. You can edit your profile from the menu (☰), then My Profile.",
  app:"If your browser shows 'Install app' or 'Add to Home screen' in its menu, you can add this site to your phone like an app.",
  chat:"You can chat with me here anytime. For the admin personally, tap 'Talk to Admin' and I will alert them.",
  thanks:"You're welcome! Ask me anything else about the site.",
  hello:"Assalamu alaikum! I'm the MEDIX assistant. Ask me about departments, subjects, books, exams, 3D models, notices or contact info.",
  help:"I can tell you about: departments & careers, first-year subjects & books, board questions, the weekly exam, 3D models and any anatomy topic (try 'What is the nephron?'), notices, teachers, contact info and login help. For the admin, tap 'Talk to Admin'.",
  fallback:"Sorry, I couldn't find that. Try asking about departments, subjects & books, 3D models, exams, notices or contact. If you need the admin personally, tap 'Talk to Admin' and I'll alert them right away."
};

/* ================= SETUP ================= */
if(typeof firebase==='undefined'||!firebase.apps.length)return; /* Firebase off (e.g. localhost): chat stays disabled, rest of the site works */
const auth=firebase.auth(), db=firebase.firestore(), FV=firebase.firestore.FieldValue;
const el=id=>document.getElementById(id);
const baseTitle=document.title;
let me=null,isAdmin=false,uname='',openUid=null,myChat=null;
let unMsgs=null,unList=null,unMine=null,lastTotal=-1;
let msgsCache=[],botBusy=false,talkLock=false;

/*BRAIN-START*/
const isBn=s=>/[\u0980-\u09FF]/.test(s);
const norm=t=>' '+String(t||'').toLowerCase().replace(/[^a-z0-9\u0980-\u09FF]+/g,' ').replace(/\s+/g,' ').trim()+' ';
const hasK=(n,k)=>{
  k=norm(k).trim();if(!k)return false;
  if(isBn(k))return n.includes(k);
  const v=[k,k+'s',k+'es'];if(k.length>3&&k.endsWith('s'))v.push(k.slice(0,-1));
  return v.some(x=>n.includes(' '+x+' '));
};
const anyK=(n,a)=>a.some(k=>hasK(n,k));
const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const lst=s=>String(s||'').split('|').map(x=>x.trim()).filter(Boolean);
const cut=(s,m)=>s.length>m?s.slice(0,m-1).trimEnd()+'…':s;
/* live data of the website (so the bot always matches what the site shows) */
const g={
 get dept(){return typeof D!=='undefined'?D:[]},
 get notices(){return typeof NOTICES!=='undefined'?NOTICES:[]},
 get contact(){return typeof CONTACT!=='undefined'?CONTACT:[]},
 get subjects(){return typeof SUBJECTS!=='undefined'?SUBJECTS:[]},
 get board(){return typeof BOARD_Q!=='undefined'?BOARD_Q:null},
 get teachers(){return typeof TEACHERS!=='undefined'?TEACHERS:[]},
 get ap(){return typeof AP_SYSTEMS!=='undefined'?AP_SYSTEMS:[]},
 get info(){return typeof TOPIC_INFO!=='undefined'?TOPIC_INFO:{}}
};
/* --- wants the admin personally? --- */
const ADMIN_W=['admin','administrator','owner','human','real person','অ্যাডমিন','এডমিন','এ্যাডমিন'];
const TALK_W=['talk','speak','chat','contact','reach','call','message','connect','meet','want','need','কথা','বলতে','যোগাযোগ','চাই','দরকার'];
const wantAdmin=n=>(anyK(n,ADMIN_W)&&anyK(n,TALK_W))||anyK(n,['talk to someone','speak to someone','talk to a person','speak to a person']);
/* --- departments --- */
const DSYN={'laboratory':['lab','laboratory','pathology'],'radiology & imaging':['radiology','imaging','x ray','xray','ct scan','mri','ultrasound','sonography'],'radiotherapy':['radiotherapy','oncology'],'physiotherapy':['physiotherapy','physio','physical therapy'],'dental technology':['dental','dentist','denture'],'pharmacy':['pharmacy','pharmacist','pharma']};
function deptMatches(n){
  const all=g.dept;
  let m=all.filter(d=>hasK(n,d.s)||(DSYN[d.s.toLowerCase()]||[]).some(k=>hasK(n,k)));
  if(!m.length&&hasK(n,'medical technology'))m=all.filter(d=>d.t==='Medical Technology');
  return m;
}
function deptAns(d,n){
  if(anyK(n,['career','job','work','চাকরি','ক্যারিয়ার']))return d.n+'\nCareers: '+lst(d.c).join(', ')+'.\nWhere you can work: '+lst(d.w).join(', ')+'.';
  if(anyK(n,['further','higher','bsc','msc','mph','pharm','পড়াশোনা']))return d.n+'\nFurther study: '+lst(d.f).join(', ')+'.';
  if(anyK(n,['year','subject','syllabus','semester','বর্ষ','সিলেবাস']))return d.n+'\n2nd year: '+lst(d.y2).join(', ')+'.\n3rd year: '+lst(d.y3).join(', ')+'.\n4th year: '+lst(d.y4).join(', ')+'.\n(1st year: '+lst((typeof Y1!=='undefined'?Y1:'').replace(/, /g,'|')).join(', ')+')';
  return d.n+'\n'+d.a+'\nCareers include '+lst(d.c).slice(0,3).join(', ')+'. Ask me about careers, further study or year-wise subjects. Details: Depts tab → '+d.s+'.';
}
/* --- anatomy systems & topics --- */
function sysHit(n,s){
  const words=norm(s.name).trim().split(' ').filter(w=>w.length>3&&w!=='system'&&w!=='and');
  return words.some(w=>hasK(n,w));
}
function findTopic(n){
  let best=null;
  g.ap.forEach(s=>(s.topics||[]).forEach(t=>{
    const k=norm(t).trim();
    if(k.length<3||!hasK(n,k))return;
    const sc=k.length+(sysHit(n,s)?100:0);
    if(!best||sc>best.sc)best={s,t,sc};
  }));
  return best;
}
const FW=['function','role','does','work','কাজ'],CW=['composition','parts','part','structure','components','consist','গঠন','অংশ'],XW=['classification','classify','types','type','প্রকার'],PW=['important','points','facts','key','গুরুত্বপূর্ণ'],MW=['clinical','disease','disorder','problem','রোগ','সমস্যা'];
function sysAns(s){
  return (s.icon||'')+' '+s.name+': '+(s.definition||'')+'\nParts: '+(s.composition||[]).slice(0,8).join(', ')+'\nTopics: '+(s.topics||[]).join(', ')+'\n\nOpen the Anatomy tab → '+s.name+' to read notes and see the 3D model.';
}
function topicAns(b,n){
  const s=b.s,t=b.t,d=(g.info[s.name]||{})[t];
  if(!d)return sysAns(s);
  const out=[],L=(k,lab)=>{if(d[k])out.push(lab+': '+lst(d[k]).join(', '))};
  if(anyK(n,FW))L('func','Functions');
  if(anyK(n,CW))L('comp','Composition');
  if(anyK(n,XW))L('cls','Classification');
  if(anyK(n,PW))L('pts','Important points');
  if(anyK(n,MW))L('clin','Clinical importance');
  if(!out.length){if(d.def)out.push(d.def);if(d.func)out.push('Functions: '+lst(d.func).slice(0,4).join(', '))}
  return (s.icon||'')+' '+t+' ('+s.name+')\n'+out.join('\n')+'\n\nFull notes: Anatomy tab → '+s.name+' → '+t+'.';
}
/* --- subjects & books --- */
const SUBK={'anatomy':['anatomy'],'physiology':['physiology'],'community medicine':['community medicine','community'],'basic computer science':['computer','ict','basic computer science'],'english':['english']};
const BOOKW=['book','pdf','download','reference','বই','পিডিএফ'];
function bookLine(s){
  if(!s.books)return s.n+': '+(s.link?'PDF available':'PDF coming soon');
  return s.n+': '+s.books.map(b=>b.vols?b.n+' ('+b.vols.map(v=>v.n+(v.link?'':' – soon')).join(', ')+')':b.n+(b.link?'':' – soon')).join('; ');
}
/* --- main brain --- */
function answerFor(q){
  const n=norm(q),words=n.trim().split(' ').length;
  if(wantAdmin(n))return {handoff:true};
  if(words<=5&&anyK(n,['thanks','thank','thank you','ধন্যবাদ','জাজাকাল্লাহ']))return {text:TXT.thanks};
  if(words<=5&&anyK(n,['hi','hello','hey','salam','assalamu','assalamualaikum','সালাম','হ্যালো','হাই']))return {text:TXT.hello};
  if(anyK(n,['help','what can you do','what do you do','সাহায্য']))return {text:TXT.help};
  /* departments */
  const dm=deptMatches(n);
  if(dm.length===1)return {text:deptAns(dm[0],n)};
  if(dm.length>1)return {text:'These departments match: '+dm.map(d=>d.n).join('; ')+'. Tell me which one and I will share details (Depts tab has all of them).'};
  /* anatomy topic / system */
  const tb=findTopic(n);
  if(tb)return {text:topicAns(tb,n)};
  const sm=g.ap.filter(s=>sysHit(n,s));
  if(sm.length)return {text:sysAns(sm[0])};
  /* exam, board questions */
  if(anyK(n,['exam','weekly','test','quiz','result','results','kyc','পরীক্ষা','এক্সাম','রেজাল্ট']))return {text:TXT.exam};
  const bq=g.board;
  if(bq&&anyK(n,['board','previous year','past paper','প্রশ্ন','বোর্ড']))return {text:bq.n+' are in the menu (☰) under PRACTICE for: '+bq.subs.map(x=>x.n).join(', ')+'.'};
  /* subjects & books */
  const sub=g.subjects.filter(s=>(SUBK[s.n.toLowerCase()]||[s.n.toLowerCase()]).some(k=>hasK(n,k)));
  const bookAsk=anyK(n,BOOKW);
  if(bookAsk&&sub.length)return {text:cut(sub.map(bookLine).join('\n')+'\n\nFind them in the menu (☰) under FIRST YEAR SUBJECTS.',1000)};
  if(bookAsk)return {text:cut(g.subjects.map(bookLine).join('\n')+'\n\nFind them in the menu (☰) under FIRST YEAR SUBJECTS.',1000)};
  if(anyK(n,['first year','1st year','subjects','subject','প্রথম বর্ষ','সাবজেক্ট','বিষয়'])||(sub.length&&!anyK(n,['anatomy','physiology']))){
    if(sub.length&&!anyK(n,['first year','1st year','subjects','subject']))return {text:cut(sub.map(bookLine).join('\n'),900)};
    return {text:'First-year subjects: '+g.subjects.map(s=>s.n).join(', ')+'. Books and PDFs are in the menu (☰) under FIRST YEAR SUBJECTS.'};
  }
  if(anyK(n,['departments','department','dept','course','courses','diploma','ডিপার্টমেন্ট','বিভাগ']))return {text:'We offer a 4-year diploma with '+g.dept.length+' departments: '+g.dept.map(d=>d.n).join('; ')+'. Tap the Depts tab for details, or ask me about one (careers, further study, year-wise subjects).'};
  /* anatomy overview */
  if(anyK(n,['anatomy','physiology','3d','model','body system','human body','এনাটমি','থ্রিডি']))return {text:'The Anatomy tab has '+g.ap.length+' body systems: '+g.ap.map(s=>s.name.replace(/ System$/,'')).join(', ')+'. Tap a system to read notes and see its 3D model (drag to rotate, pinch to zoom). Ask me about any system or topic, for example "What is the nephron?".'};
  /* teachers, tutorials */
  if(anyK(n,['teacher','sheet','tutorial','slide','class','স্যার','শীট']))return {text:'The Teachers tab has Teacher\'s Sheets ('+(g.teachers.map(t=>t.n).join(', ')||'coming soon')+') and Tutorial / Class Slides by subject and topic. Some topics may still be empty.'};
  /* notices */
  if(anyK(n,['notice','announcement','news','jubilee','event','নোটিশ']))return {text:cut(g.notices.slice(-3).reverse().map(x=>x.date+': '+x.title+' — '+cut(strip(x.text),110)).join('\n'),900)+'\n\nSee the Notice tab for all.'};
  /* contact */
  if(anyK(n,['contact','phone','number','call','email','mail','whatsapp','facebook','address','location','যোগাযোগ','ফোন','নম্বর','ঠিকানা']))return {text:g.contact.map(c=>c[0]+': '+strip(c[1])).join('\n')+'\n\nMore in the Contact tab.'};
  /* about, login, app, chat */
  if(anyK(n,['about','who are you','organization','organisation','president','secretary','leader','shibir','chhatrashibir','সভাপতি','সেক্রেটারি','শিবির']))return {text:TXT.about};
  if(anyK(n,['login','log in','sign in','signin','password','account','profile','register','sign up','লগইন','পাসওয়ার্ড','প্রোফাইল']))return {text:TXT.login};
  if(anyK(n,['app','install','apk','অ্যাপ']))return {text:TXT.app};
  if(anyK(n,['admin','অ্যাডমিন','এডমিন']))return {text:'The admin manages this forum. I can answer most questions about the site right away. If you need the admin personally, tap \'Talk to Admin\' and I will alert them.'};
  if(anyK(n,['chat','bot','robot']))return {text:TXT.chat};
  return {text:TXT.fallback};
}
/*BRAIN-END*/

/* ================= HELPERS ================= */
function beep(){try{const c=new(window.AudioContext||window.webkitAudioContext)();const o=c.createOscillator(),gn=c.createGain();o.connect(gn);gn.connect(c.destination);o.frequency.value=880;gn.gain.setValueAtTime(.15,c.currentTime);gn.gain.exponentialRampToValueAtTime(.001,c.currentTime+.4);o.start();o.stop(c.currentTime+.4)}catch(e){}}
function setBadge(n){document.querySelectorAll('.chat-badge').forEach(b=>{b.textContent=n>99?'99+':n;b.style.display=n?'inline-block':'none'});document.title=n?'('+n+') '+baseTitle:baseTitle}
function fmt(ts){if(!ts||!ts.toDate)return'';const d=ts.toDate(),n=new Date();const t=d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});return d.toDateString()===n.toDateString()?t:d.toLocaleDateString('en-US',{day:'numeric',month:'short'})+' '+t}
function stop(){[unMsgs,unList,unMine].forEach(f=>f&&f());unMsgs=unList=unMine=null;openUid=null;myChat=null;lastTotal=-1;msgsCache=[];setBadge(0)}

/* ================= BOT: answers instantly, alerts the admin only when asked ================= */
function maybeBot(){
  if(isAdmin||!me||botBusy)return;
  const u=[...msgsCache].reverse().find(x=>x.from==='user');
  if(!u)return;
  if(msgsCache.some(x=>x.from!=='user'&&x.ms>=u.ms))return;                       /* already answered */
  const now=Date.now(),win=CFG.PAUSE_MIN*60000;
  if(msgsCache.some(x=>(x.from==='admin'||x.urgent)&&now-x.ms<win))return;        /* admin is handling this chat */
  botBusy=true;
  const r=answerFor(u.text);
  const text=r.handoff
    ?'🤖 Okay! I have alerted the admin. They will reply here as soon as they are available. Meanwhile you can ask me anything about the site.'
    :'🤖 '+r.text;
  setTimeout(()=>{
    db.collection('chats').doc(me.uid).collection('messages').add({text:text.slice(0,1150),from:'bot',uid:me.uid,time:FV.serverTimestamp()})
      .then(()=>{if(r.handoff)notify(u.text,true)})
      .catch(e=>console.warn('bot',e)).then(()=>{botBusy=false});
  },700);
}

/* ================= TELEGRAM ALERT (through your Cloudflare Worker) ================= */
async function notify(text,urgent){
  if(!CFG.TG_WORKER||!me||isAdmin)return;
  const last=(myChat&&myChat.lastNotify)||0;
  if(Date.now()-last<CFG.NOTIFY_GAP_MIN*60000)return;
  try{
    const tok=await me.getIdToken();
    const r=await fetch(CFG.TG_WORKER,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({name:uname,text:String(text).slice(0,300),urgent:!!urgent})});
    if(r.ok)db.collection('chats').doc(me.uid).set({lastNotify:Date.now()},{merge:true}).catch(()=>{});
  }catch(e){console.warn('notify',e)}
}

/* ================= THREAD ================= */
function startThread(uid,title){
  unMsgs&&unMsgs();openUid=uid;el('cTitle').textContent=title;el('cMsgs').innerHTML='';
  const mine=isAdmin?'admin':'user';
  clearUnread(uid);
  unMsgs=db.collection('chats').doc(uid).collection('messages').orderBy('time').limitToLast(200).onSnapshot(snap=>{
    const box=el('cMsgs');box.innerHTML='';
    msgsCache=[];
    if(snap.empty){box.innerHTML='<div class="cempty">'+(isAdmin?'No messages yet':TXT.welcome)+'</div>'}
    snap.docs.forEach(d=>{
      const m=d.data({serverTimestamps:'estimate'});
      msgsCache.push({from:m.from,text:m.text,urgent:!!m.urgent,ms:m.time&&m.time.toMillis?m.time.toMillis():Date.now()});
      const div=document.createElement('div');div.className='cm '+(m.from===mine?'mine':'theirs');
      div.appendChild(document.createTextNode(m.text));
      const s=document.createElement('small');s.textContent=(m.from==='bot'?'Assistant bot • ':'')+fmt(m.time);div.appendChild(s);
      if(isAdmin){const x=document.createElement('button');x.className='cx';x.textContent='×';x.title='Delete';x.onclick=()=>{if(confirm('Delete this message?'))d.ref.delete()};div.appendChild(x)}
      box.appendChild(div);
    });
    box.scrollTop=box.scrollHeight;
    if(snap.docChanges().some(c=>c.type==='added'&&c.doc.data().from!==mine&&!snap.metadata.fromCache))clearUnread(uid);
    maybeBot();
  },e=>console.warn('chat',e));
}
function clearUnread(uid){if(!uid)return;db.collection('chats').doc(uid).set({[isAdmin?'unreadAdmin':'unreadUser']:0},{merge:true}).catch(()=>{})}

/* ================= ADMIN INBOX ================= */
function startList(){
  el('cAdminList').style.display='block';el('cThread').style.display='none';openUid=null;
  unList=db.collection('chats').orderBy('lastTime','desc').limit(100).onSnapshot(snap=>{
    const box=el('cList');box.innerHTML='';let total=0;
    if(snap.empty)box.innerHTML='<div class="cempty">No one has messaged yet</div>';
    snap.docs.forEach(d=>{
      const c=d.data({serverTimestamps:'estimate'});const un=c.unreadAdmin||0;total+=un;
      const it=document.createElement('div');it.className='citem'+(un?' un':'');
      const m=document.createElement('div');m.className='cm2';
      const b=document.createElement('b');b.textContent=c.name||c.email||'User';
      const s=document.createElement('small');s.textContent=c.lastMsg||'';
      m.append(b,s);
      const t=document.createElement('time');t.textContent=fmt(c.lastTime);
      it.append(m,t);
      if(un){const bd=document.createElement('em');bd.className='chat-badge';bd.style.display='inline-block';bd.textContent=un;it.appendChild(bd)}
      it.onclick=()=>{el('cAdminList').style.display='none';el('cThread').style.display='block';el('cBack').style.display='inline-block';startThread(d.id,(c.name||c.email||'User')+(c.email?' • '+c.email:''))};
      box.appendChild(it);
    });
    if(lastTotal>=0&&total>lastTotal)beep();
    lastTotal=total;setBadge(total);
  },e=>console.warn('inbox',e));
}
el('cBack').onclick=()=>{unMsgs&&unMsgs();unMsgs=null;openUid=null;el('cBack').style.display='none';el('cThread').style.display='none';el('cAdminList').style.display='block'};

/* ================= USER SIDE ================= */
function startMine(){
  startThread(me.uid,'Admin & Assistant');
  unMine=db.collection('chats').doc(me.uid).onSnapshot(s=>{
    myChat=s.exists?s.data():null;const n=myChat?(myChat.unreadUser||0):0;
    const onChat=location.hash==='#chat';
    if(lastTotal>=0&&n>lastTotal&&!onChat)beep();
    lastTotal=n;setBadge(onChat?0:n);
  });
}
/* quick topic chips + "Talk to Admin" button (created by JS, no HTML edit needed) */
let userBar=null;
(function(){
  const form=document.querySelector('#cThread .cform');if(!form)return;
  userBar=document.createElement('div');userBar.style.cssText='display:none;padding:8px 10px 0;border-top:1px solid var(--line);background:var(--card)';
  const chips=document.createElement('div');chips.style.cssText='display:flex;gap:6px;overflow-x:auto;padding-bottom:6px';
  ['Departments','Subjects & books','3D models','Weekly exam','Notices','Contact'].forEach(t=>{
    const c=document.createElement('button');c.type='button';c.textContent=t;
    c.style.cssText='flex:none;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--soft);color:var(--gold2);font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap';
    c.onclick=()=>{el('cIn').value=t;send()};
    chips.appendChild(c);
  });
  const b=document.createElement('button');b.id='cTalk';b.type='button';b.textContent='🔔 Talk to Admin';
  b.style.cssText='width:100%;padding:9px;border-radius:12px;border:1px solid var(--zar);background:var(--warn-bg);color:var(--zar-d);font:inherit;font-weight:700;cursor:pointer';
  userBar.append(chips,b);
  form.parentNode.insertBefore(userBar,form);
  b.onclick=async()=>{
    if(!me||isAdmin||talkLock)return;
    talkLock=true;b.disabled=true;b.style.opacity='.6';
    const cref=db.collection('chats').doc(me.uid),batch=db.batch();
    const t1='I would like to talk to the admin.';
    batch.set(cref.collection('messages').doc(),{text:t1,from:'user',uid:me.uid,urgent:true,time:FV.serverTimestamp()});
    batch.set(cref.collection('messages').doc(),{text:'🤖 Thanks! I have alerted the admin. They will reply here as soon as they are available. Meanwhile you can ask me anything about the site.',from:'bot',uid:me.uid,time:FV.serverTimestamp()});
    batch.set(cref,{uid:me.uid,name:uname,email:me.email||'',lastMsg:t1,lastTime:FV.serverTimestamp(),unreadAdmin:FV.increment(1),unreadUser:0},{merge:true});
    try{await batch.commit();notify(t1,true)}catch(e){alert('Could not alert the admin. Please try again.');console.warn(e)}
    setTimeout(()=>{talkLock=false;b.disabled=false;b.style.opacity='1'},30000);
  };
})();

/* ================= SEND ================= */
async function send(){
  const inp=el('cIn');const text=inp.value.trim().slice(0,500);
  const uid=isAdmin?openUid:(me&&me.uid);
  if(!text||!me||!uid)return;
  inp.value='';
  const cref=db.collection('chats').doc(uid),mref=cref.collection('messages').doc();
  const batch=db.batch();
  batch.set(mref,{text,from:isAdmin?'admin':'user',uid:me.uid,time:FV.serverTimestamp()});
  const meta={lastMsg:text.slice(0,80),lastTime:FV.serverTimestamp()};
  if(isAdmin){meta.unreadUser=FV.increment(1);meta.unreadAdmin=0}
  else Object.assign(meta,{uid:me.uid,name:uname,email:me.email||'',unreadAdmin:FV.increment(1),unreadUser:0});
  batch.set(cref,meta,{merge:true});
  try{await batch.commit()}catch(e){alert('Message failed to send. Please try again.');inp.value=text;console.warn(e)}
}
el('cSend').onclick=send;
el('cIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});

/* ================= AUTH ================= */
auth.onAuthStateChanged(async u=>{
  stop();me=u;
  if(userBar)userBar.style.display='none';
  if(!u)return;
  isAdmin=u.email===ADMIN_EMAIL;
  uname=u.displayName||u.email||'User';
  try{const p=await db.collection('profiles').doc(u.uid).get();if(p.exists&&p.data().name)uname=p.data().name}catch(e){}
  if(isAdmin)startList();
  else{el('cAdminList').style.display='none';el('cThread').style.display='block';el('cBack').style.display='none';if(userBar)userBar.style.display='block';startMine()}
});
addEventListener('hashchange',()=>{if(!isAdmin&&me&&location.hash==='#chat'){clearUnread(me.uid);setBadge(0)}});
})();
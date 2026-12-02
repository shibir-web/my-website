(function(){
/* ================= সেটিংস ================= */
const CFG={
  TG_WORKER:"https://medix-telegram-notify.tanvirahmedsifat8.workers.dev",
  PAUSE_MIN:5,
  NOTIFY_GAP_MIN:0
};

/* ================= বটের বাংলা উত্তর ================= */
const TXT={
  welcome:"আসসালামু আলাইকুম! আমি MEDIX FORUM-এর AI সহকারী। বিভাগ, বিষয় ও বই, ৩ডি অ্যানাটমি মডেল, পরীক্ষা, নোটিশ—পাশাপাশি Anatomy, Physiology, Community Medicine, English, Computer বা পড়াশোনা ও মনের যেকোনো কথা আমাকে নির্দ্বিধায় জিজ্ঞেস করতে পারেন। অ্যাডমিনের সঙ্গে সরাসরি কথা বলতে চাইলে নিচের 'অ্যাডমিনের সঙ্গে কথা বলুন' বাটনে চাপ দিন।",

  exam:"সাপ্তাহিক পরীক্ষা দিতে মেনু (☰) খুলে অনুশীলন বিভাগের অধীনে সাপ্তাহিক পরীক্ষা অপশনে যান। পরীক্ষায় অংশ নিতে পরীক্ষার পেজে আবেদন করতে হবে এবং অ্যাডমিন আবেদন অনুমোদন করবেন। তার আগে আপনার পরিচয় যাচাই (KYC) অনুমোদিত হতে হবে। ফলাফল প্রকাশের পর দেখতে পারবেন।",

  about:"MEDIX FORUM হলো বাংলাদেশ ইসলামী ছাত্রশিবির, আইএইচটি শাখা, রাজশাহীর শিক্ষামূলক প্ল্যাটফর্ম। এখানে প্রথম বর্ষের বই ও পিডিএফ, বোর্ড প্রশ্ন, সাপ্তাহিক পরীক্ষা, ৩ডি অ্যানাটমি মডেল, শিক্ষকদের শিট এবং নোটিশ পাওয়া যায়। সভাপতি: Sakibur Rahman Siam। সেক্রেটারি: Masum Reza। বিস্তারিত পরিচিতি বিভাগে দেখুন।",

  login:"ইমেইল অথবা গুগল অ্যাকাউন্ট দিয়ে প্রবেশ করুন। এরপর নিজের প্রোফাইল তৈরি করুন। প্রোফাইলে ছবি, নাম ও মোবাইল নম্বর যুক্ত করুন। পাসওয়ার্ড ভুলে গেলে প্রবেশ পেজে 'পাসওয়ার্ড ভুলে গেছেন?' অপশনে চাপ দিন। প্রোফাইল পরিবর্তন করতে মেনু (☰) থেকে 'আমার প্রোফাইল' নির্বাচন করুন।",

  app:"আপনার ব্রাউজারের মেনুতে 'অ্যাপ ইনস্টল করুন' অথবা 'হোম স্ক্রিনে যোগ করুন' অপশন দেখালে সেটিতে চাপ দিন। তাহলে ওয়েবসাইটটি ফোনে অ্যাপের মতো ব্যবহার করতে পারবেন।",

  chat:"আপনি যেকোনো সময় এখানে আমার সঙ্গে পড়াশোনা বা মনের যেকোনো কথা বলতে পারেন। অ্যাডমিনের সঙ্গে সরাসরি কথা বলতে চাইলে 'অ্যাডমিনের সঙ্গে কথা বলুন' বাটনে চাপ দিন। আমি তাঁকে আপনার অনুরোধ জানিয়ে দেব।",

  adminInfo:"অ্যাডমিন এই ফোরাম পরিচালনা করেন। ওয়েবসাইট বা পড়াশোনা বিষয়ক যেকোনো প্রশ্নের উত্তর আমি এখনই দিতে পারি। সরাসরি অ্যাডমিনের সঙ্গে কথা বলতে নিচের বাটনে চাপ দিন।",

  thanks:"আপনাকেও ধন্যবাদ! আরও কিছু জানার থাকলে বা কথা বলতে চাইলে নির্দ্বিধায় লিখুন।",

  hello:"ওয়া আলাইকুমুস সালাম! আমি MEDIX FORUM-এর AI সহকারী। বিভাগ, বই, পরীক্ষা, ৩ডি মডেল কিংবা Anatomy, Physiology, Community Medicine, English, Computer—যেকোনো প্রশ্ন করুন বা মনের কথা শেয়ার করুন!",

  help:"আমি আপনাকে যেসব বিষয়ে সাহায্য করতে পারি:\n\n১. বিভাগ ও ক্যারিয়ার\n২. প্রথম বর্ষের বিষয় ও বই\n৩. বোর্ড পরীক্ষার প্রশ্ন ও সাপ্তাহিক পরীক্ষা\n৪. ৩ডি অ্যানাটমি মডেল ও মানবদেহের সিস্টেম\n৫. Anatomy, Physiology, Community Medicine, English ও Computer-এর যেকোনো প্রশ্ন\n৬. পড়াশোনার চাপ বা সুখ-দুঃখের আলাপ\n৭. নোটিশ, শিক্ষকদের শিট ও যোগাযোগ\n\nঅ্যাডমিনের সঙ্গে সরাসরি কথা বলতে নিচের বাটনে চাপ দিন।",

  fallback:"দুঃখিত, এই মুহূর্তে AI সার্ভারের সাথে সংযোগ হতে একটু সমস্যা হচ্ছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা প্রয়োজনে নিচের বাটনে চাপ দিয়ে অ্যাডমিনের সঙ্গে কথা বলুন।"
};

/* ================= সেটআপ ================= */
if(typeof firebase==='undefined'||!firebase.apps.length)return;

const auth=firebase.auth(), db=firebase.firestore(), FV=firebase.firestore.FieldValue;
const el=id=>document.getElementById(id);
const baseTitle=document.title;

let me=null,isAdmin=false,uname='',openUid=null,myChat=null;
let unMsgs=null,unList=null,unMine=null,lastTotal=-1;
let msgsCache=[],botBusy=false,talkLock=false;

/* ================= অ্যাডমিনকে জানানোর বার্তা ================= */
const ackText=()=>CFG.TG_WORKER
  ?'🤖 ঠিক আছে! আপনার অনুরোধ অ্যাডমিনকে জানিয়ে দিয়েছি। তিনি সুযোগ পেলেই এখানে উত্তর দেবেন। এর মধ্যে ওয়েবসাইট বা পড়াশোনা সম্পর্কে যেকোনো প্রশ্ন আমাকে করতে পারেন।'
  :'🤖 ঠিক আছে! আপনার অনুরোধ অ্যাডমিনের ইনবক্সে পাঠানো হয়েছে। তিনি ওয়েবসাইটে প্রবেশ করলে এখানে উত্তর দেবেন। এর মধ্যে যেকোনো প্রশ্ন আমাকে করতে পারেন।';

/* ================= বাংলা ভাষা শনাক্তকরণ ================= */
const isBn=s=>/[\u0980-\u09FF]/.test(s);

const norm=t=>' '+String(t||'').toLowerCase().replace(/[^a-z0-9\u0980-\u09FF]+/g,' ').replace(/\s+/g,' ').trim()+' ';

const hasK=(n,k)=>{
  k=norm(k).trim();
  if(!k)return false;
  if(isBn(k))return n.includes(k);
  const v=[k,k+'s',k+'es'];
  if(k.length>3&&k.endsWith('s'))v.push(k.slice(0,-1));
  return v.some(x=>n.includes(' '+x+' '));
};

const anyK=(n,a)=>a.some(k=>hasK(n,k));
const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const lst=s=>String(s||'').split('|').map(x=>x.trim()).filter(Boolean);
const cut=(s,m)=>s.length>m?s.slice(0,m-1).trimEnd()+'…':s;

/* ================= বাংলা শব্দের ইংরেজি সমার্থক ================= */
const ALIAS={
  'হার্ট':'heart','হৃদপিণ্ড':'heart','হৃৎপিণ্ড':'heart',
  'রক্ত':'blood','মস্তিষ্ক':'brain','ব্রেইন':'brain',
  'নিউরন':'neuron','কিডনি':'kidney','বৃক্ক':'kidney',
  'নেফ্রন':'nephron','ফুসফুস':'lungs','লাংস':'lungs',
  'লিভার':'liver','যকৃত':'liver','পাকস্থলী':'stomach',
  'স্টমাক':'stomach','অগ্ন্যাশয়':'pancreas',
  'প্যানক্রিয়াস':'pancreas','থাইরয়েড':'thyroid',
  'প্লীহা':'spleen','থাইমাস':'thymus','হাড়':'bones',
  'জয়েন্ট':'joints','সন্ধি':'joints','খুলি':'skull',
  'চুল':'hair','নখ':'nails','ত্বক':'epidermis',
  'স্নায়ু':'nervous','শ্বাস':'respiratory',
  'পরিপাক':'digestive','মূত্র':'urinary',
  'কঙ্কাল':'skeletal','পেশি':'muscular','পেশী':'muscular',
  'হরমোন':'hormones','প্রজনন':'reproductive',
  'রোগ প্রতিরোধ':'immune','লসিকা':'lymphatic',
  'রক্তসংবহন':'cardiovascular'
};

const addAlias=n=>{
  let x=n;
  for(const k in ALIAS){
    if(n.includes(k))x+=ALIAS[k]+' ';
  }
  return x;
};

/* ================= ওয়েবসাইটের তথ্য ================= */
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

/* ================= বাংলা শব্দে অ্যাডমিন চাওয়া ================= */
const ADMIN_W=[
 'admin','administrator','owner','human','real person',
 'অ্যাডমিন','এডমিন','এ্যাডমিন','কর্তৃপক্ষ'
];

const TALK_W=[
 'talk','speak','chat','contact','reach','call','message',
 'connect','meet','want','need','কথা','বলতে','যোগাযোগ',
 'চাই','দরকার','জানাতে','বলুন'
];

const wantAdmin=n=>
 (anyK(n,ADMIN_W)&&anyK(n,TALK_W))||
 anyK(n,[
 'talk to someone','speak to someone',
 'talk to a person','speak to a person'
 ]);

/* ================= বিভাগসমূহ ================= */
const DSYN={
 'laboratory':['lab','laboratory','pathology','ল্যাব','ল্যাবরেটরি','প্যাথলজি'],
 'radiology & imaging':['radiology','imaging','x ray','xray','ct scan','mri','ultrasound','sonography','রেডিওলজি','ইমেজিং','এক্স রে','আল্ট্রাসনোগ্রাফি'],
 'radiotherapy':['radiotherapy','oncology','রেডিওথেরাপি'],
 'physiotherapy':['physiotherapy','physio','physical therapy','ফিজিওথেরাপি'],
 'dental technology':['dental','dentist','denture','ডেন্টাল','দাঁত'],
 'pharmacy':['pharmacy','pharmacist','pharma','ফার্মেসি','ফার্মাসিস্ট']
};

function deptMatches(n){
  const all=g.dept;
  let m=all.filter(d=>
    hasK(n,d.s)||
    (DSYN[d.s.toLowerCase()]||[]).some(k=>hasK(n,k))
  );

  if(!m.length&&(hasK(n,'medical technology')||hasK(n,'মেডিকেল টেকনোলজি'))){
    m=all.filter(d=>d.t==='Medical Technology');
  }
  return m;
}

function deptAns(d,n){
  if(anyK(n,['career','job','work','চাকরি','ক্যারিয়ার','কাজ'])){
    return d.n+'\nক্যারিয়ার: '+lst(d.c).join(', ')+'।\nকর্মক্ষেত্র: '+lst(d.w).join(', ')+'।';
  }

  if(anyK(n,['further','higher','bsc','msc','mph','pharm','পড়াশোনা','উচ্চশিক্ষা'])){
    return d.n+'\nউচ্চশিক্ষার সুযোগ: '+lst(d.f).join(', ')+'।';
  }

  if(anyK(n,['year','subject','syllabus','semester','বর্ষ','সিলেবাস','বিষয়'])){
    return d.n+
    '\n২য় বর্ষের বিষয়: '+lst(d.y2).join(', ')+'।'+
    '\n৩য় বর্ষের বিষয়: '+lst(d.y3).join(', ')+'।'+
    '\n৪র্থ বর্ষের বিষয়: '+lst(d.y4).join(', ')+'।'+
    '\n(১ম বর্ষ: '+lst((typeof Y1!=='undefined'?Y1:'').replace(/, /g,'|')).join(', ')+')';
  }

  return d.n+'\n'+d.a+
  '\nক্যারিয়ারের সুযোগ: '+lst(d.c).slice(0,3).join(', ')+
  '। ক্যারিয়ার, উচ্চশিক্ষা অথবা বর্ষ অনুযায়ী বিষয় জানতে চাইলে প্রশ্ন করুন।'+
  '\nবিস্তারিত জানতে বিভাগসমূহ ট্যাব → '+d.s+' দেখুন।';
}

/* ================= অ্যানাটমি ও মানবদেহ (লোকাল কুইক রেফারেন্স) ================= */
function sysHit(n,s){
  const words=norm(s.name).trim().split(' ').filter(w=>
    w.length>3&&w!=='system'&&w!=='and'
  );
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

const FW=['function','role','does','work','কাজ','ফাংশন','কার্য'];
const CW=['composition','parts','part','structure','components','consist','গঠন','অংশ'];
const XW=['classification','classify','types','type','প্রকার','শ্রেণিবিভাগ'];
const PW=['important','points','facts','key','গুরুত্বপূর্ণ'];
const MW=['clinical','disease','disorder','problem','রোগ','সমস্যা','ক্লিনিক্যাল'];

function sysAns(s){
  return (s.icon||'')+' '+s.name+
  ': '+(s.definition||'')+
  '\nঅংশসমূহ: '+(s.composition||[]).slice(0,8).join(', ')+
  '\nআলোচ্য বিষয়: '+(s.topics||[]).join(', ')+
  '\n\nবিস্তারিত জানতে অ্যানাটমি ট্যাবে '+s.name+
  ' খুলুন। সেখানে নোট ও ৩ডি মডেল দেখতে পারবেন।';
}

function topicAns(b,n){
  const s=b.s,t=b.t,d=(g.info[s.name]||{})[t];

  if(!d)return sysAns(s);

  const out=[];
  const L=(k,lab)=>{
    if(d[k])out.push(lab+': '+lst(d[k]).join(', '));
  };

  if(anyK(n,FW))L('func','কাজ');
  if(anyK(n,CW))L('comp','গঠন');
  if(anyK(n,XW))L('cls','শ্রেণিবিভাগ');
  if(anyK(n,PW))L('pts','গুরুত্বপূর্ণ তথ্য');
  if(anyK(n,MW))L('clin','রোগ ও চিকিৎসাগত গুরুত্ব');

  if(!out.length){
    if(d.def)out.push(d.def);
    if(d.func)out.push('কাজ: '+lst(d.func).slice(0,4).join(', '));
  }

  return (s.icon||'')+' '+t+' ('+s.name+')\n'+
  out.join('\n')+
  '\n\nবিস্তারিত নোট: অ্যানাটমি ট্যাব → '+s.name+' → '+t+'।';
}

/* ================= বিষয় ও বই ================= */
const SUBK={
 'anatomy':['anatomy','এনাটমি','অ্যানাটমি'],
 'physiology':['physiology','ফিজিওলজি'],
 'community medicine':['community medicine','community','কমিউনিটি মেডিসিন'],
 'basic computer science':['computer','ict','basic computer science','কম্পিউটার'],
 'english':['english','ইংরেজি','ইংলিশ']
};

const BOOKW=['book','pdf','download','reference','বই','পিডিএফ','ডাউনলোড'];

function bookLine(s){
  if(!s.books)return s.n+': '+(s.link?'পিডিএফ আছে':'পিডিএফ শিগগিরই যুক্ত করা হবে');

  return s.n+': '+s.books.map(b=>
    b.vols?
    b.n+' ('+b.vols.map(v=>
      v.n+(v.link?'':' – শিগগিরই যুক্ত হবে')
    ).join(', ')+')':
    b.n+(b.link?'':' – শিগগিরই যুক্ত হবে')
  ).join('; ');
}

/* ================= লোকাল ফাস্ট রাউটার (ওয়েবসাইটের সরাসরি তথ্য) ================= */
function answerFor(q){
  const n=addAlias(norm(q)),words=n.trim().split(' ').length;

  if(wantAdmin(n))return {handoff:true};

  if(words<=4&&anyK(n,['thanks','thank','thank you','ধন্যবাদ','জাজাকাল্লাহ','শুকরিয়া'])){
    return {text:TXT.thanks};
  }

  if(words<=4&&anyK(n,['hi','hello','hey','salam','assalamu','assalamualaikum','সালাম','হ্যালো','হাই'])){
    return {text:TXT.hello};
  }

  if(words<=6&&anyK(n,['help','what can you do','what do you do','সাহায্য','কী পারো','কি পারো','কী করতে পারো'])){
    return {text:TXT.help};
  }

  /* বিভাগ (লোকাল ওয়েবসাইট ডেটা) */
  const dm=deptMatches(n);

  if(dm.length===1&&words<=8)return {text:deptAns(dm[0],n)};

  if(dm.length>1&&words<=8){
    return {
      text:'আপনার প্রশ্নের সঙ্গে এই বিভাগগুলো মিলেছে: '+
      dm.map(d=>d.n).join('; ')+
      '। কোন বিভাগ সম্পর্কে জানতে চান তা বলুন। সব বিভাগ বিভাগসমূহ ট্যাবে রয়েছে।'
    };
  }

  /* ৩ডি মডেল ও সিস্টেম ওভারভিউ (শুধু ওয়েবসাইটের সিস্টেম/৩ডি মডেল চাইলে) */
  if(words<=6&&anyK(n,['3d','model','থ্রিডি','৩ডি','মডেল','মানবদেহ','body system','human body'])){
    return {
      text:'অ্যানাটমি ট্যাবে '+g.ap.length+
      'টি মানবদেহের সিস্টেম রয়েছে: '+
      g.ap.map(s=>s.name.replace(/ System$/,'')).join(', ')+
      '। যেকোনো সিস্টেমে চাপ দিলে বিস্তারিত নোট ও ৩ডি মডেল দেখতে পারবেন। আঙুল দিয়ে মডেল ঘোরাতে এবং দুই আঙুল দিয়ে জুম করতে পারবেন।'
    };
  }

  /* ছোট সংজ্ঞা/টপিক কুইক-হিট (যেমন শুধু "Heart" বা "Nephron" লিখলে) */
  if(words<=3){
    const tb=findTopic(n);
    if(tb)return {text:topicAns(tb,n)};
    const sm=g.ap.filter(s=>sysHit(n,s));
    if(sm.length)return {text:sysAns(sm[0])};
  }

  /* পরীক্ষা ও বোর্ড প্রশ্ন */
  if(words<=7&&anyK(n,['exam','weekly','quiz','result','results','kyc','পরীক্ষা','এক্সাম','রেজাল্ট','ফলাফল'])){
    return {text:TXT.exam};
  }

  const bq=g.board;
  if(bq&&words<=7&&anyK(n,['board','previous year','past paper','বোর্ড প্রশ্ন','বোর্ড'])){
    return {
      text:bq.n+' মেনু (☰)-এর অনুশীলন বিভাগে রয়েছে। বিষয়সমূহ: '+
      bq.subs.map(x=>x.n).join(', ')+'।'
    };
  }

  /* বিষয় ও বই */
  const sub=g.subjects.filter(s=>
    (SUBK[s.n.toLowerCase()]||[s.n.toLowerCase()]).some(k=>hasK(n,k))
  );

  const bookAsk=anyK(n,BOOKW);

  if(bookAsk&&sub.length&&words<=8){
    return {
      text:cut(
        sub.map(bookLine).join('\n')+
        '\n\nমেনু (☰)-এর প্রথম বর্ষের বিষয় বিভাগে পাবেন।',
        1000
      )
    };
  }

  if(bookAsk&&words<=6){
    return {
      text:cut(
        g.subjects.map(bookLine).join('\n')+
        '\n\nমেনু (☰)-এর প্রথম বর্ষের বিষয় বিভাগে পাবেন।',
        1000
      )
    };
  }

  const FY=['first year','1st year','প্রথম বর্ষ','১ম বর্ষ','বিষয় ও বই','বিষয় ও বই'];
  if(words<=6&&anyK(n,FY)){
    return {
      text:'প্রথম বর্ষের বিষয়সমূহ: '+
      g.subjects.map(s=>s.n).join(', ')+
      '। বই ও পিডিএফ মেনু (☰)-এর প্রথম বর্ষের বিষয় বিভাগে রয়েছে।'
    };
  }

  /* বিভাগ পরিচিতি */
  if(words<=6&&anyK(n,['departments','department','dept','diploma','ডিপার্টমেন্ট','বিভাগ','বিভাগসমূহ','ডিপ্লোমা'])){
    return {
      text:'আমাদের ডিপ্লোমা কোর্সে '+g.dept.length+
      'টি বিভাগ রয়েছে: '+g.dept.map(d=>d.n).join('; ')+
      '। বিস্তারিত বিভাগসমূহ ট্যাবে দেখুন। যেকোনো একটি বিভাগের ক্যারিয়ার, উচ্চশিক্ষা অথবা বিষয় সম্পর্কে জানতে পারেন।'
    };
  }

  /* শিক্ষক ও টিউটোরিয়াল */
  if(words<=6&&anyK(n,['teacher','sheet','tutorial','slide','শিক্ষক','স্যার','শীট','টিউটোরিয়াল','স্লাইড'])){
    return {
      text:'শিক্ষক বিভাগে শিক্ষকদের শিট এবং বিষয় ও টপিক অনুযায়ী টিউটোরিয়াল ও ক্লাস স্লাইড রয়েছে। কিছু টপিকের উপকরণ এখনো যুক্ত করা হয়নি।'
    };
  }

  /* নোটিশ */
  if(words<=6&&anyK(n,['notice','announcement','news','jubilee','নোটিশ','বিজ্ঞপ্তি','খবর'])){
    const notices=g.notices.slice(-3).reverse();
    return {
      text:cut(
        notices.map(x=>x.date+': '+x.title+' — '+cut(strip(x.text),110)).join('\n'),
        900
      )+'\n\nসব নোটিশ নোটিশ বিভাগে দেখুন।'
    };
  }

  /* যোগাযোগ */
  if(words<=6&&anyK(n,['contact','phone','number','email','mail','whatsapp','facebook','address','location','যোগাযোগ','ফোন','নম্বর','ঠিকানা','ইমেইল','হোয়াটসঅ্যাপ','ফেসবুক'])){
    return {
      text:g.contact.map(c=>c[0]+': '+strip(c[1])).join('\n')+
      '\n\nআরও তথ্য যোগাযোগ বিভাগে রয়েছে।'
    };
  }

  /* পরিচিতি */
  if(words<=6&&anyK(n,['about','president','secretary','leader','shibir','chhatrashibir','সভাপতি','সেক্রেটারি','শিবির','সম্পর্কে'])){
    return {text:TXT.about};
  }

  /* লগইন */
  if(words<=6&&anyK(n,['login','log in','sign in','signin','password','account','profile','register','sign up','লগইন','পাসওয়ার্ড','প্রোফাইল','একাউন্ট','অ্যাকাউন্ট'])){
    return {text:TXT.login};
  }

  /* অ্যাপ */
  if(words<=5&&anyK(n,['app','install','apk','অ্যাপ','অ্যাপস'])){
    return {text:TXT.app};
  }

  /* বাকি সব একাডেমিক প্রশ্ন, ব্যাখ্যা ও সুখ-দুঃখের আলাপ সরাসরি Gemini AI-তে যাবে */
  return {ai:true};
}

/* ================= Gemini AI কল (Cloudflare Worker) ================= */
async function askAI(question){
  if(!CFG.TG_WORKER||!me)return TXT.fallback;

  try{
    const tok=await me.getIdToken();
    const recent=msgsCache
      .filter(m=>m.text&&!m.urgent)
      .slice(-8)
      .map(m=>({
        role:m.from==='user'?'user':'assistant',
        text:String(m.text).replace(/^🤖\s*/,'').slice(0,800)
      }));

    const res=await fetch(CFG.TG_WORKER,{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        Authorization:'Bearer '+tok
      },
      body:JSON.stringify({
        mode:'ask',
        name:uname,
        text:String(question).slice(0,1500),
        history:recent
      })
    });

    const data=await res.json().catch(()=>({}));
    if(res.ok&&data.ok&&data.reply){
      return String(data.reply).trim();
    }
    console.warn('AI Worker error:',res.status,data.error);
    return TXT.fallback;
  }catch(e){
    console.warn('AI fetch error:',e);
    return TXT.fallback;
  }
}

/* ================= সহায়ক ফাংশন ================= */
function beep(){
  try{
    const c=new(window.AudioContext||window.webkitAudioContext)();
    const o=c.createOscillator(),gn=c.createGain();

    o.connect(gn);
    gn.connect(c.destination);
    o.frequency.value=880;
    gn.gain.setValueAtTime(.15,c.currentTime);
    gn.gain.exponentialRampToValueAtTime(.001,c.currentTime+.4);
    o.start();
    o.stop(c.currentTime+.4);
  }catch(e){}
}

function setBadge(n){
  document.querySelectorAll('.chat-badge').forEach(b=>{
    b.textContent=n>99?'99+':n;
    b.style.display=n?'inline-block':'none';
  });
  document.title=n?'('+n+') '+baseTitle:baseTitle;
}

function fmt(ts){
  if(!ts||!ts.toDate)return'';

  const d=ts.toDate(),n=new Date();

  const t=d.toLocaleTimeString('bn-BD',{
    hour:'2-digit',
    minute:'2-digit'
  });

  return d.toDateString()===n.toDateString()
    ?t
    :d.toLocaleDateString('bn-BD',{
      day:'numeric',
      month:'short'
    })+' '+t;
}

function stop(){
  [unMsgs,unList,unMine].forEach(f=>f&&f());

  unMsgs=unList=unMine=null;
  openUid=null;
  myChat=null;
  lastTotal=-1;
  msgsCache=[];
  setBadge(0);
}

/* ================= বটের স্বয়ংক্রিয় উত্তর (Local + Hybrid AI) ================= */
async function maybeBot(){
  if(isAdmin||!me||botBusy)return;

  const u=[...msgsCache].reverse().find(x=>x.from==='user');
  if(!u)return;

  if(msgsCache.some(x=>x.from!=='user'&&x.ms>=u.ms))return;

  const now=Date.now(),win=CFG.PAUSE_MIN*60000;

  if(msgsCache.some(x=>(x.from==='admin'||x.urgent)&&now-x.ms<win))return;

  botBusy=true;

  const box=el('cMsgs');
  let typingEl=null;

  try{
    const r=answerFor(u.text);
    let reply='';

    if(r.handoff){
      reply=ackText();
    }else if(r.ai){
      if(box){
        typingEl=document.createElement('div');
        typingEl.className='cm theirs';
        typingEl.style.opacity='.75';
        typingEl.textContent='🤖 AI উত্তর তৈরি করছে…';
        box.appendChild(typingEl);
        box.scrollTop=box.scrollHeight;
      }
      const aiReply=await askAI(u.text);
      reply='🤖 '+aiReply;
    }else{
      await new Promise(res=>setTimeout(res,350));
      reply='🤖 '+r.text;
    }

    if(typingEl&&typingEl.parentNode)typingEl.remove();

    await db.collection('chats').doc(me.uid).collection('messages').add({
      text:reply.slice(0,2500),
      from:'bot',
      uid:me.uid,
      time:FV.serverTimestamp()
    });

    if(r.handoff)notify(u.text,true);
  }catch(e){
    if(typingEl&&typingEl.parentNode)typingEl.remove();
    console.warn('বটের ত্রুটি',e);
  }finally{
    botBusy=false;
  }
}

/* ================= টেলিগ্রাম নোটিফিকেশন ================= */
async function notify(text,urgent){
  if(!CFG.TG_WORKER||!me||isAdmin)return;

  try{
    const tok=await me.getIdToken();
    const timeText=new Date().toLocaleString('bn-BD',{timeZone:'Asia/Dhaka'});

    const msg=
      '🔔 আপনার সাথে একজন স্টুডেন্ট চ্যাট করতে চাচ্ছে!\n'+
      '👤 নাম: '+(uname||'একজন স্টুডেন্ট')+'\n'+
      (me.email?'📧 ইমেইল: '+me.email+'\n':'')+
      '💬 বার্তা: '+String(text).slice(0,300)+'\n'+
      '🕒 সময়: '+timeText;

    const r=await fetch(CFG.TG_WORKER,{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        Authorization:'Bearer '+tok
      },
      body:JSON.stringify({
        mode:'admin_alert',
        name:uname,
        text:msg,
        urgent:!!urgent
      })
    });

    if(r.ok){
      db.collection('chats').doc(me.uid)
      .set({lastNotify:Date.now()},{merge:true})
      .catch(()=>{});
    }
  }catch(e){
    console.warn('নোটিফিকেশন ত্রুটি',e);
  }
}

/* ================= চ্যাট চালু ================= */
function startThread(uid,title){
  unMsgs&&unMsgs();

  openUid=uid;
  el('cTitle').textContent=title;
  el('cMsgs').innerHTML='';

  const mine=isAdmin?'admin':'user';

  clearUnread(uid);

  unMsgs=db.collection('chats').doc(uid)
  .collection('messages')
  .orderBy('time')
  .limitToLast(200)
  .onSnapshot(snap=>{

    const box=el('cMsgs');
    box.innerHTML='';
    msgsCache=[];

    if(snap.empty){
      box.innerHTML='<div class="cempty">'+
      (isAdmin?'এখনো কোনো বার্তা নেই':TXT.welcome)+
      '</div>';
    }

    snap.docs.forEach(d=>{
      const m=d.data({serverTimestamps:'estimate'});

      msgsCache.push({
        from:m.from,
        text:m.text,
        urgent:!!m.urgent,
        ms:m.time&&m.time.toMillis?m.time.toMillis():Date.now()
      });

      const div=document.createElement('div');
      div.className='cm '+(m.from===mine?'mine':'theirs');

      div.appendChild(document.createTextNode(m.text));

      const s=document.createElement('small');

      s.textContent=(m.from==='bot'?'AI সহকারী • ':'')+fmt(m.time);

      div.appendChild(s);

      if(isAdmin){
        const x=document.createElement('button');

        x.className='cx';
        x.textContent='×';
        x.title='বার্তা মুছুন';

        x.onclick=()=>{
          if(confirm('আপনি কি এই বার্তাটি মুছে ফেলতে চান?')){
            d.ref.delete();
          }
        };

        div.appendChild(x);
      }

      box.appendChild(div);
    });

    box.scrollTop=box.scrollHeight;

    if(snap.docChanges().some(c=>
      c.type==='added'&&
      c.doc.data().from!==mine&&
      !snap.metadata.fromCache
    )){
      clearUnread(uid);
    }

    maybeBot();

  },e=>console.warn('চ্যাটের ত্রুটি',e));
}

function clearUnread(uid){
  if(!uid)return;

  db.collection('chats').doc(uid).set({
    [isAdmin?'unreadAdmin':'unreadUser']:0
  },{merge:true}).catch(()=>{});
}

/* ================= অ্যাডমিন ইনবক্স ================= */
function startList(){
  el('cAdminList').style.display='block';
  el('cThread').style.display='none';
  openUid=null;

  unList=db.collection('chats')
  .orderBy('lastTime','desc')
  .limit(100)
  .onSnapshot(snap=>{

    const box=el('cList');
    box.innerHTML='';

    let total=0;

    if(snap.empty){
      box.innerHTML='<div class="cempty">এখনো কেউ বার্তা পাঠাননি</div>';
    }

    snap.docs.forEach(d=>{
      const c=d.data({serverTimestamps:'estimate'});
      const un=c.unreadAdmin||0;

      total+=un;

      const it=document.createElement('div');
      it.className='citem'+(un?' un':'');

      const m=document.createElement('div');
      m.className='cm2';

      const b=document.createElement('b');
      b.textContent=c.name||c.email||'ব্যবহারকারী';

      const s=document.createElement('small');
      s.textContent=c.lastMsg||'';

      m.append(b,s);

      const t=document.createElement('time');
      t.textContent=fmt(c.lastTime);

      it.append(m,t);

      if(un){
        const bd=document.createElement('em');
        bd.className='chat-badge';
        bd.style.display='inline-block';
        bd.textContent=un;
        it.appendChild(bd);
      }

      it.onclick=()=>{
        el('cAdminList').style.display='none';
        el('cThread').style.display='block';
        el('cBack').style.display='inline-block';

        startThread(
          d.id,
          (c.name||c.email||'ব্যবহারকারী')+
          (c.email?' • '+c.email:'')
        );
      };

      box.appendChild(it);
    });

    if(lastTotal>=0&&total>lastTotal)beep();

    lastTotal=total;
    setBadge(total);

  },e=>console.warn('ইনবক্সের ত্রুটি',e));
}

el('cBack').onclick=()=>{
  unMsgs&&unMsgs();
  unMsgs=null;
  openUid=null;

  el('cBack').style.display='none';
  el('cThread').style.display='none';
  el('cAdminList').style.display='block';
};

/* ================= ব্যবহারকারীর চ্যাট ================= */
function startMine(){
  startThread(me.uid,'অ্যাডমিন ও AI সহকারী');

  unMine=db.collection('chats').doc(me.uid).onSnapshot(s=>{
    myChat=s.exists?s.data():null;

    const n=myChat?(myChat.unreadUser||0):0;
    const onChat=location.hash==='#chat';

    if(lastTotal>=0&&n>lastTotal&&!onChat)beep();

    lastTotal=n;
    setBadge(onChat?0:n);
  });
}

/* ================= বাংলা বিষয়ভিত্তিক বাটন ================= */
let userBar=null;

(function(){
  const form=document.querySelector('#cThread .cform');
  if(!form)return;

  userBar=document.createElement('div');

  userBar.style.cssText=
  'display:none;padding:8px 10px 0;border-top:1px solid var(--line);background:var(--card)';

  const chips=document.createElement('div');

  chips.style.cssText=
  'display:flex;gap:6px;overflow-x:auto;padding-bottom:6px';

  [
    'বিভাগসমূহ',
    'বিষয় ও বই',
    '৩ডি মডেল',
    'সাপ্তাহিক পরীক্ষা',
    'নোটিশ',
    'যোগাযোগ'
  ].forEach(t=>{

    const c=document.createElement('button');

    c.type='button';
    c.textContent=t;

    c.style.cssText=
    'flex:none;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--soft);color:var(--gold2);font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap';

    c.onclick=()=>{
      el('cIn').value=t;
      send();
    };

    chips.appendChild(c);
  });

  const b=document.createElement('button');

  b.id='cTalk';
  b.type='button';
  b.textContent='🔔 অ্যাডমিনের সঙ্গে কথা বলুন';

  b.style.cssText=
  'width:100%;padding:9px;border-radius:12px;border:1px solid var(--zar);background:var(--warn-bg);color:var(--zar-d);font:inherit;font-weight:700;cursor:pointer';

  userBar.append(chips,b);

  form.parentNode.insertBefore(userBar,form);

  b.onclick=async()=>{
    if(!me||isAdmin||talkLock)return;

    talkLock=true;
    b.disabled=true;
    b.style.opacity='.6';

    const cref=db.collection('chats').doc(me.uid);
    const batch=db.batch();

    const t1='আমি অ্যাডমিনের সঙ্গে কথা বলতে চাই।';

    batch.set(
      cref.collection('messages').doc(),
      {
        text:t1,
        from:'user',
        uid:me.uid,
        urgent:true,
        time:FV.serverTimestamp()
      }
    );

    batch.set(
      cref.collection('messages').doc(),
      {
        text:ackText().replace('ঠিক আছে!','ধন্যবাদ!'),
        from:'bot',
        uid:me.uid,
        time:FV.serverTimestamp()
      }
    );

    batch.set(cref,{
      uid:me.uid,
      name:uname,
      email:me.email||'',
      lastMsg:t1,
      lastTime:FV.serverTimestamp(),
      unreadAdmin:FV.increment(1),
      unreadUser:0
    },{merge:true});

    try{
      await batch.commit();
      notify(t1,true);
    }catch(e){
      alert('অ্যাডমিনকে জানানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      console.warn(e);
    }

    setTimeout(()=>{
      talkLock=false;
      b.disabled=false;
      b.style.opacity='1';
    },2000);
  };
})();

/* ================= বার্তা পাঠানো ================= */
async function send(){
  const inp=el('cIn');
  const text=inp.value.trim().slice(0,1000);

  const uid=isAdmin?openUid:(me&&me.uid);

  if(!text||!me||!uid)return;

  inp.value='';

  const cref=db.collection('chats').doc(uid);
  const mref=cref.collection('messages').doc();

  const batch=db.batch();

  batch.set(mref,{
    text,
    from:isAdmin?'admin':'user',
    uid:me.uid,
    time:FV.serverTimestamp()
  });

  const meta={
    lastMsg:text.slice(0,80),
    lastTime:FV.serverTimestamp()
  };

  if(isAdmin){
    meta.unreadUser=FV.increment(1);
    meta.unreadAdmin=0;
  }else{
    Object.assign(meta,{
      uid:me.uid,
      name:uname,
      email:me.email||'',
      unreadAdmin:FV.increment(1),
      unreadUser:0
    });
  }

  batch.set(cref,meta,{merge:true});

  try{
    await batch.commit();
  }catch(e){
    alert('বার্তা পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    inp.value=text;
    console.warn(e);
  }
}

el('cSend').onclick=send;

el('cIn').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey){
    e.preventDefault();
    send();
  }
});

/* ================= ব্যবহারকারী যাচাই ================= */
auth.onAuthStateChanged(async u=>{
  stop();

  me=u;

  if(userBar)userBar.style.display='none';

  if(!u)return;

  isAdmin=u.email===ADMIN_EMAIL;

  uname=u.displayName||u.email||'ব্যবহারকারী';

  try{
    const p=await db.collection('profiles').doc(u.uid).get();

    if(p.exists&&p.data().name){
      uname=p.data().name;
    }
  }catch(e){}

  if(isAdmin){
    startList();
  }else{
    el('cAdminList').style.display='none';
    el('cThread').style.display='block';
    el('cBack').style.display='none';

    if(userBar)userBar.style.display='block';

    startMine();
  }
});

addEventListener('hashchange',()=>{
  if(!isAdmin&&me&&location.hash==='#chat'){
    clearUnread(me.uid);
    setBadge(0);
  }
});

})();

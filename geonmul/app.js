/* 건물수첩 시연판
 * 두 휴대폰(집주인 폰, 세입자 폰)이 같은 "시연 방"에 들어가 실시간으로 주고받는다.
 * 중계는 ntfy.sh 공개 서버(계정 불필요)를 쓴다. 각 동작은 작은 "op" 메시지로 보내고,
 * 두 폰은 같은 초기 데이터(seed) 위에 op를 차례로 적용해 같은 상태를 만든다.
 * 주소 뒤에 ?relay=https://내-ntfy-서버 를 붙이면 다른 중계 서버를 쓸 수 있다.
 */
(()=>{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const T=new Date(),Y=T.getFullYear(),M=T.getMonth(),D=T.getDate();
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const ymd=(y,m,d)=>ds(new Date(y,m,d));
const pd=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const mkey=(y,m)=>{const d=new Date(y,m,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const MK=mkey(Y,M),TODAY=ds(T);
const dday=s=>Math.round((pd(s)-new Date(Y,M,D))/864e5);
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const won=n=>(Math.round(n)||0).toLocaleString('ko-KR')+'원';
const man=n=>{n=Math.round(+n||0);const a=Math.abs(n);if(a>=1e8){const e=Math.trunc(n/1e8),r=Math.round((n%1e8)/1e4);return e+'억'+(r?' '+r.toLocaleString('ko-KR')+'만':'')+'원'}if(a>=1e4)return(n/1e4).toLocaleString('ko-KR',{maximumFractionDigits:1})+'만원';return won(n)};
const mlab=k=>Number(String(k).slice(5))+'월';
const md=s=>{const d=pd(s);return(d.getMonth()+1)+'월 '+d.getDate()+'일'};
const ddt=n=>n>0?'D-'+n:n===0?'오늘':(-n)+'일 지남';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const nowT=()=>{const n=new Date();return pad(n.getHours())+':'+pad(n.getMinutes())};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const cut=(s,n)=>String(s??'').slice(0,n);

const IP={home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',book:'M5 4h11a3 3 0 0 1 3 3v14H8a3 3 0 0 1-3-3zM5 18a3 3 0 0 1 3-3h11',cal:'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',chart:'M5 20V11M12 20V5M19 20v-7',more:'M5 12h.01M12 12h.01M19 12h.01',cam:'M3 8h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8',mega:'M3 10v4h4l8 5V5l-8 5zM19 9a4 4 0 0 1 0 6',phone:'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2',msg:'M4 5h16v11H9l-5 4z',plus:'M12 5v14M5 12h14',chev:'M9 6l6 6-6 6',back:'M15 5l-7 7 7 7',down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',bell:'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21a2 2 0 0 0 4 0',tool:'M14.5 5.5a4 4 0 0 0 4 5.5l-8.5 8.5a2.1 2.1 0 0 1-3-3L15.5 8a4 4 0 0 0-1-2.5z',link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',bldg:'M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4',check:'M5 12l5 5 9-10',wallet:'M3 7h18v13H3zM3 7l3-4h11M16 13h2',send:'M4 12 20 4l-6 16-3-7z',star:'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z',inv:'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 21a7 7 0 0 1 11-5.7M19 14v6M16 17h6',doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',pen:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',img:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',copy:'M8 8h12v12H8zM16 8V4H4v12h4',type:'M4 7V5h16v2M12 5v14M9 19h6',help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01',out:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',chat:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5'};
const ic=(n,s=24,w=2)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IP[n]}"/></svg>`;

/* ---------- 저장 ---------- */
const LSD='gsc.dev.v1',LSR='gsc.room.v1',LSS='gsc.survey.v1',LSO='gsc.outbox.v1',LSRL='gsc.relay';
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const devDef=()=>({id:uid(),role:null,logged:false,name:'',phone:'',unit:null,b:'b1',joined:'',font:'m',theme:'sys',nt:{ask:true,askTime:'20',sent:true,req:true,day:true,before:true,news:true},room:null,lastId:null});
let DV=Object.assign(devDef(),load(LSD,{}));
let S=load(LSR,null);if(S&&S.room!==DV.room)S=null;
let RES=load(LSS,[]),OUT=load(LSO,[]);
const saveD=()=>store(LSD,DV);
const save=()=>store(LSR,S);

/* ---------- 예시 데이터 (두 폰이 같은 결과를 만들도록 날짜만 입력으로 받는다) ---------- */
function seed(base){
  const b0=pd(base),y=b0.getFullYear(),m=b0.getMonth(),d=b0.getDate(),mk=mkey(y,m),ad=n=>ymd(y,m,d+n);
  const td=Math.min(d,28);
  const U=[
    {id:'u1',b:'b1',room:'101',name:'박영수',phone:'010-5550-1101',birth:'1968-03-02',type:'월세',deposit:1e7,rent:550000,payDay:td,fee:70000,jeonse:0,start:ymd(y-2,m,d+40),end:ad(40),parking:true,note:'1층 화단 관리를 같이 해주심',joined:false},
    {id:'u2',b:'b1',room:'102',name:'이서연',phone:'010-5550-1102',birth:'1994-07-19',type:'월세',deposit:1e7,rent:500000,payDay:5,fee:70000,jeonse:0,start:ymd(y-1,m-3,1),end:ymd(y+1,m-3,1),parking:false,note:'',joined:true},
    {id:'u3',b:'b1',room:'201',name:'김민지',phone:'010-5550-1201',birth:'1999-11-03',type:'월세',deposit:2e7,rent:600000,payDay:td,fee:70000,jeonse:0,start:ymd(y-1,m+1,1),end:ymd(y+1,m+1,1),parking:false,note:'반려묘 1마리 (동의함)',joined:false},
    {id:'u4',b:'b1',room:'202',name:'최준호',phone:'010-5550-1202',birth:'1988-01-27',type:'월세',deposit:5e6,rent:450000,payDay:Math.max(1,Math.min(8,d-1)),fee:70000,jeonse:0,start:ymd(y-1,m-6,15),end:ymd(y+1,m-6,15),parking:true,note:'',joined:true},
    {id:'u5',b:'b1',room:'301',name:'정하늘',phone:'010-5550-1301',birth:'1985-05-30',type:'전세',deposit:18e7,rent:0,payDay:0,fee:80000,jeonse:18e7,start:ymd(y-1,m+5,10),end:ymd(y+1,m+5,10),parking:true,note:'전세보증보험 가입',joined:true},
    {id:'u6',b:'b1',room:'302',name:'한도윤',phone:'010-5550-1302',birth:'1991-09-09',type:'월세',deposit:3e7,rent:650000,payDay:Math.max(1,Math.min(10,d-1)),fee:80000,jeonse:0,start:ymd(y-2,m+3,28),end:ymd(y,m+3,28),parking:false,note:'재계약 의사 확인 필요',joined:false},
    {id:'u7',b:'b2',room:'1',name:'오지훈',phone:'010-5550-2001',birth:'2000-02-14',type:'월세',deposit:5e6,rent:400000,payDay:25,fee:50000,jeonse:0,start:ymd(y-1,m+2,1),end:ymd(y+1,m+2,1),parking:false,note:'',joined:true},
    {id:'u8',b:'b2',room:'2',name:'윤소희',phone:'010-5550-2002',birth:'1997-08-21',type:'월세',deposit:5e6,rent:420000,payDay:1,fee:50000,jeonse:0,start:ymd(y-2,m+1,15),end:ymd(y,m+1,15),parking:false,note:'',joined:false},
    {id:'u9',b:'b2',room:'3',name:'강태민',phone:'010-5550-2003',birth:'1996-12-05',type:'월세',deposit:5e6,rent:380000,payDay:12,fee:50000,jeonse:0,start:ymd(y-1,m-2,1),end:ymd(y+1,m-2,1),parking:false,note:'세탁기 교체함',joined:true}
  ];
  for(const u of U){u.paid={};if(u.type!=='월세')continue;
    for(let i=1;i<=5;i++)u.paid[mkey(y,m-i)]='paid';
    if(u.payDay<d&&u.id!=='u6')u.paid[mk]='paid';}
  if(d>1)U[3].paid[mk]='sent';
  const E=[];let n=0;const e=(b,i,cat,amt,memo)=>E.push({id:'e'+(n++),b,m:mkey(y,m-i),cat,amt,memo});
  for(let i=0;i<6;i++){e('b1',i,'공용관리비',320000,'청소·공용전기');e('b1',i,'승강기 점검',110000,'');e('b2',i,'공용관리비',120000,'청소·공용전기');e('b2',i,'인터넷',55000,'')}
  e('b1',1,'수리비',280000,'보일러 배관');e('b1',3,'수리비',150000,'현관 도어락');e('b1',4,'세금',420000,'재산세');e('b2',4,'세금',160000,'재산세');e('b2',2,'수리비',90000,'방충망');
  return{room:null,ll:'',ui:'a',base,snooze:{},sentAt:{},alerts:[],applied:[],
    buildings:[{id:'b1',name:'행복빌라',addr:'서울 마포구 망원동',acct:'국민 555201-55-012345',holder:''},{id:'b2',name:'한빛원룸',addr:'서울 관악구 신림동',acct:'신한 555-012-345678',holder:''}],
    units:U,exp:E,
    notices:[{id:'n1',b:'b1',title:'엘리베이터 정기 점검 안내',body:'점검 날 오전 10시부터 12시까지 엘리베이터를 쓸 수 없어요. 불편을 드려 죄송합니다.',date:ad(-2),sched:ad(4)},
      {id:'n2',b:'all',title:'쓰레기 분리배출 요일 변경',body:'이번 달부터 재활용은 화요일과 금요일 저녁에 내놓아 주세요.',date:ad(-9),sched:''},
      {id:'n3',b:'b2',title:'겨울철 수도 동파 주의',body:'한파 예보가 있는 날은 수도를 약하게 틀어 두세요.',date:ad(-5),sched:''}],
    reqs:[{id:'r1',u:'u3',cat:'수리',title:'욕실 수전에서 물이 새요',body:'샤워기 연결 부분에서 계속 물이 떨어져요.',date:ad(-1),status:'접수'},
      {id:'r2',u:'u6',cat:'건의',title:'현관 센서등 교체 부탁드려요',body:'저녁에 불이 잘 안 켜져요.',date:ad(-12),status:'완료'}],
    vendors:[{id:'v1',name:'김성호 설비',role:'수리 기사',phone:'010-5550-7781'},{id:'v2',name:'망원 공인중개사',role:'부동산',phone:'02-555-0188'},{id:'v3',name:'한빛 승강기',role:'승강기 점검',phone:'02-555-0420'},{id:'v4',name:'이정민 세무사',role:'세무',phone:'02-555-0912'}]};
}

/* ---------- 화면 상태 ---------- */
const P={el:$('#app'),view:$('#app .view'),layer:$('#app .layer'),scr:'splash',nav:[],tab:{L:'home',T:'home'},ob:null,page:null,calOff:0,calSel:null,revSel:5,ctab:'t',invU:null,lf:'all',lastKey:'',dayPushed:false};
const ss=()=>DV;
const bOf=id=>S?.buildings.find(b=>b.id===id);
const curB=()=>DV.b||'b1';
const bName=()=>curB()==='all'?'모든 건물':(bOf(curB())?.name||'');
const UB=()=>S.units.filter(u=>curB()==='all'||u.b===curB());
const unit=id=>S?.units.find(u=>u.id===id);
const me=()=>unit(DV.unit);
const holder=b=>b?.holder||S?.ll||'';
const sortU=a=>a.slice().sort((x,y)=>x.b.localeCompare(y.b)||x.room.localeCompare(y.room,'ko',{numeric:true}));
const telHref=p=>'tel:'+String(p).replace(/[^\d+]/g,'');
const smsHref=(p,b)=>'sms:'+String(p).replace(/[^\d+]/g,'')+(b?'?&body='+encodeURIComponent(b):'');
const codeOf=u=>`${S.room}-${u.room}`;
const fid=k=>'f-'+k;
const BASE=location.origin+location.pathname;

function st(u){
  if(u.type==='전세')return['전세','gray'];
  const p=u.paid[MK];
  if(p==='paid')return['받음','blue'];
  if(p==='sent')return['확인 필요','org'];
  if(u.payDay<D)return['미납','red'];
  if(u.payDay===D)return['오늘','org'];
  return[u.payDay+'일 예정','gray'];
}
const badge=([t,c])=>`<span class="badge b-${c}">${t}</span>`;

/* ---------- 중계 (ntfy.sh) ---------- */
const RELAY=(()=>{const q=new URLSearchParams(location.search).get('relay');if(q){store(LSRL,q);return q.replace(/\/$/,'')}return(load(LSRL,null)||'https://ntfy.sh').replace(/\/$/,'')})();
const DEFAULT_RELAY=RELAY==='https://ntfy.sh';
const topicUrl=r=>`${RELAY}/geonmulsucheop-demo-${String(r).toLowerCase()}`;
let conn='off',es=null,replaying=false,flushing=false;
const CONN={off:'연결 전',wait:'연결 중',on:'연결됨',err:'연결 끊김 · 다시 시도 중'};
const connHtml=()=>`<span class="conn ${conn}" data-conn><i></i><span>${CONN[conn]}</span></span>`;
function setConn(c){conn=c;document.querySelectorAll('[data-conn]').forEach(el=>{el.className='conn '+c;el.lastChild.textContent=CONN[c]})}
function genRoom(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';const r=crypto.getRandomValues(new Uint8Array(5));for(const x of r)s+=A[x%A.length];return s}
async function fetchAll(room,since){
  const r=await fetch(`${topicUrl(room)}/json?poll=1&since=${encodeURIComponent(since||'all')}`,{cache:'no-store'});
  if(!r.ok)throw new Error('relay '+r.status);
  const out=[];for(const line of(await r.text()).split('\n')){if(!line.trim())continue;try{const m=JSON.parse(line);if(m.event==='message')out.push(m)}catch(e){}}
  return out;
}
function handle(m){
  let op;try{op=JSON.parse(m.message)}catch(e){return}
  if(m.id){DV.lastId=m.id;saveD()}
  if(!op||op.room!==DV.room)return;
  applyOp(op,op.f===DV.id);
}
async function pollOnce(){
  if(!DV.room)return;
  try{const ms=await fetchAll(DV.room,DV.lastId||'all');for(const m of ms)handle(m);if(ms.length)renderSoft();if(conn!=='on'&&!es)setConn('wait')}catch(e){setConn('err')}
}
function connect(){
  if(es){es.close();es=null}
  if(!DV.room){setConn('off');return}
  setConn('wait');
  try{es=new EventSource(`${topicUrl(DV.room)}/sse?since=${encodeURIComponent(DV.lastId||'all')}`)}catch(e){setConn('err');return}
  es.onopen=()=>{setConn('on');flush()};
  es.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.event==='message'){handle(m);renderSoft()}}catch(x){}};
  es.onerror=()=>{setConn(es&&es.readyState===1?'on':'err')};
}
function send(op){
  op.k=uid();op.f=DV.id;op.room=DV.room;
  applyOp(op,true);
  OUT.push(op);store(LSO,OUT);flush();
}
async function flush(){
  if(flushing)return;flushing=true;
  try{
    while(OUT.length){
      const op=OUT[0];if(!op.room){OUT.shift();continue}
      const r=await fetch(topicUrl(op.room),{method:'POST',body:JSON.stringify(op)});
      if(!r.ok)throw new Error('relay '+r.status);
      OUT.shift();store(LSO,OUT);
    }
  }catch(e){setConn('err');setTimeout(flush,5000)}
  finally{flushing=false}
}
setInterval(()=>{if(DV.room&&conn!=='on'&&!document.hidden)pollOnce()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&DV.room){pollOnce();if(!es||es.readyState===2)connect();flush()}});

/* ---------- 동작 적용 ---------- */
function applyOp(op,local){
  if(!op||!op.t||!op.k)return;
  if(op.t==='init'){if(S&&S.applied.includes(op.k))return;S=seed(op.base);S.room=op.room;S.ll=op.name||'';S.applied=[op.k];save();return}
  if(!S||S.applied.includes(op.k))return;
  const u=op.id?unit(op.id):null;
  switch(op.t){
    case'paid':if(u)u.paid[op.m]='paid';break;
    case'snooze':S.snooze[op.id]=op.d;break;
    case'sent':if(u){u.paid[op.m]='sent';S.sentAt[op.id]=op.at}break;
    case'cancel':if(u&&u.paid[op.m]==='sent')delete u.paid[op.m];break;
    case'req':S.reqs.push(op.r);break;
    case'reqst':{const r=S.reqs.find(x=>x.id===op.id);if(r)r.status=op.s}break;
    case'notice':S.notices.push(op.x);break;
    case'exp':S.exp.push(op.e);break;
    case'unit':if(!unit(op.u.id))S.units.push(op.u);break;
    case'unitEdit':if(u)Object.assign(u,op.o);break;
    case'unitDel':S.units=S.units.filter(x=>x.id!==op.id);S.reqs=S.reqs.filter(r=>r.u!==op.id);break;
    case'bldg':if(!bOf(op.b.id))S.buildings.push(op.b);break;
    case'bldgEdit':{const b=bOf(op.id);if(b)Object.assign(b,op.v)}break;
    case'vendor':S.vendors.push(op.v);break;
    case'join':{const x=unit(op.unit);if(x)x.joined=true}break;
    case'ui':S.ui=op.v;break;
  }
  S.applied.push(op.k);if(S.applied.length>900)S.applied=S.applied.slice(-700);
  save();
  if(!local&&!replaying)effects(op);
}
function effects(op){
  const u=op.id?unit(op.id):null;
  switch(op.t){
    case'sent':if(u)alertTo('L',u.id,`${u.room}호 ${u.name}님이 월세를 보냈대요`,`${man(u.rent)} · 들어왔는지 확인해 주세요`,'home','sent');break;
    case'paid':if(u)alertTo('T',u.id,op.was==='sent'?'집주인이 납부를 확인했어요':`${mlab(op.m)} 월세가 확인됐어요`,`${mlab(op.m)} 월세 ${man(u.rent)}`,'home',null);break;
    case'req':{const x=unit(op.r.u);if(x)alertTo('L',x.id,`${x.room}호 새 ${op.r.cat} 요청`,op.r.title,'reqs','req')}break;
    case'reqst':{const r=S.reqs.find(x=>x.id===op.id);if(r)alertTo('T',r.u,op.s==='완료'?'요청이 처리됐어요':'집주인이 요청을 확인했어요',r.title,'req',null)}break;
    case'notice':{const m=me();if(DV.role==='T'&&m&&(op.x.b==='all'||op.x.b===m.b))alertTo('T',m.id,`새 공지 · ${op.x.title}`,cut(op.x.body,40),'news','news')}break;
    case'join':{const x=unit(op.unit);if(x)alertTo('L',null,`${x.room}호 ${x.name}님이 건물수첩에 들어왔어요`,'이제 월세 알림과 공지를 앱으로 받아요','book',null)}break;
    case'ui':rP();break;
    case'survey':if(DV.role==='L'&&DV.logged){closeSheet();P.page=null;P.nav=[{v:'survey'}];rP();push('잠깐 의견을 들려주세요','짧은 질문 몇 개만 여쭤볼게요','')}break;
    case'answer':if(DV.role!=='L'&&!RES.some(a=>a.k===op.k)){RES.push({k:op.k,...op.a});store(LSS,RES);push('설문 응답이 도착했어요',`사용 의향 ${op.a.will}/5 · ${op.a.pay||''}`,'demo')}break;
    case'end':if(DV.role==='L'){resetDevice();toast('시연이 끝났어요. 함께해 주셔서 감사합니다')}break;
    case'demoAsk':if(DV.role==='L'&&DV.logged)askPush();break;
    case'demoDay':if(DV.role==='T'&&DV.logged)dayPush(true);break;
  }
}
function resetDevice(){
  const keep={id:DV.id,font:DV.font,theme:DV.theme};
  DV=Object.assign(devDef(),keep);saveD();
  S=null;store(LSR,null);OUT=[];store(LSO,OUT);
  if(es){es.close();es=null}setConn('off');
  Object.assign(P,{nav:[],ob:null,page:null,tab:{L:'home',T:'home'},dayPushed:false,lf:'all'});
  closeSheet();rP();
}

/* ---------- 알림·토스트·시트 ---------- */
function toast(t){P.layer.querySelector('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;P.layer.appendChild(d);clearTimeout(P.tt);P.tt=setTimeout(()=>d.remove(),2600)}
function sheet(h){P.layer.querySelector('.ov')?.remove();const o=document.createElement('div');o.className='ov';o.dataset.a='ovClose';o.innerHTML=`<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${h}</div>`;P.layer.appendChild(o)}
const closeSheet=()=>P.layer.querySelector('.ov')?.remove();
let actx=null;
function chime(){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime;[880,1320].forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain(),s=t+i*.14;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.18,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.35);o.connect(g).connect(actx.destination);o.start(s);o.stop(s+.4)})}catch(e){}}
document.addEventListener('pointerdown',()=>{try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(e){}},{once:true});
function push(t,b,go,when='지금',app='건물수첩'){
  P.layer.querySelector('.push')?.remove();
  const d=document.createElement('button');d.className='push';d.dataset.a='pushOpen';d.dataset.go=go||'';
  d.innerHTML=`<span class="pi" style="${app==='메시지'?'background:#34c759':''}">${ic(app==='메시지'?'msg':'bldg',22)}</span><span class="rt"><span class="ph"><span>${esc(app)}</span><span>${esc(when)}</span></span><b>${esc(t)}</b><span>${esc(b)}</span></span>`;
  P.layer.appendChild(d);clearTimeout(P.pt);P.pt=setTimeout(()=>d.remove(),7000);
  chime();try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}
  if(document.hidden&&'Notification'in window&&Notification.permission==='granted')navigator.serviceWorker?.ready.then(r=>r.showNotification(t,{body:b,icon:'icons/icon-192.png',tag:'gsc'})).catch(()=>{});
}
function alertTo(role,u,t,b,go,key){
  if(!DV.logged||DV.role!==role)return;
  if(role==='T'&&DV.unit!==u)return;
  S.alerts.unshift({id:uid(),t,b,at:`${md(TODAY)} ${nowT()}`,read:false});save();
  if(key&&!DV.nt[key])return;
  push(t,b,go);
}
function dayPush(force){const u=me();if(!u||u.type!=='월세')return;if(u.paid[MK]){if(force)push(`${M+1}월 월세는 이미 처리됐어요`,'다음 납부일에 다시 알려드릴게요','home','오전 9:00');return}push(`오늘은 ${M+1}월 월세 납부일이에요`,`${won(u.rent+u.fee)} · 보내셨다면 '납부 완료'를 눌러주세요`,'home','오전 9:00')}
function askPush(){const a=S.units.filter(u=>u.type==='월세'&&u.payDay===D&&!u.paid[MK]&&S.snooze[u.id]!==TODAY);const at=`오후 ${Number(DV.nt.askTime||20)-12}:00`;
  if(a.length)push(`${a[0].room}호 ${a[0].name}님 월세 받으셨나요?`,a.length>1?`오늘 확인할 곳이 ${a.length}곳 있어요`:`${man(a[0].rent)} · 눌러서 답해 주세요`,'home',at);else push('오늘 월세는 모두 확인됐어요','수고 많으셨어요','home',at)}
function afterOpen(){
  if(!DV.logged||DV.role!=='T'||P.dayPushed)return;
  const u=me();if(!u||u.type!=='월세'||u.paid[MK]||!DV.nt.day||u.payDay!==D)return;
  P.dayPushed=true;setTimeout(()=>dayPush(false),1500);
}
const qrSvg=t=>{try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true,alt:'QR 코드'})}catch(e){return''}};

/* ---------- 시작·가입 ---------- */
const splash=()=>`<div class="splash"><span class="lg0">${ic('bldg',48,2.2)}</span><b>건물수첩</b><span>우리 건물 관리, 쉽게</span></div>`;
function onboard(){
  const o=P.ob||(P.ob={step:'role',hist:[]}),s=o.step;
  const back=o.hist.length?`<header class="subt"><button class="ib" data-a="obBack" aria-label="뒤로">${ic('back',26)}</button></header>`:'<div style="height:40px"></div>';
  if(s==='role')return back+`<div class="ob"><span class="sq c-b" style="width:56px;height:56px;border-radius:18px">${ic('bldg',30)}</span>
    <h2 class="h1">건물수첩에<br>오신 걸 환영해요</h2><p class="mute" style="margin:0 0 14px">어떤 분이신지 알려주세요</p>
    <button class="rc" data-a="obRole" data-r="L"><span class="sq c-b">${ic('bldg',34)}</span><span class="rt"><b>집주인이에요</b><small>건물과 세입자를 관리해요</small></span>${ic('chev',22)}</button>
    <button class="rc" data-a="obRole" data-r="T"><span class="sq c-o">${ic('home',34)}</span><span class="rt"><b>세입자예요</b><small>집주인에게 초대를 받았어요</small></span>${ic('chev',22)}</button>
    <div style="margin-top:auto;padding-top:24px;text-align:center"><button class="lnk" data-a="demoPage">시연 도우미</button></div></div>`;
  if(s==='invite')return back+`<div class="ob"><form data-f="obInvite" style="display:contents"><h2 class="h1">집주인에게 받은<br>초대 코드를 넣어주세요</h2>
    <label class="fld"><span>초대 코드</span><input class="in" id="${fid('inv')}" name="code" value="${esc(o.code||'')}" placeholder="예) K7Q2X-201" autocomplete="off" autocapitalize="characters" style="font-size:1.3em;font-weight:700;letter-spacing:.05em"></label>
    <button type="button" class="lnk" data-a="noCode" style="align-self:flex-start">초대 코드가 없어요</button>
    <div class="foot"><button class="btn pri" type="submit" ${o.busy?'disabled':''}>${o.busy?'찾는 중…':'다음'}</button></div></form></div>`;
  if(s==='confirm'){const u=unit(o.unit),b=bOf(u.b);return back+`<div class="ob"><h2 class="h1">이 집이 맞나요?</h2>
    <section class="card"><p class="lab">${esc(b?.name)} · ${esc(b?.addr)}</p><h3 style="font-size:1.4em">${esc(u.room)}호 ${esc(u.name)}님</h3><p class="subc" style="margin:4px 0 0">${u.type==='월세'?`월세 ${man(u.rent)} · 매월 ${u.payDay}일`:`전세 ${man(u.jeonse)}`}</p></section>
    <div class="foot btns"><button class="btn gr" data-a="obBack">아니에요</button><button class="btn pri" data-a="obGo" data-s="phone">맞아요</button></div></div>`}
  if(s==='phone')return back+`<div class="ob"><form data-f="obPhone" style="display:contents"><h2 class="h1">휴대폰 번호를<br>알려주세요</h2><p class="mute" style="margin:0">문자로 인증번호를 보내드려요</p>
    <label class="fld"><span>휴대폰 번호</span><input class="in" id="${fid('ph')}" name="phone" type="tel" inputmode="tel" value="${esc(o.phone||'')}" required style="font-size:1.25em;font-weight:700"></label>
    <p class="nb" style="margin-left:0">시연이라 실제 문자는 가지 않아요. 아무 번호나 괜찮아요.</p>
    <div class="foot"><button class="btn pri" type="submit">인증번호 받기</button></div></form></div>`;
  if(s==='code')return back+`<div class="ob"><form data-f="obCode" style="display:contents"><h2 class="h1">인증번호 6자리를<br>넣어주세요</h2><p class="mute" style="margin:0">${esc(o.phone)}(으)로 보냈어요</p>
    <label class="fld"><span>인증번호</span><input class="in" id="${fid('cd')}" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${esc(o.otp||'')}" placeholder="······" style="font-size:1.5em;font-weight:800;letter-spacing:.3em;text-align:center"></label>
    <div class="foot"><button class="btn pri" type="submit">확인</button></div></form></div>`;
  if(s==='name')return back+`<div class="ob"><form data-f="obName" style="display:contents"><h2 class="h1">성함을 알려주세요</h2><p class="mute" style="margin:0">세입자에게 보이는 이름이에요</p>
    <label class="fld"><span>이름</span><input class="in" id="${fid('nm')}" name="name" value="${esc(o.name||'')}" placeholder="예) 홍길동" style="font-size:1.25em;font-weight:700"></label>
    <div class="note">${ic('bldg',20)}<span>시연을 위해 예시 건물 2곳이 미리 들어 있어요.</span></div>
    <div class="foot"><button class="btn pri" type="submit">시작하기</button></div></form></div>`;
  return'';
}
function obGo(step){P.ob.hist.push(P.ob.step);P.ob.step=step;rP()}
function finishLogin(){
  const o=P.ob;
  Object.assign(DV,{role:o.role,logged:true,phone:o.phone,joined:TODAY});
  if(o.role==='L'){
    DV.name=o.name||'집주인';DV.room=genRoom();DV.lastId=null;DV.b='b1';S=null;OUT=[];
    saveD();send({t:'init',base:TODAY,name:DV.name});connect();
  }else{
    const u=unit(o.unit);DV.unit=u.id;DV.name=u.name;saveD();
    send({t:'join',unit:u.id});connect();
  }
  P.ob=null;P.nav=[];P.tab[o.role]='home';rP();
  toast(o.role==='L'?`${DV.name}님, 반가워요`:`${bOf(me().b)?.name} ${me().room}호로 연결됐어요`);
  afterOpen();
}

/* ---------- 임대인 ---------- */
const topL=title=>{const un=S.alerts.some(a=>!a.read);return `<header class="top">${title?`<h1>${title}</h1>`:`<button class="bpick" data-a="pickB">${esc(bName())}${ic('down',22)}</button>`}<span class="topr">${title?`<button class="bchip" data-a="pickB">${esc(bName())}${ic('down',18)}</button>`:''}<button class="ib" data-a="go" data-v="alerts" aria-label="알림">${ic('bell',24)}${un?'<i class="dt"></i>':''}</button></span></header>`};
function lHome(){
  const us=UB(),m=us.filter(u=>u.type==='월세');
  const asks=m.filter(u=>u.payDay===D&&!u.paid[MK]&&S.snooze[u.id]!==TODAY);
  const sent=m.filter(u=>u.paid[MK]==='sent');
  const over=m.filter(u=>!u.paid[MK]&&(u.payDay<D||(u.payDay===D&&S.snooze[u.id]===TODAY)));
  const got=m.filter(u=>u.paid[MK]==='paid').reduce((a,u)=>a+u.rent,0),all=m.reduce((a,u)=>a+u.rent,0);
  const reqs=S.reqs.filter(r=>r.status!=='완료'&&us.some(u=>u.id===r.u));
  const at=Number(DV.nt.askTime||20);
  let h=`<div class="scr">`+topL();
  if(asks.length&&DV.nt.ask){const u=asks[0];
    h+=`<section class="card"><p class="lab" style="color:var(--ai)">${ic('bell',18)}오늘 저녁 ${at-12}시 알림${asks.length>1?` · ${asks.length}곳 남음`:''}</p>
    <h2 class="h1">${esc(u.room)}호 ${esc(u.name)}님<br>월세 받으셨나요?</h2><p class="amt">${man(u.rent)}</p>
    <div class="btns"><button class="btn gr" data-a="snooze" data-id="${u.id}">아직이요</button><button class="btn pri" data-a="paid" data-id="${u.id}">받았어요</button></div></section>`;
  }else if(!sent.length){
    h+=`<section class="card ok"><span class="ci">${ic('check',26,2.6)}</span><div><b style="font-size:1.08em">오늘 확인할 월세가 없어요</b><div class="mute" style="font-size:.9em">납부일 저녁에 먼저 물어볼게요</div></div></section>`;
  }
  if(sent.length)h+=`<section class="card"><p class="lab">${ic('send',18)}세입자가 납부 완료를 보냈어요</p><div class="list">${sent.map(u=>`<div class="row"><span class="av">${esc(u.room)}</span><span class="rt"><b>${esc(u.name)}님</b><small>${man(u.rent)}${S.sentAt[u.id]?' · '+esc(S.sentAt[u.id]):''}</small></span><button class="btn pri sm" data-a="paid" data-id="${u.id}">확인</button></div>`).join('')}</div></section>`;
  const pct=all?Math.round(got/all*100):0;
  h+=`<button class="card sum" data-a="tab" data-t="rev"><p class="lab">${M+1}월 월세</p><p class="amt" style="margin:0">${man(got)} 받았어요</p><div class="prog"><i style="width:${pct}%"></i></div><div class="mute" style="font-size:.9em;display:flex;justify-content:space-between"><span>받을 돈 ${man(all)}</span><span>${pct}%</span></div></button>`;
  if(over.length)h+=`<section class="card"><h3>아직 안 들어온 월세 <span class="badge b-red">${over.length}곳</span></h3><div class="list">${over.map(u=>`<div class="row"><span class="av">${esc(u.room)}</span><span class="rt"><b>${esc(u.name)}님</b><small>${man(u.rent)} · ${u.payDay}일</small></span><a class="rb" href="${smsHref(u.phone,`안녕하세요, ${bOf(u.b)?.name||''} 집주인입니다. ${M+1}월 월세 확인 부탁드려요. 이미 보내셨다면 앱에서 '납부 완료'를 눌러주세요.`)}" aria-label="${esc(u.name)}님께 안내 문자">${ic('msg',20)}</a><button class="btn sec sm" data-a="paid" data-id="${u.id}">받음</button></div>`).join('')}</div></section>`;
  h+=`<div class="tiles">
    <button class="tile" data-a="go" data-v="compose"><span class="sq c-o">${ic('mega')}</span>공지 보내기</button>
    <button class="tile" data-a="addExp"><span class="sq c-b">${ic('receipt')}</span>지출 적기</button>
    <button class="tile" data-a="go" data-v="reqs"><span class="sq c-r">${ic('tool')}</span>세입자 요청${reqs.length?`<span class="badge b-red cnt">${reqs.length}</span>`:''}</button>
    <button class="tile" data-a="go" data-v="contacts"><span class="sq c-t">${ic('phone')}</span>연락처</button></div>`;
  const up=[];
  for(const u of us){const n=dday(u.end);if(n>=0&&n<=120)up.push({n,t:`${u.room}호 ${u.name}님 계약 만료`,k:'end'})}
  for(const x of S.notices)if(x.sched&&(curB()==='all'||x.b==='all'||x.b===curB())){const n=dday(x.sched);if(n>=0&&n<=60)up.push({n,t:x.title,k:'note'})}
  up.sort((a,b)=>a.n-b.n);
  if(up.length)h+=`<section class="card"><h3>다가오는 일정 <button class="ib" data-a="tab" data-t="cal" aria-label="달력 보기">${ic('chev',22)}</button></h3>${up.slice(0,4).map(e=>`<div class="ev"><span class="bar k-${e.k}"></span><span class="rt"><b>${esc(e.t)}</b></span><span class="badge ${e.n<=45?'b-red':'b-gray'}">${ddt(e.n)}</span></div>`).join('')}</section>`;
  return h+'</div>';
}
function lBook(){
  const all=sortU(UB());
  const f={all:()=>true,due:u=>['미납','확인 필요'].includes(st(u)[0]),end:u=>dday(u.end)<=90,app:u=>!u.joined};
  const cnt=k=>all.filter(f[k]).length;
  const us=all.filter(f[P.lf]||f.all);
  return `<div class="scr">${topL('장부')}
  <div class="acts"><label class="act" for="${fid('ocr')}"><span class="sq c-b">${ic('cam')}</span>계약서 찍기</label>
   <button class="act" data-a="go" data-v="form"><span class="sq c-g">${ic('pen')}</span>직접 입력</button>
   <button class="act" data-a="go" data-v="invite"><span class="sq c-r">${ic('inv')}</span>세입자 초대</button></div>
  <input type="file" id="${fid('ocr')}" class="vh" data-ch="ocr" accept="image/*" capture="environment">
  <div class="chips" style="margin-top:14px">${[['all','전체'],['due','미납·확인'],['end','만료 임박'],['app','앱 초대 전']].map(([k,t])=>`<button class="chip${P.lf===k?' on':''}" data-a="lf" data-v="${k}">${t} ${cnt(k)}</button>`).join('')}</div>
  <section class="card" style="padding-block:8px"><div class="list">${us.map(u=>`<button class="row" data-a="go" data-v="unit" data-id="${u.id}"><span class="av">${esc(u.room)}</span><span class="rt"><b>${esc(u.name)}</b><small>${curB()==='all'?esc(bOf(u.b)?.name||'')+' · ':''}${u.type==='월세'?`월세 ${man(u.rent)} · ${u.payDay}일`:`전세 ${man(u.jeonse)}`}${u.joined?'':' · 앱 초대 전'}</small></span>${badge(st(u))}</button>`).join('')||'<p class="mute">해당하는 계약이 없어요</p>'}</div></section></div>`;
}
function vUnit(id){
  const u=unit(id);if(!u){P.nav.pop();return main()}
  const b=bOf(u.b),n=dday(u.end),ks=[5,4,3,2,1,0].map(i=>mkey(Y,M-i));
  return subT(`${esc(u.room)}호`,`<button class="ib" data-a="edit" data-id="${u.id}" aria-label="수정">${ic('pen',22)}</button>`)+`<div class="scr">
  <section class="card"><p class="lab">${esc(b?.name||'')} ${esc(u.room)}호 · ${u.joined?'앱 사용 중':'앱 초대 전'}</p><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 class="h1">${esc(u.name)}님</h2>${badge(st(u))}</div>
  <p class="subc" style="margin:4px 0 0">${esc(u.phone)}</p>
  <div class="btns"><a class="btn sec" href="${telHref(u.phone)}">${ic('phone',20)}전화</a><a class="btn sec" href="${smsHref(u.phone)}">${ic('msg',20)}문자</a>${u.joined?'':`<button class="btn sec" data-a="inviteU" data-id="${u.id}">${ic('inv',20)}초대</button>`}</div></section>
  <section class="card" style="padding-block:8px">
   <div class="kv"><span>계약</span><span>${esc(u.type)}</span></div>
   <div class="kv"><span>보증금</span><span>${man(u.deposit)}</span></div>
   ${u.type==='월세'?`<div class="kv"><span>월세</span><span>${man(u.rent)}</span></div><div class="kv"><span>납부일</span><span>매월 ${u.payDay}일</span></div>`:`<div class="kv"><span>전세금</span><span>${man(u.jeonse)}</span></div>`}
   <div class="kv"><span>관리비</span><span>${man(u.fee)}</span></div>
   <div class="kv"><span>계약 기간</span><span>${esc(u.start.replace(/-/g,'.'))} ~ ${esc(u.end.replace(/-/g,'.'))}<br><small style="color:${n<=60?'var(--red)':'var(--mute)'}">만료 ${ddt(n)}</small></span></div>
   <div class="kv"><span>주차</span><span>${u.parking?'이용':'안 함'}</span></div>
   <div class="kv"><span>생년월일</span><span>${esc(u.birth||'-')}</span></div>
   <div class="kv"><span>특이사항</span><span>${esc(u.note||'없음')}</span></div></section>
  ${u.type==='월세'?`<section class="card"><h3>최근 6개월 납부</h3><div class="bars" style="height:auto;margin-top:12px">${ks.map(k=>{const p=u.paid[k];return`<div class="bc" style="padding:0"><span class="sq ${p==='paid'?'c-b':p==='sent'?'c-o':'c-g'}" style="width:36px;height:36px;border-radius:50%">${p==='paid'?ic('check',18,2.6):p==='sent'?ic('clock',18):'–'}</span>${mlab(k)}</div>`}).join('')}</div></section>`:''}
  <button class="btn del" style="margin-top:12px" data-a="del" data-id="${u.id}">이 계약 삭제</button></div>`;
}
function vScan(o){
  return subT('계약서 읽는 중')+`<div class="scr"><div class="scan"><img src="${o.url}" alt="찍은 계약서 사진"><i></i></div>
  <h2 class="h1" style="margin:20px 4px 4px">계약서를 읽고 있어요</h2><p class="mute" style="margin:0 4px">잠시만 기다려 주세요</p>
  <div class="sk" style="width:80%"></div><div class="sk" style="width:60%"></div></div>`;
}
function vForm(o){
  const p=o.pre||{},t=p.type==='전세'?'전세':'월세';
  const A=k=>o.ocr&&p[k]!=null&&p[k]!==''?' auto':'';
  const mv=v=>v||v===0?String(Math.round(v/1e3)/10):'';
  const cnt=o.ocr?['room','name','phone','birth','deposit','rent','payDay','fee','jeonse','start','end','note'].filter(k=>p[k]!=null&&p[k]!=='').length:0;
  const bs=S.buildings.map(b=>`<option value="${b.id}" ${(p.b||(curB()==='all'?S.buildings[0].id:curB()))===b.id?'selected':''}>${esc(b.name)}</option>`).join('');
  const f=(k,l,type='text',extra='')=>`<label class="fld${A(k)}"><span>${l}</span><input class="in" id="${fid('f'+k)}" name="${k}" type="${type}" value="${esc(p[k]??'')}" ${extra}></label>`;
  const mf=(k,l,cls='')=>`<label class="fld unit${A(k)} ${cls}"><span>${l}</span><input class="in" id="${fid('f'+k)}" name="${k}" inputmode="decimal" value="${mv(p[k])}" placeholder="0"><em>만원</em></label>`;
  return subT(o.edit?'계약 수정':'계약 정보')+`<div class="scr"><form data-f="unit" data-type="${t}" data-edit="${o.edit||''}">
  ${o.ocr?`<div class="note">${ic('check',20,2.6)}<span>계약서에서 ${cnt}개 항목을 읽었어요.<br>파란 칸이 맞는지 확인해 주세요.</span></div><p class="nb" style="margin-left:0">시연판이라 예시 내용으로 채웠어요.</p>`:''}
  <label class="fld"><span>건물</span><select class="in" name="b" id="${fid('fb')}">${bs}</select></label>
  <div class="two">${f('room','호실','text','placeholder="201" required')}${f('name','세입자 이름','text','placeholder="홍길동" required')}</div>
  ${f('phone','연락처','tel','placeholder="010-0000-0000" inputmode="tel"')}
  ${f('birth','생년월일','date')}
  <div class="fld"><span>계약 종류</span><div class="seg" role="group"><button type="button" class="${t==='월세'?'on':''}" data-a="ftype" data-t="월세">월세</button><button type="button" class="${t==='전세'?'on':''}" data-a="ftype" data-t="전세">전세</button></div><input type="hidden" name="type" value="${t}"></div>
  <div class="two">${mf('deposit','보증금')}${mf('fee','관리비')}</div>
  <div class="two om">${mf('rent','월세')}<label class="fld unit${A('payDay')}"><span>납부일</span><input class="in" id="${fid('fpay')}" name="payDay" inputmode="numeric" value="${esc(p.payDay||'')}" placeholder="25"><em>일</em></label></div>
  ${mf('jeonse','전세금','oj')}
  <div class="two">${f('start','계약 시작','date')}${f('end','계약 끝','date')}</div>
  <div class="fld"><span>주차장</span><div class="chips"><label class="chip"><input type="radio" name="parking" value="1" ${p.parking?'checked':''}><span>이용해요</span></label><label class="chip"><input type="radio" name="parking" value="0" ${p.parking?'':'checked'}><span>안 해요</span></label></div></div>
  <label class="fld${A('note')}"><span>호실 특이사항</span><textarea class="in" id="${fid('fnote')}" name="note" placeholder="반려동물, 옵션, 특약 등">${esc(p.note||'')}</textarea></label>
  <div class="foot"><button class="btn pri" type="submit">저장하기</button></div></form></div>`;
}
function evs(y,m){
  const o={},add=(d,e)=>(o[d]=o[d]||[]).push(e),n=dim(y,m),k=mkey(y,m);
  for(const u of UB()){
    if(u.type==='월세'&&u.payDay){const p=u.paid[k];add(Math.min(u.payDay,n),{k:'pay',t:`${u.room}호 월세 ${man(u.rent)}`,s:p==='paid'?['받음','blue']:p==='sent'?['확인 필요','org']:null})}
    if(u.end){const e=pd(u.end);if(e.getFullYear()===y&&e.getMonth()===m)add(e.getDate(),{k:'end',t:`${u.room}호 ${u.name}님 계약 만료`})}
  }
  for(const x of S.notices)if(x.sched&&(curB()==='all'||x.b==='all'||x.b===curB())){const e=pd(x.sched);if(e.getFullYear()===y&&e.getMonth()===m)add(e.getDate(),{k:'note',t:x.title})}
  return o;
}
function lCal(){
  const d0=new Date(Y,M+P.calOff,1),y=d0.getFullYear(),m=d0.getMonth(),n=dim(y,m),first=d0.getDay(),E=evs(y,m),isCur=y===Y&&m===M;
  if(!P.calSel||pd(P.calSel).getMonth()!==m||pd(P.calSel).getFullYear()!==y)P.calSel=isCur?TODAY:ymd(y,m,1);
  const sd=pd(P.calSel).getDate();
  let cells='일월화수목금토'.split('').map(w=>`<div class="wd">${w}</div>`).join('')+'<div></div>'.repeat(first);
  for(let i=1;i<=n;i++){const e=E[i]||[],ks=[...new Set(e.map(x=>x.k))];
    cells+=`<button class="d${(first+i-1)%7===0?' su':''}${isCur&&i===D?' td':''}${i===sd?' sel':''}" data-a="day" data-d="${ymd(y,m,i)}" aria-label="${m+1}월 ${i}일 일정 ${e.length}개"><span class="n">${i}</span><span class="dots">${ks.map(k=>`<i class="dot k-${k}"></i>`).join('')}</span></button>`}
  const sel=E[sd]||[];
  return `<div class="scr"><header class="top"><h1>${y!==Y?y+'년 ':''}${m+1}월</h1><span class="topr"><button class="bchip" data-a="pickB">${esc(bName())}${ic('down',18)}</button><button class="ib" data-a="calM" data-d="-1" aria-label="이전 달">${ic('left',24)}</button><button class="ib" data-a="calM" data-d="1" aria-label="다음 달">${ic('chev',24)}</button></span></header>
  <section class="card" style="padding:14px 10px"><div class="cal">${cells}</div>
  <div class="lg"><span><i class="dot k-pay"></i>월세 납부일</span><span><i class="dot k-end"></i>계약 만료</span><span><i class="dot k-note"></i>공지 일정</span></div></section>
  <section class="card"><h3>${m+1}월 ${sd}일${isCur&&sd===D?' 오늘':''}</h3>${sel.length?sel.map(e=>`<div class="ev"><span class="bar k-${e.k}"></span><span class="rt"><b>${esc(e.t)}</b></span>${e.s?badge(e.s):''}</div>`).join(''):'<p class="mute" style="margin:8px 0 0">일정이 없어요</p>'}</section></div>`;
}
function lRev(){
  const ks=[5,4,3,2,1,0].map(i=>mkey(Y,M-i)),k=ks[P.revSel];
  const inc=k=>UB().filter(u=>u.type==='월세'&&u.paid[k]==='paid').reduce((a,u)=>a+u.rent,0);
  const exs=k=>S.exp.filter(e=>e.m===k&&(curB()==='all'||e.b===curB()));
  const out=k=>exs(k).reduce((a,e)=>a+e.amt,0);
  const mx=Math.max(1,...ks.map(k=>Math.max(inc(k),out(k))));
  const net=inc(k)-out(k),tot=ks.reduce((a,k)=>a+inc(k)-out(k),0),list=exs(k);
  return `<div class="scr">${topL('수익')}
  <section class="card"><p class="lab">${mlab(k)} 순수익${k===MK?' · 지금까지':''}</p><p class="amt" style="margin:0;color:${net<0?'var(--red)':'var(--ink)'}">${net<0?'−':''}${man(Math.abs(net))}</p>
  <div class="kv" style="margin-top:10px"><span>들어온 월세</span><span style="color:var(--ai)">+ ${won(inc(k))}</span></div>
  <div class="kv"><span>나간 돈</span><span>− ${won(out(k))}</span></div>
  <div class="bars" role="group" aria-label="최근 6개월 수입과 지출">${ks.map((x,i)=>`<button class="bc${i===P.revSel?' on':''}" data-a="rev" data-i="${i}" aria-label="${mlab(x)} 수입 ${man(inc(x))}, 지출 ${man(out(x))}"><span class="pair"><i class="i1" style="height:${inc(x)/mx*100}%"></i><i class="o1" style="height:${out(x)/mx*100}%"></i></span>${mlab(x)}</button>`).join('')}</div>
  <div class="lg"><span><i class="dot k-pay"></i>월세 수입</span><span><i class="dot" style="background:light-dark(#c9d0d8,#4a4f58)"></i>지출</span></div>
  <p class="mute" style="margin:14px 0 0;font-size:.9em;text-align:center">최근 6개월 순수익 <b style="color:var(--ink)">${man(tot)}</b></p></section>
  <section class="card"><h3>${mlab(k)} 지출 <button class="btn sec sm" data-a="addExp">${ic('plus',18,2.4)}추가</button></h3>
  ${list.length?list.map(e=>`<div class="ev"><span class="sq c-g" style="width:40px;height:40px">${ic(e.cat==='수리비'?'tool':e.cat==='세금'?'doc':'wallet',20)}</span><span class="rt"><b>${esc(e.cat)}</b><small>${curB()==='all'?esc(bOf(e.b)?.name||'')+(e.memo?' · ':''):''}${esc(e.memo||'')}</small></span><b>${won(e.amt)}</b></div>`).join(''):'<p class="mute">이 달 지출이 없어요</p>'}</section>
  <button class="pro" data-a="go" data-v="pro"><span class="sq" style="background:var(--ac);color:#fff">${ic('doc',22)}</span><span style="flex:1"><b>간편장부 엑셀로 받기<span class="tag">플러스</span></b><small>종합소득세 신고에 바로 쓰는 국세청 양식</small></span>${ic('chev',22)}</button></div>`;
}
const rowsCard=rows=>`<section class="card" style="padding-block:6px"><div class="list">${rows.map(([v,i,c,t,r,a])=>`<button class="row" data-a="${a||'go'}" data-v="${v}"><span class="sq ${c}">${ic(i,22)}</span><span class="rt"><b>${t}</b></span>${r?`<span class="rv">${r}</span>`:''}${ic('chev',20)}</button>`).join('')}</div></section>`;
const dispLabel=()=>`글씨 ${({m:'보통',l:'크게',xl:'아주 크게'})[DV.font]} · ${({sys:'자동',light:'밝게',dark:'어둡게'})[DV.theme]}`;
const profileCard=sub=>`<button class="card sum ok" data-a="go" data-v="account"><span class="ci">${ic('user',26)}</span><span class="rt"><b style="font-size:1.15em">${esc(DV.name)}님</b><small>${sub}</small></span>${ic('chev',22)}</button>`;
function lMore(){
  const open=S.reqs.filter(r=>r.status!=='완료').length;
  return `<div class="scr"><header class="top"><h1>더보기</h1></header>
  ${profileCard(`집주인 · 건물 ${S.buildings.length}곳 · ${S.units.length}세대`)}
  ${rowsCard([['notices','mega','c-o','보낸 공지'],['reqs','tool','c-r','세입자 요청',open?open+'건':''],['contacts','phone','c-t','연락처'],['bldg','bldg','c-b','건물 관리',S.buildings.length+'곳']])}
  ${rowsCard([['notif','bell','c-g','알림 설정'],['','type','c-g','화면 설정',dispLabel(),'disp']])}
  <button class="pro" data-a="go" data-v="pro"><span class="sq" style="background:var(--ac);color:#fff">${ic('star',22)}</span><span style="flex:1"><b>건물수첩 플러스</b><small>간편장부 엑셀 · 건물 무제한</small></span>${ic('chev',22)}</button>
  ${rowsCard([['survey','chat','c-b','의견 남기기'],['','help','c-g','도움말 · 고객센터','','help']])}
  ${rowsCard([['','out','c-g','시연 초기화','','resetAsk']])}</div>`;
}
function vAlerts(){
  const l=S.alerts;l.forEach(a=>a.read=true);save();
  return subT('알림')+`<div class="scr">${l.length?`<section class="card" style="padding-block:6px"><div class="list">${l.map(a=>`<div class="row"><span class="sq c-b">${ic('bell',20)}</span><span class="rt"><b>${esc(a.t)}</b><small>${esc(a.b)}</small><small>${esc(a.at)}</small></span></div>`).join('')}</div></section>`:'<p class="mute" style="text-align:center;padding:60px 0">새 알림이 없어요</p>'}</div>`;
}
const rqs=s=>s==='접수'?['새 요청','red']:s==='확인중'?['확인 중','org']:['처리 완료','blue'];
const rqsT=s=>s==='접수'?['전달됨','gray']:s==='확인중'?['확인 중','org']:['처리 완료','blue'];
function vReqs(){
  const us=UB(),l=S.reqs.filter(r=>us.some(u=>u.id===r.u)).sort((a,b)=>(a.status==='완료')-(b.status==='완료')||b.date.localeCompare(a.date));
  return subT('세입자 요청')+`<div class="scr">${l.length?l.map(r=>{const u=unit(r.u);return`<section class="card"><p class="lab">${esc(u?.room||'')}호 ${esc(u?.name||'')} · ${esc(r.cat)} · ${md(r.date)}</p><h3>${esc(r.title)} ${badge(rqs(r.status))}</h3>${r.body?`<p class="subc" style="margin:6px 0 0">${esc(r.body)}</p>`:''}${r.photo?`<p class="mute" style="margin:6px 0 0;font-size:.88em">사진 1장 첨부</p>`:''}
  ${r.status!=='완료'?`<div class="btns">${u?`<a class="btn gr" href="${telHref(u.phone)}">${ic('phone',20)}전화</a>`:''}${r.status==='접수'?`<button class="btn sec" data-a="req" data-id="${r.id}" data-s="확인중">확인했어요</button>`:`<button class="btn pri" data-a="req" data-id="${r.id}" data-s="완료">처리 완료</button>`}</div>`:''}</section>`}).join(''):'<p class="mute" style="text-align:center;padding:60px 0">요청이 없어요</p>'}</div>`;
}
function noticeCards(list){
  return list.length?list.map(x=>{const tgt=x.b==='all'?S.units:S.units.filter(u=>u.b===x.b);return`<section class="card"><p class="lab">${x.b==='all'?'모든 건물':esc(bOf(x.b)?.name||'')} · ${md(x.date)}${DV.role==='L'?` · ${tgt.length}세대`:''}</p><h3>${esc(x.title)}</h3><p class="subc" style="margin:6px 0 0">${esc(x.body)}</p>${x.sched?`<p style="margin:12px 0 0"><span class="badge b-org">${md(x.sched)} 일정</span></p>`:''}</section>`}).join(''):'<p class="mute" style="text-align:center;padding:40px 0">공지가 없어요</p>';
}
function vNotices(){
  const l=S.notices.filter(x=>curB()==='all'||x.b==='all'||x.b===curB()).sort((a,b)=>b.date.localeCompare(a.date));
  return subT('보낸 공지')+`<div class="scr"><button class="btn pri" style="margin-top:6px" data-a="go" data-v="compose">${ic('pen',20)}공지 쓰기</button>${noticeCards(l)}</div>`;
}
const TPL=[['엘리베이터 공사','엘리베이터 공사 안내','공사 기간 동안 엘리베이터를 쓸 수 없어요. 계단을 이용해 주세요. 불편을 드려 죄송합니다.'],['분리배출','쓰레기 분리배출 안내','재활용은 종류별로 나눠서 정해진 요일 저녁에 내놓아 주세요. 음식물은 전용 수거함에 버려 주세요.'],['단수','단수 안내','배관 공사로 아래 일정에 물이 나오지 않아요. 미리 물을 받아 두세요.'],['건물 소독','건물 소독 안내','공용 공간 소독을 해요. 소독 당일 창문을 잠시 닫아 주세요.'],['관리비','관리비 안내','다음 달부터 관리비가 조정돼요. 자세한 내용은 문의 주세요.']];
function vCompose(){
  return subT('공지 쓰기')+`<div class="scr"><form data-f="notice">
  <div class="fld"><span>받는 곳</span><div class="chips">${[['all','모든 건물'],...S.buildings.map(b=>[b.id,b.name])].map(([v,t])=>`<label class="chip"><input type="radio" name="b" value="${v}" ${curB()===v?'checked':''}><span>${esc(t)}</span></label>`).join('')}</div></div>
  <div class="fld"><span>자주 쓰는 공지</span><div class="chips">${TPL.map((x,i)=>`<button type="button" class="chip" data-a="tpl" data-i="${i}">${x[0]}</button>`).join('')}</div></div>
  <label class="fld"><span>제목</span><input class="in" id="${fid('nt')}" name="title" required placeholder="예) 엘리베이터 공사 안내"></label>
  <label class="fld"><span>내용</span><textarea class="in" id="${fid('nb')}" name="body" required placeholder="세입자에게 전할 내용을 적어주세요"></textarea></label>
  <label class="fld"><span>일정 날짜 (달력에 표시돼요)</span><input class="in" id="${fid('ns')}" name="sched" type="date"></label>
  <div class="foot"><button class="btn pri" type="submit">${ic('send',20)}보내기</button></div></form></div>`;
}
function vContacts(){
  const us=sortU(UB());
  const rows=P.ctab==='t'?us.map(u=>[`${u.room}호 ${u.name}`,`${curB()==='all'?(bOf(u.b)?.name||'')+' · ':''}${u.phone}`,u.phone,u.room]):S.vendors.map(v=>[v.name,`${v.role} · ${v.phone}`,v.phone,'']);
  return subT('연락처')+`<div class="scr"><div class="seg" role="group" style="margin-top:4px"><button class="${P.ctab==='t'?'on':''}" data-a="ctab" data-v="t">세입자</button><button class="${P.ctab==='v'?'on':''}" data-a="ctab" data-v="v">수리·부동산</button></div>
  <section class="card" style="padding-block:6px"><div class="list">${rows.map(([n,s,p,r])=>`<div class="row"><span class="av">${r?esc(r):ic('tool',20)}</span><span class="rt"><b>${esc(n)}</b><small>${esc(s)}</small></span><a class="rb" href="${smsHref(p)}" aria-label="${esc(n)} 문자">${ic('msg',20)}</a><a class="rb" href="${telHref(p)}" aria-label="${esc(n)} 전화">${ic('phone',20)}</a></div>`).join('')}</div></section>
  ${P.ctab==='v'?`<button class="btn sec" style="margin-top:12px" data-a="addVendor">${ic('plus',20,2.4)}연락처 추가</button>`:''}
  <p class="nb">예시 번호예요. 누르면 휴대폰의 전화·문자 앱이 열려요.</p></div>`;
}
function vBldg(){
  return subT('건물 관리')+`<div class="scr">${S.buildings.map(b=>{const us=S.units.filter(u=>u.b===b.id);const r=us.filter(u=>u.type==='월세').reduce((a,u)=>a+u.rent,0);return`<section class="card"><div style="display:flex;gap:14px;align-items:center"><span class="sq c-b" style="width:52px;height:52px">${ic('bldg',26)}</span><span class="rt"><b style="font-size:1.1em">${esc(b.name)}</b><small>${esc(b.addr)}</small></span>${curB()===b.id?'<span class="badge b-blue">보는 중</span>':''}</div>
  <div class="kv" style="margin-top:8px"><span>세대</span><span>${us.length}세대</span></div><div class="kv"><span>매달 월세</span><span>${man(r)}</span></div><div class="kv"><span>입금 계좌</span><span>${esc(b.acct||'-')}</span></div>
  <div class="btns"><button class="btn gr" data-a="editB" data-id="${b.id}">정보 수정</button><button class="btn sec" data-a="setB" data-id="${b.id}">이 건물 보기</button></div></section>`}).join('')}
  <button class="btn pri" style="margin-top:12px" data-a="addB">${ic('plus',20,2.4)}건물 추가</button></div>`;
}
function vInvite(){
  const us=sortU(UB());if(!P.invU||!unit(P.invU))P.invU=(us.find(u=>u.id==='u3'&&!u.joined)||us.find(u=>!u.joined)||us[0])?.id;
  const u=unit(P.invU);if(!u)return subT('세입자 초대')+'<div class="scr"><p class="mute">먼저 장부에 계약을 등록해 주세요</p></div>';
  const b=bOf(u.b),code=codeOf(u),link=`${BASE}?code=${encodeURIComponent(code)}`;
  const msg=`[건물수첩] ${b?.name||''} ${u.room}호 ${u.name}님, 안녕하세요.\n우리 빌라는 '건물수첩' 앱으로 월세 알림과 공지를 보내드려요.\n아래 주소를 눌러 '세입자예요'를 고른 뒤 초대 코드를 넣어주세요.\n초대 코드: ${code}\n${link}`;
  return subT('세입자 초대')+`<div class="scr"><h2 class="h1" style="margin:6px 4px 0">"우리 빌라는<br>이 앱을 써요"</h2>
  <label class="fld"><span>누구를 초대할까요?</span><select class="in" id="${fid('invU')}" data-ch="invU">${us.map(x=>`<option value="${x.id}" ${x.id===P.invU?'selected':''}>${esc(x.room)}호 ${esc(x.name)}${x.joined?' (사용 중)':''}</option>`).join('')}</select></label>
  <section class="card"><p class="lab">초대 코드${u.joined?' · 이미 앱을 쓰고 있어요':''}</p><div class="code">${esc(code)}</div>
  <div class="btns" style="margin-top:0"><button class="btn sec" data-a="copyMsg">${ic('copy',20)}초대 글 복사</button><a class="btn pri" href="${smsHref(u.phone,msg)}">${ic('msg',20)}문자로 보내기</a></div>
  <p class="lab" style="margin:18px 0 0;justify-content:center">세입자 휴대폰 카메라로 찍어도 돼요</p><div class="qr">${qrSvg(link)}</div>
  <div class="msg" data-msg style="margin-top:14px">${esc(msg)}</div></section></div>`;
}
function vPro(){
  const pl=[['무료','0원',['건물 1곳, 10세대까지','장부·달력·공지·월세 알림','계약서 자동 인식 월 3장'],false],
    ['건물수첩 플러스','월 6,900원',['건물·세대 무제한','계약서 자동 인식 무제한','국세청 간편장부 엑셀 내보내기','연말 수익 리포트와 세금 미리보기'],true],
    ['세무 신고 맡기기','신고 1건 99,000원부터',['간편장부를 세무사에게 바로 전달','종합소득세 신고 대행 연결'],false]];
  return subT('건물수첩 플러스')+`<div class="scr"><h2 class="h1" style="margin:6px 4px 4px">세금 신고까지<br>한 번에 끝내세요</h2><p class="mute" style="margin:0 4px">5월 종합소득세 신고, 장부만 있으면 쉬워져요</p>
  ${pl.map(([n,p,f,on])=>`<div class="plan${on?' on':''}"><b>${n}</b>${on?'<span class="tag">추천</span>':''}<p class="pr">${p}</p><ul>${f.map(x=>`<li>${ic('check',18,2.6)}${x}</li>`).join('')}</ul></div>`).join('')}
  <div class="foot"><button class="btn pri" data-a="buy">한 달 무료로 써보기</button></div><p class="nb">가격은 시연용 예시예요.</p></div>`;
}

/* ---------- 계정·알림 설정 ---------- */
function vAccount(){
  const u=me();
  return subT('내 정보')+`<div class="scr"><section class="card" style="text-align:center"><span class="ci" style="width:72px;height:72px;margin:0 auto 10px">${ic('user',36)}</span><h2 class="h1">${esc(DV.name)}님</h2><p style="margin:8px 0 0"><span class="badge b-blue">${DV.role==='L'?'집주인':'세입자'}</span></p></section>
  <section class="card" style="padding-block:8px">
   <div class="kv"><span>이름</span><span>${esc(DV.name)}</span></div>
   <div class="kv"><span>휴대폰 번호</span><span>${esc(DV.phone)}</span></div>
   <div class="kv"><span>로그인 방식</span><span>휴대폰 인증</span></div>
   <div class="kv"><span>가입일</span><span>${esc(String(DV.joined).replace(/-/g,'.'))}</span></div>
   ${DV.role==='L'?`<div class="kv"><span>관리 건물</span><span>${S.buildings.map(b=>esc(b.name)).join(', ')}</span></div>`:`<div class="kv"><span>연결된 집</span><span>${esc(bOf(u?.b)?.name||'')} ${esc(u?.room||'')}호</span></div>`}</section>
  <button class="btn gr" style="margin-top:12px" data-a="logout">${ic('out',20)}로그아웃</button>
  <button class="lnk" style="display:block;margin:8px auto 0" data-a="help">회원 탈퇴</button></div>`;
}
const tgRow=(k,t,s)=>{const on=!!DV.nt[k];return`<div class="row"><span class="rt"><b>${t}</b>${s?`<small>${s}</small>`:''}</span><button class="tg${on?' on':''}" role="switch" aria-checked="${on}" aria-label="${t}" data-a="tg" data-k="${k}"></button></div>`};
function vNotif(){
  if(DV.role==='L')return subT('알림 설정')+`<div class="scr"><section class="card" style="padding-block:6px"><div class="list">
   ${tgRow('ask','월세 받으셨나요? 물어보기','납부일 저녁에 앱이 먼저 물어봐요')}
   ${DV.nt.ask?`<div class="row"><span class="rt"><b>물어보는 시간</b></span><select class="in" style="width:auto;min-height:44px" id="${fid('askT')}" data-ch="askT">${['18','19','20','21'].map(h=>`<option value="${h}" ${DV.nt.askTime===h?'selected':''}>오후 ${h-12}시</option>`).join('')}</select></div>`:''}
   ${tgRow('sent','세입자가 납부 완료를 보내면')}
   ${tgRow('req','새 요청이 오면')}</div></section></div>`;
  return subT('알림 설정')+`<div class="scr"><div class="note">${ic('bell',20)}<span>집주인이 따로 연락하지 않아도 앱이 먼저 알려드려요.</span></div><section class="card" style="padding-block:6px"><div class="list">
   ${tgRow('day','납부일 당일 알림','오전 9시')}
   ${tgRow('before','납부일 하루 전 알림','오후 7시')}
   ${tgRow('news','새 공지 알림')}</div></section>
   <button class="btn sec" style="margin-top:12px" data-a="testDay">${ic('bell',20)}납부일 알림 미리 받아보기</button></div>`;
}
function dispSheet(){
  sheet(`<h2>화면 설정</h2><p class="mute" style="margin:0">글씨 크기</p><div class="seg" style="margin-top:8px">${[['m','보통'],['l','크게'],['xl','아주 크게']].map(([v,t])=>`<button class="${DV.font===v?'on':''}" data-a="font" data-v="${v}">${t}</button>`).join('')}</div>
  <p class="mute" style="margin:18px 0 0">화면 밝기</p><div class="seg" style="margin-top:8px">${[['sys','자동'],['light','밝게'],['dark','어둡게']].map(([v,t])=>`<button class="${DV.theme===v?'on':''}" data-a="theme" data-v="${v}">${t}</button>`).join('')}</div>
  <div class="card" style="background:var(--fill);margin-top:18px"><b>101호 월세 55만원</b><div class="mute">이 크기로 보여요</div></div>
  <button class="btn pri" style="margin-top:16px" data-a="closeX">완료</button>`);
}

/* ---------- 세입자 ---------- */
const myNotices=()=>{const u=me();return S.notices.filter(x=>x.b==='all'||x.b===u.b).sort((a,b)=>b.date.localeCompare(a.date))};
function tHome(){
  const u=me(),b=bOf(u.b),p=u.paid[MK],tot=u.rent+u.fee;
  const dueD=Math.min(u.payDay,dim(Y,M)),dd=dueD-D;
  const nx=new Date(Y,M+1,Math.min(u.payDay,dim(Y,M+1)));
  const un=S.alerts.some(a=>!a.read);
  let hero;
  if(u.type!=='월세')hero=`<section class="card ok"><span class="ci">${ic('home',26)}</span><div><b style="font-size:1.2em">전세로 살고 있어요</b><div class="mute" style="font-size:.9em">관리비 ${man(u.fee)}</div></div></section>`;
  else if(p==='paid')hero=`<section class="card ok"><span class="ci">${ic('check',26,2.6)}</span><div><p class="lab" style="margin:0">${M+1}월 월세</p><b style="font-size:1.25em">집주인이 확인했어요</b><div class="mute" style="font-size:.9em">다음 납부일 ${nx.getMonth()+1}월 ${nx.getDate()}일</div></div></section>`;
  else if(p==='sent')hero=`<section class="card"><p class="lab">${ic('clock',18)}${M+1}월 월세</p><h2 class="h1">집주인 확인을<br>기다리고 있어요</h2><p class="mute" style="margin:8px 0 0">${esc(S.sentAt[u.id]||'')} 납부 완료를 보냈어요</p><div class="btns"><button class="btn gr" data-a="tcancel">보내기 취소</button></div></section>`;
  else hero=`<section class="card"><p class="lab" style="${dd===0?'color:var(--ai)':''}">${ic('bell',18)}${dd===0?'오늘은 월세 납부일이에요':`${M+1}월 ${dueD}일까지`}</p><div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px"><p class="amt" style="margin:0">${won(tot)}</p><span class="badge ${dd<0?'b-red':dd<=3?'b-org':'b-gray'}">${ddt(dd)}</span></div>
   <p class="mute" style="margin:2px 0 0;font-size:.88em">월세 ${man(u.rent)} + 관리비 ${man(u.fee)}</p>
   <div class="acct"><span class="rt"><small>입금 계좌 · 예금주 ${esc(holder(b))}</small><b>${esc(b?.acct||'')}</b></span><button class="btn sec sm" data-a="copyAcct">${ic('copy',18)}복사</button></div>
   <div class="btns"><button class="btn pri" data-a="tsend">${ic('send',20)}납부 완료 보내기</button></div><p class="mute" style="margin:10px 0 0;font-size:.86em;text-align:center">송금한 뒤 눌러주세요. 집주인에게 바로 알려드려요.</p></section>`;
  const nt=myNotices()[0],rq=S.reqs.filter(r=>r.u===u.id).sort((a,b)=>b.date.localeCompare(a.date))[0];
  return `<div class="scr"><header class="top"><div><small>${esc(b?.name||'')}</small><h1>${esc(u.room)}호 ${esc(u.name)}님</h1></div><button class="ib" data-a="go" data-v="alerts" aria-label="알림">${ic('bell',24)}${un?'<i class="dt"></i>':''}</button></header>${hero}
  ${nt?`<button class="card sum" data-a="tab" data-t="news"><p class="lab">${ic('mega',18)}공지 · ${md(nt.date)}</p><b style="font-size:1.06em">${esc(nt.title)}</b>${nt.sched?`<p style="margin:8px 0 0"><span class="badge b-org">${md(nt.sched)} 일정</span></p>`:''}</button>`:''}
  ${rq?`<button class="card sum" data-a="tab" data-t="req"><p class="lab">${ic('tool',18)}내 요청</p><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><b style="font-size:1.04em">${esc(rq.title)}</b>${badge(rqsT(rq.status))}</div></button>`:''}
  <div class="tiles"><button class="tile" data-a="tab" data-t="req"><span class="sq c-o">${ic('tool')}</span>수리·건의 요청</button><button class="tile" data-a="go" data-v="policy"><span class="sq c-t">${ic('link')}</span>주거 지원정책</button></div></div>`;
}
function tPay(){
  const u=me(),tot=u.rent+u.fee,ks=[5,4,3,2,1,0].map(i=>mkey(Y,M-i));
  const pm=Object.entries(u.paid).filter(([k,v])=>v==='paid'&&k.startsWith(Y+'-')).length;
  const n=dday(u.end);
  return `<div class="scr"><header class="top"><h1>내 지출</h1></header>
  <section class="card"><p class="lab">매달 내는 돈</p><p class="amt" style="margin:0">${won(tot)}</p>
  <div class="split" aria-hidden="true"><i style="width:${tot?u.rent/tot*100:0}%;background:var(--ac)"></i><i style="flex:1;background:var(--teal)"></i></div>
  <div class="kv"><span><i class="dot k-pay" style="margin-right:8px"></i>월세</span><span>${won(u.rent)}</span></div>
  <div class="kv"><span><i class="dot" style="margin-right:8px;background:var(--teal)"></i>관리비</span><span>${won(u.fee)}</span></div></section>
  <section class="card"><p class="lab">${Y}년에 낸 돈</p><p class="amt" style="margin:0">${man(pm*tot)}</p><p class="mute" style="margin:4px 0 0;font-size:.9em">앱에 기록된 ${pm}개월 기준이에요</p></section>
  <section class="card"><h3><span style="display:flex;gap:8px;align-items:center">${ic('receipt',22)}연말정산 준비</span></h3><p class="subc" style="margin:6px 0 0">무주택 세입자는 연말정산 때 월세 세액공제를 받을 수 있어요. 올해 기록된 월세는 <b>${won(pm*u.rent)}</b>이에요.</p>
  <div class="btns"><button class="btn sec" data-a="copyTax">${ic('copy',20)}납부 내역 복사</button><a class="btn gr" href="https://www.hometax.go.kr" target="_blank" rel="noopener">홈택스</a></div><p class="nb" style="margin-left:0">공제 조건은 홈택스에서 꼭 확인해 주세요.</p></section>
  <section class="card"><h3>월별 기록</h3>${ks.slice().reverse().map(k=>{const p=u.paid[k];return`<div class="ev"><span class="rt"><b>${mlab(k)}</b><small>${won(tot)}</small></span>${badge(p==='paid'?['납부 확인','blue']:p==='sent'?['확인 대기','org']:k===MK?['납부 전','gray']:['기록 없음','gray'])}</div>`}).join('')}</section>
  <section class="card" style="padding-block:8px"><div class="kv"><span>보증금</span><span>${man(u.deposit)}</span></div><div class="kv"><span>계약 만료</span><span>${md(u.end)} · ${ddt(n)}</span></div></section></div>`;
}
function tReq(){
  const u=me(),l=S.reqs.filter(r=>r.u===u.id).sort((a,b)=>b.date.localeCompare(a.date));
  return `<div class="scr"><header class="top"><h1>요청하기</h1></header><form class="card" data-f="req">
  <div class="chips">${['수리','건의','기타'].map((c,i)=>`<label class="chip"><input type="radio" name="cat" value="${c}" ${i?'':'checked'}><span>${c}</span></label>`).join('')}</div>
  <label class="fld"><span>무엇이 필요하세요?</span><input class="in" id="${fid('rt')}" name="title" required placeholder="예) 보일러가 안 켜져요"></label>
  <label class="fld"><span>자세한 내용</span><textarea class="in" id="${fid('rb')}" name="body" placeholder="언제부터, 어디가 그런지 적어주세요"></textarea></label>
  <label class="btn gr" for="${fid('rp')}" style="margin-top:12px" data-photo-l>${ic('img',20)}사진 붙이기</label><input type="file" id="${fid('rp')}" class="vh" data-ch="photo" name="photo" accept="image/*">
  <button class="btn pri" type="submit" style="margin-top:10px">${ic('send',20)}집주인에게 보내기</button></form>
  <p class="sec-t">보낸 요청</p>
  <section class="card" style="padding-block:6px">${l.length?l.map(r=>`<div class="row"><span class="sq ${r.cat==='수리'?'c-o':'c-b'}">${ic(r.cat==='수리'?'tool':'msg',22)}</span><span class="rt"><b>${esc(r.title)}</b><small>${esc(r.cat)} · ${md(r.date)}</small></span>${badge(rqsT(r.status))}</div>`).join(''):'<p class="mute">아직 보낸 요청이 없어요</p>'}</section></div>`;
}
const tNews=()=>`<div class="scr"><header class="top"><h1>공지</h1></header>${noticeCards(myNotices())}</div>`;
const POL=[['청년월세 지원','만 19~34세 무주택 청년 월세 지원','https://www.bokjiro.go.kr','복지로'],['주거급여','소득이 적은 가구의 임차료 지원','https://www.bokjiro.go.kr','복지로'],['마이홈 포털','공공임대와 주거 지원 제도를 한곳에서','https://www.myhome.go.kr','마이홈'],['버팀목 전세자금대출','낮은 금리의 전세자금 대출','https://nhuf.molit.go.kr','주택도시기금'],['전세보증금 반환보증','보증금을 돌려받지 못할 때를 대비','https://www.khug.or.kr','주택도시보증공사'],['전입신고·확정일자','이사 후 꼭 챙겨야 하는 신고','https://www.gov.kr','정부24']];
const polList=()=>`<section class="card" style="padding-block:6px"><div class="list">${POL.map(([t,s,u,o])=>`<a class="row plain" href="${u}" target="_blank" rel="noopener"><span class="sq c-t">${ic('link',22)}</span><span class="rt"><b>${t}</b><small>${s} · ${o}</small></span>${ic('chev',20)}</a>`).join('')}</div></section><p class="nb">각 기관 홈페이지로 연결돼요.</p>`;
const vPolicy=()=>subT('주거 지원정책')+`<div class="scr">${polList()}</div>`;
function vMyHome(){
  const u=me(),b=bOf(u.b);
  return subT('내 집 정보')+`<div class="scr"><section class="card"><p class="lab">${esc(b?.addr||'')}</p><h2 class="h1">${esc(b?.name||'')} ${esc(u.room)}호</h2></section>
  <section class="card" style="padding-block:8px"><div class="kv"><span>계약</span><span>${esc(u.type)}</span></div><div class="kv"><span>보증금</span><span>${man(u.deposit)}</span></div>${u.type==='월세'?`<div class="kv"><span>월세</span><span>${man(u.rent)} · 매월 ${u.payDay}일</span></div>`:''}<div class="kv"><span>관리비</span><span>${man(u.fee)}</span></div><div class="kv"><span>계약 기간</span><span>${esc(u.start.replace(/-/g,'.'))} ~ ${esc(u.end.replace(/-/g,'.'))}</span></div><div class="kv"><span>주차</span><span>${u.parking?'이용':'안 함'}</span></div></section>
  <section class="card"><h3>집주인 ${esc(holder(b))}님</h3><p class="mute" style="margin:2px 0 0">010-5550-0000 (예시 번호)</p><div class="btns"><a class="btn sec" href="tel:01055500000">${ic('phone',20)}전화</a><a class="btn sec" href="sms:01055500000">${ic('msg',20)}문자</a></div></section></div>`;
}
function tMore(){
  const u=me();
  return `<div class="scr"><header class="top"><h1>더보기</h1></header>
  ${profileCard(`${esc(bOf(u.b)?.name||'')} ${esc(u.room)}호 세입자`)}
  ${rowsCard([['myhome','home','c-b','내 집 정보'],['policy','link','c-t','주거 지원정책'],['alerts','bell','c-o','받은 알림']])}
  ${rowsCard([['notif','bell','c-g','알림 설정'],['','type','c-g','화면 설정',dispLabel(),'disp']])}
  ${rowsCard([['','help','c-g','도움말 · 고객센터','','help'],['','gear','c-g','시연 도우미',RES.length?`응답 ${RES.length}건`:'','demoPage'],['','out','c-g','시연 초기화','','resetAsk']])}</div>`;
}

/* ---------- 설문 (집주인 폰) ---------- */
const FEATS=['월세 확인 알림','계약서 사진 등록','공지 보내기','수익 계산','달력','연락처','세금 장부 엑셀','세입자 요청 받기'];
function vSurvey(){
  const r=(n,v,t)=>`<label class="chip"><input type="radio" name="${n}" value="${esc(v)}"><span>${t}</span></label>`;
  return subT('의견 들려주기')+`<div class="scr"><form data-f="survey">
  <h2 class="h1" style="margin:8px 4px 0">써보시니 어떠셨어요?</h2><p class="mute" style="margin:4px 4px 0">1분이면 끝나요</p>
  <div class="fld"><span>이 앱을 실제로 쓰실 생각이 있으세요?</span><div class="scale">${[['1','전혀요'],['2','별로요'],['3','보통'],['4','쓸 것 같아요'],['5','꼭 쓸래요']].map(([v,t])=>`<label class="chip"><input type="radio" name="will" value="${v}"><b>${v}</b>${t}</label>`).join('')}</div></div>
  <div class="fld"><span>쓸모 있어 보인 기능 (여러 개 골라도 돼요)</span><div class="chips">${FEATS.map(f=>`<label class="chip"><input type="checkbox" name="feats" value="${f}"><span>${f}</span></label>`).join('')}</div></div>
  <div class="fld"><span>한 달에 얼마까지 내실 수 있으세요?</span><div class="chips">${['무료일 때만','3천원','5천원','1만원','그 이상'].map(v=>r('pay',v,v)).join('')}</div></div>
  <div class="fld"><span>어떤 화면이 보기 편하셨어요?</span><div class="chips">${[['A','A 깔끔한'],['B','B 큰 글씨'],['C','C 컬러']].map(([v,t])=>r('design',v,t)).join('')}</div></div>
  <div class="fld"><span>관리하시는 세대 수</span><div class="chips">${['1~5세대','6~10세대','11~30세대','30세대 이상'].map(v=>r('units',v,v)).join('')}</div></div>
  <div class="fld"><span>지금은 월세를 어떻게 관리하세요?</span><div class="chips">${['통장 확인','수첩·장부','엑셀','다른 앱','관리인·부동산'].map(v=>r('now',v,v)).join('')}</div></div>
  <label class="fld"><span>불편했던 점이나 바라는 점</span><textarea class="in" name="memo" id="${fid('svm')}" placeholder="자유롭게 말씀해 주세요"></textarea></label>
  <div class="foot"><button class="btn pri" type="submit">보내기</button></div></form></div>`;
}

/* ---------- 시연 도우미 (보통 조사하는 분 폰) ---------- */
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
function vDemo(){
  const link=BASE+(DEFAULT_RELAY?'':`?relay=${encodeURIComponent(RELAY)}`);
  const inRoom=!!(DV.room&&S&&DV.logged);
  const stand=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  return subT('시연 도우미')+`<div class="scr">
  <section class="card"><h3>연결 ${connHtml()}</h3><p class="mute" style="margin:4px 0 0">${inRoom?`시연 코드 ${esc(S.room)} · 이 폰은 ${DV.role==='L'?'집주인':'세입자'} 폰`:'아직 연결된 시연이 없어요. 집주인 폰에서 가입한 뒤, 초대 코드로 이 폰을 연결하세요.'}</p></section>
  <section class="card"><h3>집주인 폰에서 열기</h3><p class="subc" style="margin:4px 0 0">집주인 분 휴대폰 카메라로 이 QR을 찍으면 앱이 열려요.</p><div class="qr">${qrSvg(link)}</div><p class="mute" style="text-align:center;font-size:.85em;word-break:break-all;margin:10px 0 0">${esc(link)}</p><div class="btns"><button class="btn sec" data-a="copyUrl" data-u="${esc(link)}">${ic('copy',20)}주소 복사</button></div></section>
  ${inRoom?`<section class="card"><h3>화면 디자인</h3><p class="mute" style="margin:0 0 10px">두 폰이 함께 바뀌어요</p><div class="seg">${[['a','A 깔끔한'],['b','B 큰 글씨'],['c','C 컬러']].map(([v,t])=>`<button class="${S.ui===v?'on':''}" data-a="setUi" data-v="${v}">${t}</button>`).join('')}</div></section>
  <section class="card"><h3>앱 알림 보여주기</h3><div class="list">
   <button class="row" data-a="demoAsk"><span class="sq c-b">${ic('bell',22)}</span><span class="rt"><b>집주인 폰 · 납부일 저녁 질문</b><small>"○○호 월세 받으셨나요?"</small></span>${ic('send',20)}</button>
   <button class="row" data-a="demoDay"><span class="sq c-o">${ic('bell',22)}</span><span class="rt"><b>세입자 폰 · 납부일 아침 알림</b><small>"오늘은 월세 납부일이에요"</small></span>${ic('send',20)}</button></div></section>
  <section class="card"><h3>설문</h3><p class="subc" style="margin:4px 0 12px">시연이 끝나면 집주인 폰에 짧은 설문을 띄워요. 응답은 이 폰에 모여요.</p><button class="btn pri" data-a="sendSurvey">${ic('chat',20)}집주인 폰에 설문 띄우기</button></section>`:''}
  <section class="card"><h3>조사 결과 <span class="badge b-blue">${RES.length}건</span></h3>${RES.length?RES.slice().reverse().map(r=>`<div class="ev"><span class="rt"><b>${esc(r.name||'이름 없음')} · 사용 의향 ${esc(r.will||'-')}/5</b><small>${esc(r.at)} · ${esc(r.pay||'-')} · 디자인 ${esc(r.design||'-')} · ${esc(r.units||'-')}</small>${r.feats?`<small>${esc(r.feats)}</small>`:''}${r.memo?`<small>"${esc(r.memo)}"</small>`:''}</span></div>`).join('')+`<div class="btns"><button class="btn sec" data-a="copyRes">${ic('copy',20)}결과 복사 (엑셀에 붙여넣기)</button></div><div style="text-align:center"><button class="lnk" data-a="clearRes">결과 모두 지우기</button></div>`:'<p class="mute" style="margin:6px 0 0">아직 응답이 없어요</p>'}</section>
  ${stand?'':`<section class="card"><h3>홈 화면에 추가</h3><p class="subc" style="margin:4px 0 0">아이폰: 사파리 아래 공유 버튼 → 홈 화면에 추가<br>안드로이드: 크롬 오른쪽 위 ⋮ → 홈 화면에 추가</p>${installEvt?`<div class="btns"><button class="btn sec" data-a="install">지금 추가하기</button></div>`:''}</section>`}
  ${'Notification'in window?`<section class="card"><h3>휴대폰 알림</h3><p class="subc" style="margin:4px 0 12px">앱이 뒤에 있을 때도 알림 소리를 받으려면 허용해 주세요.</p><button class="btn gr" data-a="askNotif" ${Notification.permission==='granted'?'disabled':''}>${Notification.permission==='granted'?'허용됨':'알림 허용하기'}</button></section>`:''}
  ${inRoom?`<button class="btn del" style="margin-top:12px" data-a="endDemo">이번 시연 끝내기</button><p class="nb" style="text-align:center">두 폰 모두 첫 화면으로 돌아가요. 조사 결과는 이 폰에 남아요.</p>`:''}
  <button class="btn gr" style="margin-top:12px" data-a="resetAsk">${ic('out',20)}이 폰 초기화</button><p class="nb" style="text-align:center">연결이 꼬였거나 처음부터 다시 하고 싶을 때 눌러주세요.</p>
  <p class="nb">시연용 앱이에요. 두 폰 사이의 내용은 공개 중계 서버(ntfy.sh)를 거쳐 오가니 실제 개인정보는 넣지 말아 주세요.</p></div>`;
}

/* ---------- 라우팅 ---------- */
const subT=(t,right='')=>`<header class="subt"><button class="ib" data-a="back" aria-label="뒤로">${ic('back',26)}</button><h1>${t}</h1><span style="flex:1"></span>${right}</header>`;
const TABS={L:[['home','home','홈'],['book','book','장부'],['cal','cal','달력'],['rev','chart','수익'],['more','more','더보기']],T:[['home','home','홈'],['pay','wallet','내 지출'],['req','tool','요청'],['news','mega','공지'],['more','more','더보기']]};
function main(){
  const r=DV.role,t=P.tab[r];
  if(r==='L')return({home:lHome,book:lBook,cal:lCal,rev:lRev,more:lMore}[t]||lHome)();
  return({home:tHome,pay:tPay,req:tReq,news:tNews,more:tMore}[t]||tHome)();
}
function sub(o){
  const m={unit:()=>vUnit(o.id),scan:()=>vScan(o),form:()=>vForm(o),notices:vNotices,compose:vCompose,contacts:vContacts,bldg:vBldg,invite:vInvite,pro:vPro,policy:vPolicy,alerts:vAlerts,reqs:vReqs,account:vAccount,notif:vNotif,myhome:vMyHome,survey:vSurvey};
  return(m[o.v]||main)();
}
function tabs(){
  const r=DV.role,u=me();
  const dot=r==='L'?{home:UB().some(x=>x.paid[MK]==='sent')}:{home:!!(u&&u.type==='월세'&&!u.paid[MK]&&u.payDay-D<=3)};
  return `<nav class="tabs">${TABS[r].map(([k,i,t])=>`<button class="tab${P.tab[r]===k?' on':''}" data-a="tab" data-t="${k}" ${P.tab[r]===k?'aria-current="page"':''}>${ic(i,26,k==='more'?3.2:2)}${t}${dot[k]?'<i class="dt"></i>':''}</button>`).join('')}</nav>`;
}
function rP(){
  const el=P.el;
  el.dataset.ui=S?.ui||'a';
  if(DV.theme==='sys')delete el.dataset.th;else el.dataset.th=DV.theme;
  el.style.setProperty('--fs',({m:16,l:18,xl:20}[DV.font]+(S?.ui==='b'?2:0))+'px');
  if(DV.logged&&(!S||(DV.role==='T'&&!me()))){DV.logged=false;saveD()}
  let h,key,scr=P.scr;
  if(P.scr==='splash'){h=splash();key='splash'}
  else if(P.page==='demo'){h=vDemo();key='demo'}
  else if(!DV.logged){h=onboard();key='ob'+(P.ob?.step||'role');scr='ob'}
  else{const t=P.nav[P.nav.length-1];key=DV.role+(t?t.v+(t.id||''):P.tab[DV.role]);h=(t?sub(t):main())+(P.nav.length?'':tabs())}
  el.dataset.scr=scr;
  const old=P.view.querySelector('.scr,.ob')?.scrollTop||0;
  P.view.innerHTML=h;
  if(key===P.lastKey){const sc=P.view.querySelector('.scr,.ob');if(sc)sc.scrollTop=old}
  P.lastKey=key;
}
/* 다른 폰에서 온 변화: 입력 중이면 화면을 다시 그리지 않는다 */
function formDirty(){for(const f of P.view.querySelectorAll('input,textarea,select')){if(f.type==='hidden'||f.type==='file')continue;if(f.type==='radio'||f.type==='checkbox'){if(f.checked!==f.defaultChecked)return true}else if(f.tagName==='SELECT'){if([...f.options].some(o=>o.selected!==o.defaultSelected))return true}else if(f.value!==f.defaultValue)return true}return false}
function renderSoft(){
  if(P.scr!=='app')return;
  const a=document.activeElement;
  if((a&&P.view.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))||formDirty())return;
  rP();
}

/* ---------- 계약서 인식 (시연판: 예시 내용으로 채움) ---------- */
const demoData=()=>({room:'203',name:'송예린',phone:'010-5550-2039',birth:'1998-04-12',type:'월세',deposit:5e6,rent:520000,payDay:20,fee:60000,start:TODAY,end:ymd(Y+2,M,D-1),parking:false,note:'반려동물 불가, 벽걸이 에어컨 옵션 포함'});
async function runOCR(file){
  if(!file)return;
  const o={v:'scan',url:URL.createObjectURL(file)};P.nav.push(o);rP();
  await wait(2200);
  const i=P.nav.indexOf(o);if(i<0)return;
  P.nav[i]={v:'form',pre:demoData(),ocr:true};rP();
}

/* ---------- 동작 ---------- */
async function copyText(t,ok){try{await navigator.clipboard.writeText(t);toast(ok)}catch(e){toast('복사하지 못했어요. 길게 눌러 복사해 주세요')}}
const A={
  obRole:d=>{P.ob.role=d.r;if(d.r==='L'){P.ob.phone='010-';obGo('phone')}else obGo('invite')},
  obBack:()=>{const o=P.ob;if(o.hist.length){o.step=o.hist.pop();rP()}},
  obGo:d=>obGo(d.s),
  noCode:()=>sheet(`<h2>초대 코드가 없나요?</h2><p class="subc">건물수첩은 집주인이 세입자를 초대하는 방식이에요. 아래 글을 집주인에게 보내 초대를 부탁해 보세요.</p><div class="msg" data-msg>집주인님, 월세 알림과 공지를 '건물수첩' 앱으로 받고 싶어요. 앱에서 저를 세입자로 초대해 주실 수 있을까요?</div><div class="btns"><button class="btn sec" data-a="copyMsg">${ic('copy',20)}글 복사</button><button class="btn pri" data-a="closeX">닫기</button></div>`),
  closeX:()=>closeSheet(),
  pushOpen:(d,el)=>{el.remove();const go=d.go;if(!go)return;if(go==='demo'){P.page='demo';rP();return}if(!DV.logged)return;P.page=null;const r=DV.role;if(TABS[r].some(x=>x[0]===go)){P.nav=[];P.tab[r]=go}else P.nav=[{v:go}];rP()},
  tab:d=>{P.tab[DV.role]=d.t;P.nav=[];rP();P.view.querySelector('.scr')?.scrollTo(0,0)},
  go:d=>{closeSheet();P.nav.push({v:d.v,id:d.id});rP()},
  back:()=>{if(P.page){P.page=null}else P.nav.pop();rP()},
  disp:()=>dispSheet(),
  help:()=>toast('시연판에서는 준비 중이에요'),
  demoPage:()=>{P.page='demo';rP()},
  pickB:()=>sheet(`<h2>어느 건물을 볼까요?</h2><div class="list">${[{id:'all',name:'모든 건물',addr:`${S.buildings.length}곳 함께 보기`},...S.buildings].map(b=>`<button class="row" data-a="setB" data-id="${b.id}"><span class="sq ${b.id===curB()?'c-b':'c-g'}">${ic('bldg',22)}</span><span class="rt"><b>${esc(b.name)}</b><small>${esc(b.addr)}</small></span>${b.id===curB()?ic('check',22,2.6):''}</button>`).join('')}
    <button class="row" data-a="addB"><span class="sq c-b">${ic('plus',22,2.4)}</span><span class="rt"><b style="color:var(--ai)">건물 추가</b></span></button>
    <button class="row" data-a="go" data-v="bldg"><span class="sq c-g">${ic('pen',22)}</span><span class="rt"><b>건물 정보 관리</b></span>${ic('chev',20)}</button></div>`),
  setB:d=>{DV.b=d.id;saveD();closeSheet();if(P.nav[P.nav.length-1]?.v==='bldg')P.nav.pop();rP()},
  paid:d=>{const u=unit(d.id);if(!u)return;send({t:'paid',id:u.id,m:MK,was:u.paid[MK]||''});rP();toast(`${u.room}호 월세 받은 걸로 기록했어요`)},
  snooze:d=>{const u=unit(d.id);send({t:'snooze',id:d.id,d:TODAY});rP();toast(`${u?.room}호는 미납 목록에 넣어둘게요`)},
  req:d=>{send({t:'reqst',id:d.id,s:d.s});rP();toast(d.s==='완료'?'처리 완료로 바꿨어요':'확인했다고 세입자에게 알렸어요')},
  lf:d=>{P.lf=d.v;rP()},
  calM:d=>{P.calOff+=Number(d.d);P.calSel=null;rP()},
  day:d=>{P.calSel=d.d;rP()},
  rev:d=>{P.revSel=Number(d.i);rP()},
  font:d=>{DV.font=d.v;saveD();rP();dispSheet()},
  theme:d=>{DV.theme=d.v;saveD();rP();dispSheet()},
  tg:d=>{DV.nt[d.k]=!DV.nt[d.k];saveD();rP()},
  testDay:()=>{toast('3초 뒤에 알림이 와요');setTimeout(()=>dayPush(true),3000)},
  ctab:d=>{P.ctab=d.v;rP()},
  ftype:(d,el)=>{const f=el.closest('form');f.dataset.type=d.t;f.elements.type.value=d.t;f.querySelectorAll('[data-a=ftype]').forEach(b=>b.classList.toggle('on',b===el))},
  tpl:(d,el)=>{const t=TPL[d.i],f=el.closest('form');f.elements.title.value=t[1];f.elements.body.value=t[2]},
  edit:d=>{const u=unit(d.id);if(u)P.nav.push({v:'form',pre:{...u},edit:u.id});rP()},
  inviteU:d=>{P.invU=d.id;P.nav.push({v:'invite'});rP()},
  del:d=>{const u=unit(d.id);sheet(`<h2>${esc(u?.room)}호 계약을 지울까요?</h2><p class="mute">지우면 납부 기록도 함께 사라져요.</p><div class="btns"><button class="btn gr" data-a="closeX">취소</button><button class="btn pri" style="background:var(--red);color:#fff" data-a="delYes" data-id="${d.id}">지우기</button></div>`)},
  delYes:d=>{send({t:'unitDel',id:d.id});closeSheet();P.nav=[];rP();toast('계약을 지웠어요')},
  addExp:()=>sheet(`<h2>지출 적기</h2><form data-f="exp">${curB()==='all'?`<label class="fld"><span>건물</span><select class="in" name="b" id="${fid('xb')}">${S.buildings.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select></label>`:''}<div class="fld"><span>종류</span><div class="chips">${['공용관리비','수리비','공과금','세금','기타'].map((c,i)=>`<label class="chip"><input type="radio" name="cat" value="${c}" ${i===1?'checked':''}><span>${c}</span></label>`).join('')}</div></div><label class="fld unit"><span>금액</span><input class="in" id="${fid('xa')}" name="amt" inputmode="numeric" required placeholder="0"><em>원</em></label><label class="fld"><span>메모</span><input class="in" id="${fid('xm')}" name="memo" placeholder="예) 보일러 수리"></label><button class="btn pri" style="margin-top:16px" type="submit">추가하기</button></form>`),
  addVendor:()=>sheet(`<h2>연락처 추가</h2><form data-f="vendor"><label class="fld"><span>이름</span><input class="in" id="${fid('vn')}" name="name" required placeholder="예) 박기사 전기"></label><div class="fld"><span>구분</span><div class="chips">${['수리 기사','부동산','청소','세무','기타'].map((c,i)=>`<label class="chip"><input type="radio" name="role" value="${c}" ${i?'':'checked'}><span>${c}</span></label>`).join('')}</div></div><label class="fld"><span>전화번호</span><input class="in" id="${fid('vp')}" name="phone" type="tel" required placeholder="010-0000-0000"></label><button class="btn pri" style="margin-top:16px" type="submit">저장하기</button></form>`),
  addB:()=>bSheet({}),
  editB:d=>bSheet(bOf(d.id)||{}),
  copyMsg:(d,el)=>copyText(el.closest('.card,.sheet')?.querySelector('[data-msg]')?.textContent||'','글을 복사했어요'),
  copyUrl:d=>copyText(d.u,'주소를 복사했어요'),
  copyAcct:()=>{const a=String(bOf(me().b)?.acct||'');copyText(a.replace(/^\S+\s/,''),`계좌번호를 복사했어요 · ${a.split(' ')[0]}`)},
  copyTax:()=>{const u=me(),b=bOf(u.b);const ls=Object.entries(u.paid).filter(([k,v])=>v==='paid'&&k.startsWith(Y+'-')).sort().map(([k])=>`${k} 월세 ${won(u.rent)}`);copyText(`[${Y}년 월세 납부 내역]\n주소: ${b?.addr||''} ${b?.name||''} ${u.room}호\n임대인: ${holder(b)}\n${ls.join('\n')}\n합계: ${won(ls.length*u.rent)}`,'납부 내역을 복사했어요')},
  tsend:()=>{const u=me();send({t:'sent',id:u.id,m:MK,at:`${md(TODAY)} ${nowT()}`});rP();toast('집주인에게 납부 완료를 보냈어요')},
  tcancel:()=>{send({t:'cancel',id:me().id,m:MK});rP()},
  logout:()=>{resetDevice();toast('로그아웃했어요')},
  buy:()=>toast('시연판이라 실제 결제는 되지 않아요'),
  setUi:d=>{send({t:'ui',v:d.v});rP()},
  demoAsk:()=>{send({t:'demoAsk'});toast('집주인 폰에 알림을 보냈어요')},
  demoDay:()=>{if(DV.role==='T'){toast('3초 뒤에 알림이 와요');setTimeout(()=>dayPush(true),3000)}else{send({t:'demoDay'});toast('세입자 폰에 알림을 보냈어요')}},
  sendSurvey:()=>{send({t:'survey'});toast('집주인 폰에 설문을 띄웠어요')},
  copyRes:()=>{const H=['응답 시각','이름','사용 의향(1~5)','유용한 기능','월 구독 의향','선호 디자인','관리 세대','현재 관리 방법','의견'];const cl=v=>String(v??'').replace(/[\t\n\r]+/g,' ');copyText([H.join('\t'),...RES.map(r=>[r.at,r.name,r.will,r.feats,r.pay,r.design,r.units,r.now,r.memo].map(cl).join('\t'))].join('\n'),'결과를 복사했어요. 엑셀에 붙여넣으세요')},
  clearRes:()=>sheet(`<h2>조사 결과를 모두 지울까요?</h2><p class="mute">${RES.length}건이 이 폰에서 사라져요. 먼저 복사해 두세요.</p><div class="btns"><button class="btn gr" data-a="closeX">취소</button><button class="btn pri" style="background:var(--red);color:#fff" data-a="clearYes">지우기</button></div>`),
  clearYes:()=>{RES=[];store(LSS,RES);closeSheet();rP()},
  resetAsk:()=>sheet(`<h2>이 폰을 처음 상태로 되돌릴까요?</h2><p class="mute">가입 정보와 시연 내용이 이 폰에서 지워지고 첫 화면으로 돌아가요. 다른 폰은 그대로예요.</p>
    <button class="btn pri" style="margin-top:8px" data-a="resetYes">초기화 (조사 결과는 남기기)</button>
    ${RES.length?`<button class="btn gr" style="margin-top:8px;color:var(--red)" data-a="resetYes" data-all="1">조사 결과 ${RES.length}건까지 모두 지우기</button>`:''}
    <button class="btn gr" style="margin-top:8px" data-a="closeX">취소</button>`),
  resetYes:d=>{if(d.all){RES=[];store(LSS,RES)}P.page=null;resetDevice();toast('처음 상태로 되돌렸어요')},
  endDemo:()=>sheet(`<h2>이번 시연을 끝낼까요?</h2><p class="mute">집주인 폰과 이 폰 모두 첫 화면으로 돌아가요. 조사 결과는 남아요.</p><div class="btns"><button class="btn gr" data-a="closeX">취소</button><button class="btn pri" data-a="endYes">끝내기</button></div>`),
  endYes:async()=>{const op={t:'end',k:uid(),f:DV.id,room:DV.room};closeSheet();toast('시연을 끝내는 중…');try{await fetch(topicUrl(DV.room),{method:'POST',body:JSON.stringify(op)})}catch(e){}resetDevice();toast('시연을 끝냈어요')},
  install:async()=>{if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;rP()},
  askNotif:async()=>{try{await Notification.requestPermission()}catch(e){}rP()}
};
function bSheet(b){sheet(`<h2>${b.id?'건물 정보 수정':'건물 추가'}</h2><form data-f="bldg" data-id="${b.id||''}"><label class="fld"><span>건물 이름</span><input class="in" id="${fid('bn')}" name="name" required value="${esc(b.name||'')}" placeholder="예) 푸른빌라"></label><label class="fld"><span>주소</span><input class="in" id="${fid('ba')}" name="addr" value="${esc(b.addr||'')}" placeholder="예) 서울 은평구 응암동"></label><label class="fld"><span>월세 받는 계좌</span><input class="in" id="${fid('bc')}" name="acct" value="${esc(b.acct||'')}" placeholder="은행 계좌번호"></label><button class="btn pri" style="margin-top:16px" type="submit">${b.id?'저장하기':'추가하기'}</button></form>`)}
const F={
  obInvite:async f=>{
    const c=String(f.elements.code.value).trim().toUpperCase().replace(/\s/g,'');P.ob.code=c;
    const m=c.match(/^([A-Z0-9]{5})-?(.+)$/);if(!m){toast('코드를 다시 확인해 주세요');return}
    P.ob.busy=true;rP();
    const room=m[1],num=m[2].replace(/호$/,'');
    let msgs=null;try{msgs=await fetchAll(room,'all')}catch(e){}
    P.ob.busy=false;
    if(!msgs){rP();toast('연결하지 못했어요. 인터넷을 확인해 주세요');return}
    replaying=true;DV.room=room;DV.lastId=null;S=null;OUT=[];store(LSO,OUT);
    for(const x of msgs)handle(x);
    replaying=false;
    const u=S&&S.units.find(x=>x.room===num);
    if(!u){DV.room=null;S=null;saveD();rP();toast(S?'호실을 찾을 수 없어요':'코드를 찾을 수 없어요. 집주인 폰 화면의 코드를 확인해 주세요');return}
    saveD();P.ob.unit=u.id;P.ob.phone='010-';obGo('confirm');
  },
  obPhone:f=>{const p=f.elements.phone.value.trim();if(p.replace(/\D/g,'').length<10){toast('휴대폰 번호를 끝까지 넣어주세요');return}P.ob.phone=p;P.ob.otp='';obGo('code');
    const code=String(100000+Math.floor(Math.random()*9e5));
    setTimeout(()=>{push('[건물수첩] 인증번호',`인증번호 [${code}]를 입력해 주세요`,'','지금','메시지');if(P.ob?.step==='code'){P.ob.otp=code;const i=document.getElementById(fid('cd'));if(i)i.value=code}},1000)},
  obCode:f=>{const c=f.elements.code.value.trim();if(c.length!==6){toast('인증번호 6자리를 넣어주세요');return}if(P.ob.role==='L')obGo('name');else finishLogin()},
  obName:f=>{P.ob.name=f.elements.name.value.trim();if(!P.ob.name){toast('성함을 넣어주세요');return}finishLogin()},
  unit:f=>{const g=n=>f.elements[n]?.value.trim()||'';const mw=n=>{const v=parseFloat(g(n).replace(/,/g,''));return isFinite(v)?Math.round(v*1e4):0};
    const type=g('type');
    const o={b:g('b'),room:cut(g('room').replace(/호$/,''),10),name:cut(g('name'),20),phone:cut(g('phone'),20),birth:g('birth'),type,deposit:mw('deposit'),fee:mw('fee'),rent:type==='월세'?mw('rent'):0,payDay:type==='월세'?Math.min(31,Math.max(1,parseInt(g('payDay'))||25)):0,jeonse:type==='전세'?(mw('jeonse')||mw('deposit')):0,start:g('start')||TODAY,end:g('end')||ymd(Y+2,M,D-1),parking:f.elements.parking.value==='1',note:cut(g('note'),300)};
    if(!o.room||!o.name){toast('호실과 이름을 적어주세요');return}
    const ed=f.dataset.edit;
    if(ed){send({t:'unitEdit',id:ed,o});P.nav.pop();toast('수정했어요')}
    else{const id='u'+uid();send({t:'unit',u:{id,paid:{},joined:false,...o}});P.nav=[{v:'unit',id}];P.tab.L='book';DV.b=o.b;saveD();toast(`${o.room}호를 등록했어요. 이제 초대해 보세요`)}
    rP()},
  notice:f=>{const fd=new FormData(f);const x={id:'n'+uid(),b:fd.get('b')||'all',title:cut(String(fd.get('title')).trim(),60),body:cut(String(fd.get('body')).trim(),600),date:TODAY,sched:String(fd.get('sched')||'')};
    send({t:'notice',x});const n=x.b==='all'?S.units.length:S.units.filter(u=>u.b===x.b).length;P.nav=[{v:'notices'}];rP();toast(`${n}세대에 공지를 보냈어요`)},
  req:f=>{const fd=new FormData(f);const u=me();send({t:'req',r:{id:'r'+uid(),u:u.id,cat:String(fd.get('cat')),title:cut(String(fd.get('title')).trim(),60),body:cut(String(fd.get('body')).trim(),600),date:TODAY,status:'접수',photo:!!(f.elements.photo?.files?.length)}});rP();toast('집주인에게 요청을 보냈어요')},
  exp:f=>{const fd=new FormData(f);const amt=parseInt(String(fd.get('amt')).replace(/[^\d]/g,''))||0;if(!amt){toast('금액을 적어주세요');return}
    const k=mkey(Y,M-(5-P.revSel));send({t:'exp',e:{id:'e'+uid(),b:fd.get('b')||(curB()==='all'?S.buildings[0].id:curB()),m:k,cat:String(fd.get('cat')),amt,memo:cut(String(fd.get('memo')||'').trim(),60)}});closeSheet();rP();toast(`${mlab(k)} 지출에 넣었어요`)},
  vendor:f=>{const fd=new FormData(f);send({t:'vendor',v:{id:'v'+uid(),name:cut(String(fd.get('name')).trim(),30),role:String(fd.get('role')),phone:cut(String(fd.get('phone')).trim(),20)}});closeSheet();rP();toast('연락처를 저장했어요')},
  bldg:f=>{const fd=new FormData(f),v={name:cut(String(fd.get('name')).trim(),30),addr:cut(String(fd.get('addr')||'').trim(),60),acct:cut(String(fd.get('acct')||'').trim(),40)};
    if(f.dataset.id){send({t:'bldgEdit',id:f.dataset.id,v});toast('건물 정보를 고쳤어요')}else{const b={id:'b'+uid(),holder:DV.name,...v};send({t:'bldg',b});DV.b=b.id;saveD();toast(`${b.name}을 추가했어요`)}
    closeSheet();rP()},
  survey:f=>{const fd=new FormData(f);const will=fd.get('will');if(!will){toast('첫 질문에 답해 주세요');f.querySelector('.scale')?.scrollIntoView({behavior:'smooth',block:'center'});return}
    const n=new Date();
    const a={at:`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())} ${nowT()}`,name:DV.name,will,feats:fd.getAll('feats').join(', '),pay:fd.get('pay')||'',design:fd.get('design')||'',units:fd.get('units')||'',now:fd.get('now')||'',memo:cut(String(fd.get('memo')||'').trim(),600),ui:S.ui};
    send({t:'answer',a});P.nav=[];rP();sheet(`<div style="text-align:center;padding:10px 0"><span class="ci" style="width:72px;height:72px;margin:0 auto 14px">${ic('check',36,2.6)}</span><h2>소중한 의견 감사합니다</h2><p class="mute">앱을 만드는 데 꼭 반영할게요.</p><button class="btn pri" style="margin-top:14px" data-a="closeX">닫기</button></div>`)}
};
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-a]');if(!t)return;
  if(t.dataset.a==='ovClose'){if(e.target===t)closeSheet();return}
  const f=A[t.dataset.a];if(f)f(t.dataset,t);
});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();F[f.dataset.f]?.(f)});
document.addEventListener('change',e=>{
  const t=e.target,c=t.dataset.ch;
  if(c==='ocr'){const f=t.files&&t.files[0];t.value='';runOCR(f)}
  else if(c==='invU'){P.invU=t.value;rP()}
  else if(c==='askT'){DV.nt.askTime=t.value;saveD();rP()}
  else if(c==='photo'){const l=t.closest('form')?.querySelector('[data-photo-l]');if(l&&t.files[0])l.innerHTML=ic('check',20,2.6)+'사진 1장 붙였어요'}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});

/* ---------- 시작 ---------- */
const qs=new URLSearchParams(location.search),qc=qs.get('code');
if(qs.has('code')||qs.has('relay'))history.replaceState(null,'',location.pathname);
rP();
setTimeout(()=>{
  P.scr='app';
  if(qc&&!DV.logged){P.ob={step:'invite',role:'T',code:qc.toUpperCase(),hist:['role']}}
  rP();afterOpen();
},900);
if(DV.room){pollOnce().then(connect);flush()}
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();

/* 건물수첩 시연판
 * 두 휴대폰(집주인 폰, 세입자 폰)이 같은 "시연 방"에 들어가 실시간으로 주고받는다.
 * 중계는 ntfy.sh 공개 서버(계정 불필요)를 쓴다. 각 동작은 작은 "op" 메시지로 보내고,
 * 두 폰은 빈 상태 위에 op를 차례로 적용해 같은 상태를 만든다.
 * 주소 뒤에 ?relay=https://내-ntfy-서버 를 붙이면 다른 중계 서버를 쓸 수 있다.
 */
(()=>{
/* 구글폼 '앱에 넣을 주소'(미리 채우기 주소). 시연 도우미에서 붙여넣어도 된다. */
const FORM_URL='https://docs.google.com/forms/d/e/1FAIpQLSdBCIZqb-jZA_ufm9RR04iYeWfX3Zc6lxYA0q4bvoO455QULg/viewform?usp=header';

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
const dot2=s=>String(s||'').replace(/-/g,'.');
const ddt=n=>n>0?'D-'+n:n===0?'오늘':(-n)+'일 지남';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const nowT=()=>{const n=new Date();return pad(n.getHours())+':'+pad(n.getMinutes())};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const cut=(s,n)=>String(s??'').slice(0,n);
const jo=(w,a,b)=>{w=String(w);const c=w.charCodeAt(w.length-1);return w+((c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28)?a:b)};
const fmtPhone=(v,tr)=>{const d=String(v).replace(/\D/g,'').slice(0,11);
  if(tr){if(d.startsWith('02')){if(d.length===2)return'02-'}else{if(d.length===3)return d+'-';if(d.length===7)return d.slice(0,3)+'-'+d.slice(3)+'-'}}
  if(d.startsWith('02')){if(d.length<3)return d;if(d.length<6)return d.slice(0,2)+'-'+d.slice(2);if(d.length<10)return d.slice(0,2)+'-'+d.slice(2,5)+'-'+d.slice(5);return d.slice(0,2)+'-'+d.slice(2,6)+'-'+d.slice(6,10)}
  if(d.length<4)return d;if(d.length<8)return d.slice(0,3)+'-'+d.slice(3);if(d.length<11)return d.slice(0,3)+'-'+d.slice(3,6)+'-'+d.slice(6);return d.slice(0,3)+'-'+d.slice(3,7)+'-'+d.slice(7)};

const IP={home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',book:'M5 4h11a3 3 0 0 1 3 3v14H8a3 3 0 0 1-3-3zM5 18a3 3 0 0 1 3-3h11',cal:'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',chart:'M5 20V11M12 20V5M19 20v-7',more:'M5 12h.01M12 12h.01M19 12h.01',cam:'M3 8h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8',mega:'M3 10v4h4l8 5V5l-8 5zM19 9a4 4 0 0 1 0 6',phone:'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2',msg:'M4 5h16v11H9l-5 4z',plus:'M12 5v14M5 12h14',minus:'M5 12h14',chev:'M9 6l6 6-6 6',back:'M15 5l-7 7 7 7',down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',bell:'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21a2 2 0 0 0 4 0',tool:'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z',inbox:'M3 13h5l1.5 3h5L16 13h5M5.5 5h13L21 13v6H3v-6z',link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',bldg:'M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4',check:'M5 12l5 5 9-10',wallet:'M3 7h18v13H3zM3 7l3-4h11M16 13h2',send:'M4 12 20 4l-6 16-3-7z',inv:'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 21a7 7 0 0 1 11-5.7M19 14v6M16 17h6',doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',pen:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',img:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',copy:'M8 8h12v12H8zM16 8V4H4v12h4',type:'M4 7V5h16v2M12 5v14M9 19h6',help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01',out:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',chat:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',car:'M5 17v-5l2-5h10l2 5v5zM5 17v2M19 17v2M8 14h.01M16 14h.01',shop:'M4 10V20h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',dl:'M12 4v11M7 10l5 5 5-5M5 20h14',heart:'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10'};
const ic=(n,s=24,w=2)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IP[n]}"/></svg>`;

/* ---------- 저장 ---------- */
const LSD='gsc.dev.v2',LSR='gsc.room.v2',LSS='gsc.survey.v1',LSO='gsc.outbox.v2',LSRL='gsc.relay',LSF='gsc.form';
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const devDef=()=>({id:uid(),role:null,logged:false,name:'',phone:'',unit:null,b:null,joined:'',font:'m',theme:'sys',nt:{ask:true,askTime:'20',sent:true,req:true,day:true,before:true,news:true},room:null,lastId:null,used:{}});
let DV=Object.assign(devDef(),load(LSD,{}));
let S=load(LSR,null);if(S&&S.room!==DV.room)S=null;
let RES=load(LSS,[]),OUT=load(LSO,[]);
const saveD=()=>store(LSD,DV);
const save=()=>store(LSR,S);
const blank=base=>({room:null,ll:'',llPhone:'',ui:'a',base,form:'',snooze:{},sentAt:{},askNow:[],alerts:[],applied:[],buildings:[],units:[],exp:[],notices:[],reqs:[],vendors:[]});
const USED={reply:'요청 답변',auto:'자동 채우기(시연)',bwz:'건물 등록',twz:'세입자 등록',ocr:'계약서 찍기',ledger:'건물 장부 보기',invite:'세입자 초대',paid:'월세 확인',notice:'공지 보내기',exp:'지출 적기',cal:'달력',rev:'수익',export:'엑셀 받기',contacts:'연락처',reqs:'요청 확인'};
const use=k=>{if(DV.role!=='L')return;DV.used=DV.used||{};if(!DV.used[k]){DV.used[k]=1;saveD()}};

/* ---------- 화면 상태 ---------- */
const P={el:$('#app'),view:$('#app .view'),layer:$('#app .layer'),scr:'splash',nav:[],tab:{L:'home',T:'home'},ob:null,page:null,wz:null,calOff:0,calSel:null,revSel:5,ctab:'t',invU:null,lf:'all',bmode:'draw',bk:0,bf:'all',fill:null,ocrPre:null,lastKey:'',dayPushed:false};
const bOf=id=>S?.buildings.find(b=>b.id===id);
const curB=()=>{if(!S||!S.buildings.length)return'all';if(DV.b==='all'&&S.buildings.length>1)return'all';return bOf(DV.b)?DV.b:S.buildings[0].id};
const bName=()=>!S?.buildings.length?'건물수첩':curB()==='all'?'모든 건물':(bOf(curB())?.name||'');
const inB=x=>curB()==='all'||x===curB();
const UB=()=>S.units.filter(u=>inB(u.b));
const unit=id=>S?.units.find(u=>u.id===id);
const me=()=>unit(DV.unit);
const holder=b=>b?.holder||S?.ll||'';
const sortU=a=>a.slice().sort((x,y)=>S.buildings.findIndex(b=>b.id===x.b)-S.buildings.findIndex(b=>b.id===y.b)||x.room.localeCompare(y.room,'ko',{numeric:true}));
const telHref=p=>'tel:'+String(p).replace(/[^\d+]/g,'');
const smsHref=(p,b)=>'sms:'+String(p).replace(/[^\d+]/g,'')+(b?'?&body='+encodeURIComponent(b):'');
const fid=k=>'f-'+k;
const BASE=location.origin+location.pathname;
const unitAt=(bid,key)=>S?.units.find(u=>u.b===bid&&u.key===key);

/* 돈: 월세가 없는 전세라도 관리비를 매달 받으면 납부일을 챙긴다 */
const tracked=u=>u.payDay>0&&(u.rent+u.fee)>0;
const started=u=>!u.start||u.start<=TODAY;
const kindOf=u=>u.rent>0?'월세':'관리비';
const dueAmt=u=>u.rent+u.fee;
function st(u){
  if(!tracked(u))return['전세','teal'];
  if(!started(u))return['입주 전','gray'];
  const p=u.paid[MK];
  if(p==='paid')return['받음','blue'];
  if(p==='sent')return['확인 필요','org'];
  if(u.payDay<D)return['미납','red'];
  if(u.payDay===D)return['오늘','org'];
  return[u.payDay+'일 예정','gray'];
}
const badge=([t,c])=>`<span class="badge b-${c==='teal'?'teal':c}">${t}</span>`;
function stK(u,k){if(k===MK)return st(u);if(!tracked(u))return['전세','teal'];if(u.start&&u.start.slice(0,7)>k)return['입주 전','gray'];const p=u.paid[k];if(p==='paid')return['받음','blue'];if(p==='sent')return['확인 필요','org'];return['기록 없음','gray']}
const PILL={blue:'s-paid',org:'s-sent',red:'s-due',teal:'s-jeon',gray:'s-wait'};
const pillT=t=>t==='확인 필요'?'확인':t.endsWith(' 예정')?t.replace(' 예정',''):t;
const isVac=(b,k)=>(b.vacant||[]).includes(k);
const condText=u=>[u.type,u.type==='전세'?'전세금 '+man(u.jeonse):'보증금 '+man(u.deposit),u.rent?'월세 '+man(u.rent):'',u.fee?'관리비 '+man(u.fee):'',u.payDay?`매월 ${u.payDay}일`:''].filter(Boolean).join(' · ');

/* ---------- 건물 구조 ---------- */
function floorsOf(b){
  const s=b.spec||{floors:1,first:'home',same:true,n:1,per:[1],base:0,roof:0},nm=b.names||{},R=[];
  const nmOf=(k,d)=>nm[k]||d,perOf=f=>s.same?s.n:(s.per[f-1]??s.n);
  if(s.roof>0)R.push({lab:'옥탑',kind:'roof',rooms:Array.from({length:s.roof},(_,i)=>({key:'R'+(i+1),name:nmOf('R'+(i+1),s.roof>1?'옥탑'+(i+1):'옥탑')}))});
  for(let f=s.floors;f>=1;f--){
    const kind=f===1?s.first:'home';
    if(kind==='park'){R.push({lab:'1층',kind,rooms:[]});continue}
    R.push({lab:f+'층',kind,rooms:Array.from({length:perOf(f)},(_,i)=>({key:`F${f}-${i+1}`,name:nmOf(`F${f}-${i+1}`,String(f*100+i+1))}))});
  }
  if(s.base>0)R.push({lab:'지하',kind:'base',rooms:Array.from({length:s.base},(_,i)=>({key:'B'+(i+1),name:nmOf('B'+(i+1),'B'+pad(i+1))}))});
  return R;
}
const allRooms=b=>floorsOf(b).flatMap(r=>r.rooms);
/* mode: ledger(장부) · pick(호실 고르기) · name(이름 바꾸기) · view(보기만) */
const bmax=b=>Math.max(1,...floorsOf(b).map(r=>r.rooms?r.rooms.length:0));
function bdraw(b,mode,o={}){
  const rows=floorsOf(b),roof=rows.find(r=>r.kind==='roof'),base=rows.find(r=>r.kind==='base'),mid=rows.filter(r=>r!==roof&&r!==base);
  const mx=Math.max(1,...rows.map(r=>r.rooms.length)),k=o.k||MK,f=o.f&&o.f!=='all'?o.f:null;
  const tile=r=>{
    const u=b.id?unitAt(b.id,r.key):null,vac=!!(b.id&&isVac(b,r.key)),num=`<b>${esc(r.name)}</b>`;
    if(mode==='ledger'){
      if(u){const s=stK(u,k),dim=f&&!((f==='due'&&s[1]==='red')||(f==='sent'&&s[1]==='org'));
        return`<button class="rm ${PILL[s[1]]}${dim?' dim':''}" data-a="roomTap" data-b="${b.id}" data-k="${r.key}" aria-label="${esc(r.name)}호 ${esc(u.name)} ${s[0]}">${num}<span class="nm">${esc(u.name)}</span><i class="pl">${pillT(s[0])}</i></button>`}
      const dim=f&&f!=='empty';
      return`<button class="rm ${vac?'vac':'emp'}${dim?' dim':''}" data-a="roomTap" data-b="${b.id}" data-k="${r.key}" aria-label="${esc(r.name)}호 ${vac?'공실':'비어 있음'}">${num}${vac?'<i class="pl">공실</i>':`<span class="add">${ic('plus',14,2.8)}</span>`}</button>`}
    if(mode==='fill'){
      if(r.key===o.cur)return`<span class="rm cur">${num}<i class="pl">지금</i></span>`;
      if(u)return`<span class="rm s-paid">${num}<i class="pl">입주</i></span>`;
      return`<span class="rm ${vac?'vac':'emp'}">${num}${vac?'<i class="pl">공실</i>':''}</span>`}
    if(mode==='pick'){
      const mine=o.self&&u&&u.id===o.self;
      if(u&&!mine)return`<span class="rm off">${num}<span class="nm">${esc(u.name)}</span></span>`;
      const on=o.sel===r.key;
      return`<button class="rm ${on?'cur':'emp'}" data-a="wzRoom" data-b="${b.id}" data-k="${r.key}" data-n="${esc(r.name)}">${num}${on?'<i class="pl">선택</i>':`<span class="add">${ic('plus',14,2.8)}</span>`}</button>`}
    if(mode==='name')return`<button class="rm" data-a="wzRename" data-k="${r.key}" aria-label="${esc(r.name)} 이름 바꾸기">${num}<span class="add">${ic('pen',12,2.4)}</span></button>`;
    return`<span class="rm">${num}</span>`;
  };
  const row=(lab,rs,cls='')=>`<div class="bd-row${cls?' '+cls:''}"><span class="fl">${lab}</span><div class="rms">${rs.map(tile).join('')}</div></div>`;
  let h=`<div class="bd${mx>=5?' dense':''}${mx>=7?' wide':''}${o.small?' small':''}" style="--n:${mx}"><div class="bd-in">`;
  if(roof)h+=`<div class="bd-row top"><span class="fl"></span><div class="rms">${'<span></span>'.repeat(Math.max(0,mx-roof.rooms.length))}${roof.rooms.map(tile).join('')}</div></div>`;
  h+=`<div class="bd-roof"></div><div class="bd-body">`;
  for(const r of mid){
    if(r.kind==='park')h+=`<div class="bd-row park"><span class="fl">1층</span><div class="pk" aria-label="1층 주차장"><i></i>${ic('car',22)}<i></i>${ic('car',22)}<i></i></div></div>`;
    else h+=row(r.lab,r.rooms,r.kind==='shop'?'shop':'');
  }
  h+=`<div class="bd-base"><span class="fl"></span><div class="ent"><span class="cn"></span><span class="dr"></span></div></div></div>`;
  h+=`<div class="bd-gnd"><span class="bush l"></span><span class="bush r"></span></div>`;
  if(base)h+=`<div class="bd-under">${row('지하',base.rooms)}</div>`;
  return h+'</div></div>';
}
const pendRooms=(b,skip=[])=>floorsOf(b).slice().reverse().flatMap(r=>r.rooms).filter(r=>!unitAt(b.id,r.key)&&!isVac(b,r.key)&&!skip.includes(r.key));
function codeOf(u){
  const dup=S.units.some(x=>x.id!==u.id&&x.room.toUpperCase()===u.room.toUpperCase());
  return `${S.room}-${dup?(S.buildings.findIndex(b=>b.id===u.b)+1)+'-':''}${u.room}`;
}
function findByCode(rest){
  rest=rest.replace(/호$/,'').toUpperCase();
  const m=rest.match(/^(\d+)-(.+)$/);
  if(m){const b=S.buildings[Number(m[1])-1];const u=b&&S.units.find(x=>x.b===b.id&&x.room.toUpperCase()===m[2]);if(u)return u}
  return S.units.find(x=>x.room.toUpperCase()===rest);
}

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
  if(op.t==='init'){if(S&&S.applied.includes(op.k))return;S=blank(op.base);S.room=op.room;S.ll=op.name||'';S.llPhone=op.phone||'';S.applied=[op.k];save();return}
  if(!S||S.applied.includes(op.k))return;
  const u=op.id?unit(op.id):null;
  switch(op.t){
    case'paid':if(u)u.paid[op.m]='paid';break;
    case'unpaid':if(u)delete u.paid[op.m];break;
    case'snooze':S.snooze[op.id]=op.d;break;
    case'sent':if(u){u.paid[op.m]='sent';S.sentAt[op.id]=op.at}break;
    case'cancel':if(u&&u.paid[op.m]==='sent')delete u.paid[op.m];break;
    case'req':S.reqs.push(op.r);break;
    case'reqst':{const r=S.reqs.find(x=>x.id===op.id);if(r){r.status=op.s;if(op.msg)(r.replies=r.replies||[]).push({t:op.msg,at:op.at||''})}}break;
    case'notice':S.notices.push(op.x);break;
    case'exp':S.exp.push(op.e);break;
    case'unit':if(!unit(op.u.id)){S.units.push(op.u);const b=bOf(op.u.b);if(b&&b.vacant)b.vacant=b.vacant.filter(x=>x!==op.u.key)}break;
    case'vacant':{const b=bOf(op.b);if(b){b.vacant=(b.vacant||[]).filter(x=>x!==op.key);if(op.on)b.vacant.push(op.key)}}break;
    case'unitEdit':if(u)Object.assign(u,op.o);break;
    case'unitDel':S.units=S.units.filter(x=>x.id!==op.id);S.reqs=S.reqs.filter(r=>r.u!==op.id);break;
    case'bldg':if(!bOf(op.b.id))S.buildings.push(op.b);break;
    case'bldgEdit':{const b=bOf(op.id);if(b)Object.assign(b,op.v)}break;
    case'bldgDel':S.buildings=S.buildings.filter(b=>b.id!==op.id);S.units=S.units.filter(x=>x.b!==op.id);break;
    case'vendor':S.vendors.push(op.v);break;
    case'join':{const x=unit(op.unit);if(x)x.joined=true}break;
    case'ui':S.ui=op.v;break;
    case'form':S.form=op.u||'';break;
    case'auto':genAuto(op);break;
    case'demoAsk':S.askNow=S.units.filter(x=>tracked(x)&&started(x)&&!x.paid[MK]).map(x=>x.id);break;
  }
  S.applied.push(op.k);if(S.applied.length>900)S.applied=S.applied.slice(-700);
  save();
  if(!local&&!replaying)effects(op);
}
function effects(op){
  const u=op.id?unit(op.id):null;
  switch(op.t){
    case'sent':if(u)alertTo('L',u.id,`${u.room}호 ${u.name}님이 ${kindOf(u)}를 보냈대요`,`${man(dueAmt(u))} · 들어왔는지 확인해 주세요`,'home','sent');break;
    case'paid':if(u)alertTo('T',u.id,op.was==='sent'?'집주인이 납부를 확인했어요':`${mlab(op.m)} ${kindOf(u)}가 확인됐어요`,`${mlab(op.m)} ${man(dueAmt(u))}`,'home',null);break;
    case'req':{const x=unit(op.r.u);if(x)alertTo('L',x.id,`${x.room}호 새 ${op.r.cat} 요청`,op.r.title,'reqs','req')}break;
    case'reqst':{const r=S.reqs.find(x=>x.id===op.id);if(r)alertTo('T',r.u,op.msg?'집주인이 답변을 보냈어요':op.s==='완료'?'요청이 처리됐어요':'집주인이 요청을 확인했어요',op.msg?`${r.title} · ${cut(op.msg,40)}`:r.title,'reqd:'+r.id,null)}break;
    case'notice':{const m=me();if(DV.role==='T'&&m&&(op.x.b==='all'||op.x.b===m.b))alertTo('T',m.id,`새 공지 · ${op.x.title}`,cut(op.x.body,40),'news','news')}break;
    case'join':{const x=unit(op.unit);if(x)alertTo('L',null,`${x.room}호 ${x.name}님이 건물수첩에 들어왔어요`,'이제 월세 알림과 공지를 앱으로 받아요','book',null)}break;
    case'ui':rP();break;
    case'survey':if(DV.role==='L'&&DV.logged){closeSheet();push('잠깐 의견을 들려주세요','써보신 느낌을 2분만 여쭤볼게요','feedback');fbSheet()}break;
    case'answer':if(DV.role!=='L'&&!RES.some(a=>a.k===op.k)){RES.push({k:op.k,...op.a});store(LSS,RES);push('설문 응답이 도착했어요',`${op.a.area||''} · 사용 의향 ${op.a.will}/5`,'demo')}break;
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
  Object.assign(P,{nav:[],ob:null,page:null,wz:null,tab:{L:'home',T:'home'},dayPushed:false,lf:'all'});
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
function dayPush(force){const u=me();if(!u||!tracked(u))return;if(u.paid[MK]){if(force)push(`${M+1}월 ${kindOf(u)}는 이미 처리됐어요`,'다음 납부일에 다시 알려드릴게요','home','오전 9:00');return}push(`오늘은 ${M+1}월 ${kindOf(u)} 납부일이에요`,`${won(dueAmt(u))} · 보내셨다면 '납부 완료'를 눌러주세요`,'home','오전 9:00')}
const askList=()=>S.units.filter(u=>tracked(u)&&started(u)&&!u.paid[MK]&&(u.payDay===D||S.askNow.includes(u.id))&&S.snooze[u.id]!==TODAY);
function askPush(){const a=askList();const at=`오후 ${Number(DV.nt.askTime||20)-12}:00`;
  if(a.length)push(`${a[0].room}호 ${a[0].name}님 ${kindOf(a[0])} 받으셨나요?`,a.length>1?`오늘 확인할 곳이 ${a.length}곳 있어요`:`${man(dueAmt(a[0]))} · 눌러서 답해 주세요`,'home',at);
  else push(S.units.length?'이번 달 월세는 모두 확인됐어요':'월세 받을 세입자를 등록해 보세요',S.units.length?'수고 많으셨어요':'납부일 저녁에 먼저 물어봐 드려요','home',at)}
function afterOpen(){
  if(!DV.logged||DV.role!=='T'||P.dayPushed)return;
  const u=me();if(!u||!tracked(u)||u.paid[MK]||!DV.nt.day||u.payDay!==D)return;
  P.dayPushed=true;setTimeout(()=>dayPush(false),1500);
}
const qrSvg=t=>{try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true,alt:'QR 코드'})}catch(e){return''}};

/* ---------- 지역 (시 → 구 → 동) ---------- */
const RG_SEOUL={
'강남구':'개포동 논현동 대치동 도곡동 삼성동 세곡동 수서동 신사동 압구정동 역삼동 율현동 일원동 자곡동 청담동',
'강동구':'강일동 고덕동 길동 둔촌동 명일동 상일동 성내동 암사동 천호동',
'강북구':'미아동 번동 수유동 우이동',
'강서구':'가양동 개화동 공항동 등촌동 마곡동 방화동 염창동 외발산동 내발산동 화곡동',
'관악구':'남현동 봉천동 신림동',
'광진구':'광장동 구의동 군자동 능동 자양동 중곡동 화양동',
'구로구':'가리봉동 개봉동 고척동 구로동 궁동 신도림동 오류동 온수동 천왕동 항동',
'금천구':'가산동 독산동 시흥동',
'노원구':'공릉동 상계동 월계동 중계동 하계동',
'도봉구':'도봉동 방학동 쌍문동 창동',
'동대문구':'답십리동 신설동 용두동 이문동 장안동 전농동 제기동 청량리동 회기동 휘경동',
'동작구':'노량진동 대방동 동작동 본동 사당동 상도동 신대방동 흑석동',
'마포구':'공덕동 구수동 노고산동 당인동 대흥동 도화동 동교동 마포동 망원동 상수동 상암동 서교동 성산동 신공덕동 신수동 아현동 연남동 염리동 용강동 중동 창전동 합정동',
'서대문구':'남가좌동 냉천동 대신동 대현동 미근동 봉원동 북가좌동 북아현동 신촌동 연희동 영천동 옥천동 창천동 천연동 충정로 현저동 홍은동 홍제동',
'서초구':'내곡동 반포동 방배동 서초동 신원동 양재동 염곡동 우면동 원지동 잠원동',
'성동구':'금호동 도선동 마장동 사근동 상왕십리동 하왕십리동 성수동 송정동 옥수동 용답동 응봉동 행당동 홍익동',
'성북구':'길음동 돈암동 동선동 동소문동 보문동 삼선동 상월곡동 하월곡동 석관동 성북동 안암동 장위동 정릉동 종암동',
'송파구':'가락동 거여동 마천동 문정동 방이동 삼전동 석촌동 송파동 신천동 오금동 잠실동 장지동 풍납동',
'양천구':'목동 신월동 신정동',
'영등포구':'당산동 대림동 도림동 문래동 신길동 양평동 양화동 여의도동 영등포동',
'용산구':'갈월동 남영동 도원동 동빙고동 서빙고동 동자동 문배동 보광동 산천동 신계동 신창동 용문동 용산동 원효로 이촌동 이태원동 청파동 한강로 한남동 효창동 후암동',
'은평구':'갈현동 구산동 녹번동 대조동 불광동 수색동 신사동 역촌동 응암동 증산동 진관동',
'종로구':'가회동 계동 구기동 교남동 명륜동 무악동 부암동 사직동 삼청동 숭인동 신영동 옥인동 이화동 동숭동 창신동 청운동 평창동 행촌동 혜화동 홍지동 효제동',
'중구':'광희동 남대문로 다산동 만리동 명동 무학동 묵정동 신당동 을지로 장충동 정동 중림동 충무로 필동 황학동 회현동 흥인동',
'중랑구':'망우동 면목동 묵동 상봉동 신내동 중화동'};
const RG_OTHER={
'부산':'강서구 금정구 기장군 남구 동구 동래구 부산진구 북구 사상구 사하구 서구 수영구 연제구 영도구 중구 해운대구',
'대구':'군위군 남구 달서구 달성군 동구 북구 서구 수성구 중구',
'인천':'강화군 계양구 남동구 동구 미추홀구 부평구 서구 연수구 옹진군 중구',
'광주':'광산구 남구 동구 북구 서구',
'대전':'대덕구 동구 서구 유성구 중구',
'울산':'남구 동구 북구 울주군 중구',
'세종':'세종시',
'경기':'고양시 과천시 광명시 광주시 구리시 군포시 김포시 남양주시 동두천시 부천시 성남시 수원시 시흥시 안산시 안성시 안양시 양주시 오산시 용인시 의왕시 의정부시 이천시 파주시 평택시 포천시 하남시 화성시 여주시 양평군 가평군 연천군',
'강원':'강릉시 동해시 삼척시 속초시 원주시 춘천시 태백시 그 밖의 군',
'충북':'제천시 청주시 충주시 그 밖의 군',
'충남':'계룡시 공주시 논산시 당진시 보령시 서산시 아산시 천안시 그 밖의 군',
'전북':'군산시 김제시 남원시 익산시 전주시 정읍시 그 밖의 군',
'전남':'광양시 나주시 목포시 순천시 여수시 그 밖의 군',
'경북':'경산시 경주시 구미시 김천시 문경시 상주시 안동시 영주시 영천시 포항시 그 밖의 군',
'경남':'거제시 김해시 밀양시 사천시 양산시 진주시 창원시 통영시 그 밖의 군',
'제주':'서귀포시 제주시'};
const RG_SI=['서울',...Object.keys(RG_OTHER)];
const rgGus=si=>si==='서울'?Object.keys(RG_SEOUL):(RG_OTHER[si]||'').split(' ');
const rgDongs=(si,gu)=>si==='서울'&&RG_SEOUL[gu]?RG_SEOUL[gu].split(' '):[];
function regionPick(d){
  const g=d.rg||{},grid=(a,act)=>`<div class="rgg">${a.map(x=>`<button type="button" class="rgb" data-a="${act}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
  const crumb=g.si?`<div class="rgc"><button type="button" data-a="rgBack" data-l="0">${esc(g.si)}</button>${g.gu?`${ic('chev',16)}<button type="button" data-a="rgBack" data-l="1">${esc(g.gu)}</button>`:''}${ic('chev',16)}<span>${g.gu?'동':g.si==='서울'?'구':'시·구'}</span></div>`:'';
  if(!g.si)return`${d.addr?`<button type="button" class="rgnow" data-a="wzSkip" data-k="addr" data-v="${esc(d.addr)}"><span class="rt"><small>지금 주소</small><b>${esc(d.addr)}</b></span><span class="go">그대로 둘게요</span></button>`:''}<p class="rgl">시·도</p>${grid(RG_SI,'rgSi')}`;
  if(!g.gu)return crumb+grid(rgGus(g.si),'rgGu');
  const ds=rgDongs(g.si,g.gu);
  if(ds.length&&!g.self)return crumb+grid(ds,'rgDong')+`<button type="button" class="lnk" style="align-self:center;margin-top:14px" data-a="rgSelf">찾는 동이 없어요 · 직접 적을게요</button>`;
  return crumb+`<form data-f="wz" class="wzf"><input class="big" name="v" id="${fid('wbd')}" placeholder="예) 신림동" autocomplete="off" maxlength="20">${wzFoot()}</form>`;
}

/* ---------- 시연용: 평균적인 건물로 자동 채우기 (진짜 앱에서는 뺄 것) ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const AU_N1='김이박최정강조윤장임한오서신권황안송류홍'.split(''),AU_N2=['민지','서연','영수','준호','하늘','지훈','수빈','예린','도윤','현우','지아','태윤','유진','성민','다은','건우','소희','재원','나연','동현','시우','채원','민혁','가은'];
const AU_SHOP=['망원분식','하나부동산','동네세탁','온누리약국','카페 봄','행복미용실'];
function genAuto(op){
  const r=rng(op.seed),pick=a=>a[Math.floor(r()*a.length)],ri=(a,b)=>a+Math.floor(r()*(b-a+1));
  const [y,m,dd]=op.d.split('-').map(Number),mk=mkey(y,m-1),sid=op.seed.toString(36);let n=0;
  if(op.newB&&!S.buildings.length){
    S.buildings.push({id:'b'+sid,name:'행복빌라',addr:'서울 관악구 신림동',acct:'국민 123456-78-901234',holder:S.ll||'',spec:{floors:4,first:'shop',same:false,n:3,per:[2,3,3,3],base:0,roof:1},names:{},vacant:[]});
  }
  const bs=S.buildings.filter(b=>!op.b||b.id===op.b),made=[];
  for(const b of bs){
    const rooms=pendRooms(b),shopF=b.spec?.first==='shop';
    rooms.forEach((rm,i)=>{
      if(rooms.length>=5&&i>0&&r()<.1){b.vacant=(b.vacant||[]).filter(x=>x!==rm.key).concat(rm.key);return}
      const shop=shopF&&rm.key.startsWith('F1-'),low=rm.key.startsWith('B')||rm.key.startsWith('R');
      const x=r(),type=shop?'월세':x<.12?'전세':x<.22?'반전세':'월세';
      let deposit,rent,fee;
      if(shop){deposit=ri(2,5)*1000;rent=ri(10,18)*10;fee=10}
      else if(type==='전세'){deposit=ri(12,24)*1000;rent=0;fee=pick([0,0,5])}
      else if(type==='반전세'){deposit=ri(5,10)*1000;rent=ri(4,7)*5;fee=pick([5,7])}
      else{deposit=pick([500,1000,1000,1500,2000]);rent=low?ri(7,9)*5:ri(9,14)*5;fee=pick([5,5,7,8,10])}
      const ago=ri(2,22),sd=new Date(y,m-1-ago,ri(1,28)),ed=new Date(sd.getFullYear()+(shop?2:2),sd.getMonth(),sd.getDate()-1);
      const tr=(rent+fee)>0,payDay=tr?pick([1,5,5,10,10,15,20,25]):0;
      const u={id:'u'+sid+'_'+(n++),b:b.id,key:rm.key,room:rm.name,name:shop?pick(AU_SHOP):pick(AU_N1)+pick(AU_N2),phone:`010-5550-${ri(1000,9999)}`,birth:'',type,deposit:deposit*1e4,rent:rent*1e4,fee:fee*1e4,jeonse:type==='전세'?deposit*1e4:0,payDay,start:ds(sd),end:ds(ed),parking:r()<.3,note:'',paid:{},joined:false};
      if(tr){for(let k=1;k<=ago;k++)u.paid[mkey(y,m-1-k)]='paid';}
      S.units.push(u);made.push(u);
      if(b.vacant)b.vacant=b.vacant.filter(x=>x!==rm.key);
    });
  }
  // 이번 달: 납부일이 지난 집은 대부분 받음, 한두 곳은 확인 필요·미납
  const due=made.filter(u=>u.payDay&&u.payDay<=dd);
  due.forEach((u,i)=>{const x=r();if(i===0&&due.length>=3)return;if(i===1&&due.length>=4){u.paid[mk]='sent';S.sentAt[u.id]=`${m}월 ${Math.max(1,dd-1)}일 21:14`;return}if(x<.85)u.paid[mk]='paid'});
  const late=made.find(u=>u.payDay&&u.payDay<=dd&&!u.paid[mk]&&u.paid[mkey(y,m-2)]);if(late&&made.length>=6)delete late.paid[mkey(y,m-2)];
  for(const b of bs){for(let k=0;k<4;k++){const key=mkey(y,m-1-k);
    S.exp.push({id:'e'+sid+'_'+(n++),b:b.id,m:key,cat:'공용관리비',amt:ri(9,16)*1e4,memo:'계단 청소·공용 전기'});
    if(r()<.6)S.exp.push({id:'e'+sid+'_'+(n++),b:b.id,m:key,cat:'공과금',amt:ri(4,9)*1e4,memo:'공용 수도'});
    if(k===1||r()<.25)S.exp.push({id:'e'+sid+'_'+(n++),b:b.id,m:key,cat:'수리비',amt:ri(8,30)*1e4,memo:pick(['보일러 수리','현관 도어락 교체','배수구 막힘','전등 교체'])})}}
  const ten=made.filter(u=>u.type!=='전세');
  if(ten.length>=2){
    S.reqs.push({id:'r'+sid+'a',u:ten[ten.length-1].id,cat:'수리',title:'화장실 물이 잘 안 내려가요',body:'어제 저녁부터 그래요',date:op.d,status:'접수',photo:true});
    S.reqs.push({id:'r'+sid+'b',u:ten[0].id,cat:'건의',title:'복도 전등이 깜빡여요',body:'',date:ds(new Date(y,m-1,dd-6)),status:'완료',photo:false});
  }
}

/* ---------- 의견 (구글폼) ---------- */
const formBase=()=>S?.form||load(LSF,'')||FORM_URL;
function recText(){
  const bs=S?.buildings||[],rooms=bs.reduce((a,b)=>a+allRooms(b).length,0);
  const f=Object.keys(DV.used||{}).map(k=>USED[k]).filter(Boolean).join(', ');
  return `${md(TODAY)} · 디자인 ${(S?.ui||'a').toUpperCase()} · 건물 ${bs.length}곳 · 호실 ${rooms} · 세입자 ${S?.units.length||0}명 · 써본 기능: ${f||'없음'}`;
}
function formUrl(){
  const u=formBase();if(!u)return'';
  const area=(S?.buildings||[]).map(b=>b.addr).filter(Boolean).join(', ');
  return u.replace('__REC__',encodeURIComponent(recText())).replace('__AREA__',encodeURIComponent(area));
}
function openFeedback(){
  closeSheet();use('fb');window.open(FORM_URL,'_blank','noopener');
}
const fbSheet=()=>sheet(`<div style="text-align:center;padding:6px 0"><span class="ci" style="width:64px;height:64px;margin:0 auto 12px">${ic('chat',30)}</span><h2>써보신 느낌을 들려주세요</h2><p class="mute" style="margin:0">앱 사용 느낌과 임대하시는 환경을<br>2분만 여쭤볼게요.</p><button class="btn pri" style="margin-top:18px" data-a="feedback">의견 남기기</button><button class="btn gr" style="margin-top:8px" data-a="closeX">나중에</button></div>`);
const autoBtn=(b,t,nb)=>`<button class="autob" data-a="auto" data-b="${b}"${nb?' data-n="1"':''}><i>시연용</i>${t}</button>`;
const fbCard=()=>`<button class="fb" data-a="feedback"><span class="rt"><b>써보신 의견을 들려주세요</b><small>2분이면 끝나요 · 앱을 만드는 데 꼭 반영할게요</small></span><span class="go">의견 남기기</span></button>`;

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
    <section class="card"><p class="lab">${esc(b?.name)}${b?.addr?' · '+esc(b.addr):''}</p><h3 style="font-size:1.4em">${esc(u.room)}호 ${esc(u.name)}님</h3><p class="subc" style="margin:4px 0 0">${tracked(u)?`${kindOf(u)} ${man(dueAmt(u))} · 매월 ${u.payDay}일`:`전세 ${man(u.jeonse)}`}</p></section>
    <div class="foot btns"><button class="btn gr" data-a="obBack">아니에요</button><button class="btn pri" data-a="obGo" data-s="phone">맞아요</button></div></div>`}
  if(s==='phone')return back+`<div class="ob"><form data-f="obPhone" style="display:contents"><h2 class="h1">휴대폰 번호를<br>알려주세요</h2><p class="mute" style="margin:0">문자로 인증번호를 보내드려요</p>
    <label class="fld"><span>휴대폰 번호</span><input class="in" id="${fid('ph')}" name="phone" type="tel" inputmode="numeric" value="${esc(o.phone||'')}" placeholder="010-0000-0000" required style="font-size:1.25em;font-weight:700"></label>
    <p class="nb" style="margin-left:0">시연이라 실제 문자는 가지 않아요. 아무 번호나 괜찮아요.</p>
    <div class="foot"><button class="btn pri" type="submit">인증번호 받기</button></div></form></div>`;
  if(s==='code')return back+`<div class="ob"><form data-f="obCode" style="display:contents"><h2 class="h1">인증번호 6자리를<br>넣어주세요</h2><p class="mute" style="margin:0">${esc(o.phone)}(으)로 보냈어요</p>
    <label class="fld"><span>인증번호</span><input class="in" id="${fid('cd')}" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${esc(o.otp||'')}" placeholder="······" style="font-size:1.5em;font-weight:800;letter-spacing:.3em;text-align:center"></label>
    <div class="foot"><button class="btn pri" type="submit">확인</button></div></form></div>`;
  if(s==='name')return back+`<div class="ob"><form data-f="obName" style="display:contents"><h2 class="h1">성함을 알려주세요</h2><p class="mute" style="margin:0">세입자에게 보이는 이름이에요</p>
    <label class="fld"><span>이름</span><input class="in" id="${fid('nm')}" name="name" value="${esc(o.name||'')}" placeholder="예) 홍길동" style="font-size:1.25em;font-weight:700"></label>
    <div class="foot"><button class="btn pri" type="submit">시작하기</button></div></form></div>`;
  return'';
}
function obGo(step){P.ob.hist.push(P.ob.step);P.ob.step=step;rP()}
function finishLogin(){
  const o=P.ob;
  Object.assign(DV,{role:o.role,logged:true,phone:o.phone,joined:TODAY,used:{}});
  P.ob=null;P.nav=[];P.tab[o.role]='home';
  if(o.role==='L'){
    DV.name=o.name||'집주인';DV.room=genRoom();DV.lastId=null;DV.b=null;S=null;OUT=[];
    saveD();send({t:'init',base:TODAY,name:DV.name,phone:DV.phone});connect();
    rP();bwzStart({first:true});
    toast(`${DV.name}님, 반가워요`);
  }else{
    const u=unit(o.unit);DV.unit=u.id;DV.name=u.name;saveD();
    send({t:'join',unit:u.id});connect();syncForm();
    rP();toast(`${bOf(u.b)?.name} ${u.room}호로 연결됐어요`);afterOpen();
  }
}
function syncForm(){const f=load(LSF,'');if(S&&DV.room&&f&&S.form!==f)send({t:'form',u:f})}

/* ---------- 질문형 입력 (건물·세입자) ---------- */
const Q=(q,sub)=>`<h2 class="q">${q}</h2>${sub?`<p class="qs">${sub}</p>`:'<div style="height:16px"></div>'}`;
const wzFoot=(t='다음',a='')=>`<div class="foot">${a?`<button class="btn pri" type="button" data-a="${a}">${t}</button>`:`<button class="btn pri" type="submit">${t}</button>`}</div>`;
const stp=(k,v,unit,sm,idx)=>`<div class="stp${sm?' s':''}"><button type="button" data-a="wzInc" data-k="${k}" data-d="-1" ${idx!=null?`data-i="${idx}"`:''} aria-label="줄이기">${ic('minus',sm?20:26,2.6)}</button><b>${v}<small>${unit}</small></b><button type="button" data-a="wzInc" data-k="${k}" data-d="1" ${idx!=null?`data-i="${idx}"`:''} aria-label="늘리기">${ic('plus',sm?20:26,2.6)}</button></div>`;
const opt=(k,v,t,s,on,i)=>`<button type="button" class="opt${on?' on':''}" data-a="wzPick" data-k="${k}" data-v="${esc(v)}">${i?`<span class="sq c-b">${ic(i,22)}</span>`:''}<span class="rt"><b>${t}</b>${s?`<small>${s}</small>`:''}</span>${on?ic('check',22,2.6):''}</button>`;
const amt=(v,chips,none)=>`<div class="bigu"><input name="v" inputmode="decimal" data-amt value="${v!=null&&v!==''?Math.round(v/1e3)/10:''}" placeholder="0" autocomplete="off"><em>만원</em></div><p class="read" data-read>${v?man(v):''}</p>
  <div class="chips" style="margin-top:10px">${chips.map(n=>`<button type="button" class="chip" data-a="wzAdd" data-n="${n}">+${n>=1e4?(n/1e4)+'억':n.toLocaleString('ko-KR')+'만'}</button>`).join('')}${none?`<button type="button" class="chip" data-a="wzZero">${none}</button>`:''}</div>`;

function bwzStart(o={}){
  use('bwz');
  const d={name:'',addr:'',acct:'',spec:{floors:3,first:'home',same:true,n:2,per:[2,2,2],base:0,roof:0},names:{}};
  P.wz={kind:'b',d,hist:[],step:'name',first:!!o.first};
  P.nav.push({v:'wz'});rP();
}
function bwzEdit(b){
  P.wz={kind:'b',d:JSON.parse(JSON.stringify({name:b.name,addr:b.addr,acct:b.acct,spec:b.spec,names:b.names||{}})),hist:[],step:'floors',edit:b.id};
  P.nav.push({v:'wz'});rP();
}
function twzStart(pre={},o={}){
  if(!S.buildings.length){toast('먼저 건물을 등록해 주세요');bwzStart();return}
  use(o.ocr?'ocr':'twz');
  const d={b:pre.b||(curB()==='all'?S.buildings[0].id:curB()),...pre};
  P.wz={kind:'t',d,hist:[],skip:!!(o.ocr||o.edit),edit:o.edit||null,ocr:!!o.ocr,fill:!!o.fill,step:null};
  P.wz.step=o.step||(d.key?'name':'room');
  if(o.replace)P.nav[P.nav.length-1]={v:'wz'};else P.nav.push({v:'wz'});
  rP();
}
const trackedD=d=>d.type!=='전세'||(d.fee||0)>0;
const needPaid=d=>!P.wz?.edit&&trackedD(d)&&d.payDay&&d.payDay<D&&d.start&&d.start<=ymd(Y,M,d.payDay);
function wzSteps(){
  const w=P.wz,d=w.d;
  if(w.kind==='b')return w.edit?['floors','first','per','extra','names']:['name','addr','floors','first','per','extra','names','acct'];
  const s=['room','name','phone','type','deposit'];
  if(d.type!=='전세')s.push('rent');
  s.push('fee');
  if(trackedD(d))s.push('payDay');
  s.push('period');
  if(needPaid(d))s.push('paidNow');
  s.push('parking','note','confirm');
  return s;
}
function wzFilled(s,d){return({room:d.key!=null,name:!!d.name,phone:d.phone!==undefined,type:!!d.type,deposit:d.deposit!==undefined,rent:d.rent!==undefined,fee:d.fee!==undefined,payDay:!!d.payDay,period:!!(d.start&&d.end),paidNow:d.paidNow!==undefined,parking:d.parking!==undefined,note:d.note!==undefined})[s]}
function wzAdv(){
  const w=P.wz,st=wzSteps(),i=st.indexOf(w.step);
  if(w.kind==='b'){if(i>=st.length-1){wzSaveB();return}w.hist.push(w.step);w.step=st[i+1]}
  else{w.hist.push(w.step);let n=i+1;if(w.skip)while(n<st.length-1&&wzFilled(st[n],w.d))n++;w.step=st[n]||'confirm'}
  rP();
}
function wzView(){
  const w=P.wz;if(!w){P.nav.pop();return main()}
  const st=wzSteps(),i=st.indexOf(w.step),pct=w.step==='done'?100:Math.max(6,Math.round(i/(st.length-1||1)*100));
  const hd=`<header class="wzh"><button class="ib" data-a="wzBack" aria-label="뒤로">${ic('back',26)}</button><div class="wzp" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><button class="lnk" data-a="wzClose">${w.step==='done'?'닫기':'그만하기'}</button></header>`;
  return hd+`<div class="wz">${w.kind==='b'?wzB(w):wzT(w)}</div>`;
}
function wzB(w){
  const d=w.d,s=d.spec,prev=()=>`<div class="wzprev">${bdraw({...d,id:null},'view',{small:true})}</div>`;
  switch(w.step){
    case'name':return`<form data-f="wz" class="wzf">${Q(w.first?'첫 건물을 등록해 볼까요?<br>건물 이름이 뭐예요?':'건물 이름이 뭐예요?','세입자 앱에도 이 이름으로 보여요')}
      <input class="big" name="v" id="${fid('wbn')}" value="${esc(d.name)}" placeholder="예) 행복빌라" autocomplete="off" maxlength="30">
      ${w.first?`<button type="button" class="lnk" style="align-self:flex-start" data-a="wzClose">나중에 등록할게요</button>`:''}${wzFoot()}</form>`;
    case'addr':return`<div class="wzf">${Q(`${esc(jo(d.name,'은','는'))} 어디에 있나요?`,'시·구·동 순서로 골라주세요')}${regionPick(d)}
      ${d.rg?.gu?'':`<button type="button" class="lnk" style="align-self:center;margin-top:16px" data-a="wzSkip" data-k="addr" data-v="">나중에 적을게요</button>`}</div>`;
    case'floors':return`<div class="wzf">${Q('몇 층 건물인가요?','지하와 옥탑은 빼고 세어 주세요')}${stp('floors',s.floors,'층')}${prev()}${wzFoot('다음','wzNext')}</div>`;
    case'first':return`<div class="wzf">${Q('1층은 어떻게 쓰고 있나요?')}
      ${opt('first','home','집이 있어요','1층에도 세입자가 살아요',s.first==='home','home')}
      ${opt('first','shop','상가가 있어요','가게나 사무실로 임대해요',s.first==='shop','shop')}
      ${s.floors>1?opt('first','park','주차장이에요','필로티라서 1층에는 집이 없어요',s.first==='park','car'):''}${prev()}</div>`;
    case'per':{
      const fl=[];for(let f=s.floors;f>=1;f--)if(!(f===1&&s.first==='park'))fl.push(f);
      return`<div class="wzf">${Q(s.same?'한 층에 몇 호까지 있나요?':'층마다 몇 호까지 있나요?',s.same?'층마다 다르면 아래 버튼을 눌러주세요':'층별로 맞춰 주세요')}
      ${s.same?stp('n',s.n,'호'):`<div class="card" style="padding:4px 16px">${fl.map(f=>`<div class="fr"><span>${f}층${f===1&&s.first==='shop'?' 상가':''}</span>${stp('per',s.per[f-1]??s.n,'호',true,f-1)}</div>`).join('')}</div>`}
      <button type="button" class="lnk" data-a="wzSame">${s.same?'층마다 달라요':'모든 층이 같아요'}</button>${prev()}${wzFoot('다음','wzNext')}</div>`}
    case'extra':return`<div class="wzf">${Q('지하나 옥탑에도<br>집이 있나요?','없으면 그대로 다음을 눌러주세요')}
      <div class="card" style="padding:4px 16px"><div class="fr"><span>지하·반지하<small class="mute" style="display:block;font-weight:500">호실 수</small></span>${stp('base',s.base,'호',true)}</div><div class="fr"><span>옥탑방<small class="mute" style="display:block;font-weight:500">호실 수</small></span>${stp('roof',s.roof,'호',true)}</div></div>${prev()}${wzFoot('다음','wzNext')}</div>`;
    case'names':return`<div class="wzf">${Q('호수를 확인해 주세요','다르게 부르는 호실은 눌러서 바꿀 수 있어요')}
      <p class="lab" style="justify-content:center;margin:0">모두 ${allRooms(d).length}호실</p>${bdraw({...d,id:null},'name')}${wzFoot(w.edit?'저장하기':'맞아요','wzNext')}</div>`;
    case'acct':return`<form data-f="wz" class="wzf">${Q('월세 받을 계좌를 알려주세요','세입자 앱에 보여드려요. 나중에 적어도 돼요')}
      <input class="big" name="v" id="${fid('wbc')}" value="${esc(d.acct)}" placeholder="예) 국민 123456-78-901234" autocomplete="off" maxlength="40">
      <button type="button" class="lnk" style="align-self:flex-start" data-a="wzSkipAcct">나중에 적을게요</button>${wzFoot('등록 마치기')}</form>`;
    case'done':{const b=bOf(w.bid)||{...d};return`<div class="wzf" style="text-align:center"><span class="ci" style="width:64px;height:64px;margin:18px auto 0">${ic('check',32,2.6)}</span>
      ${Q(`${esc(jo(b.name,'을','를'))} 등록했어요`,`모두 ${allRooms(b).length}호실이에요.<br>이제 방마다 누가 사는지 채워볼까요?`)}${bdraw({...b,id:null},'view',{small:true})}
      <div class="foot"><button class="btn pri" data-a="wzToT">방 채우기 시작</button>${autoBtn(w.bid,'평균적인 세입자로 자동 채우기')}<button class="btn gr" style="margin-top:8px" data-a="wzClose">나중에 할게요</button></div></div>`}
  }
  return'';
}
function wzT(w){
  const d=w.d,b=bOf(d.b),who=d.name?esc(d.name)+'님':'세입자';
  switch(w.step){
    case'room':{
      const bs=S.buildings;
      return`<div class="wzf">${w.ocr?`<div class="note" style="margin-top:0">${ic('check',20,2.6)}<span>계약서를 읽었어요. 몇 호 계약인지 골라주세요.<br><small style="font-weight:500">시연판이라 예시 내용으로 채웠어요</small></span></div>`:''}
      ${Q('몇 호에 사는 분인가요?','비어 있는 호실을 눌러주세요')}
      ${bs.length>1?`<div class="chips">${bs.map(x=>`<button type="button" class="chip${x.id===d.b?' on':''}" data-a="wzPickB" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>`:''}
      ${b?bdraw(b,'pick',{sel:d.key,self:w.edit}):''}</div>`}
    case'name':return`<form data-f="wz" class="wzf">${Q(`${esc(b?.name||'')} ${esc(d.room)}호<br>세입자 이름을 알려주세요`)}<input class="big" name="v" id="${fid('wtn')}" value="${esc(d.name||'')}" placeholder="예) 김민지" autocomplete="off" maxlength="20">${wzFoot()}</form>`;
    case'phone':return`<form data-f="wz" class="wzf">${Q(`${who} 연락처를 알려주세요`,'눌러서 바로 전화하고 문자할 수 있어요')}<input class="big" name="v" id="${fid('wtp')}" type="tel" inputmode="numeric" value="${esc(d.phone||'')}" placeholder="010-0000-0000" autocomplete="off">
      <button type="button" class="lnk" style="align-self:flex-start" data-a="wzSkip" data-k="phone" data-v="">나중에 적을게요</button>${wzFoot()}</form>`;
    case'type':{const src=!w.edit&&S.units.filter(u=>u.b===d.b).slice(-1)[0];return`<div class="wzf">${Q('어떤 계약인가요?')}${src?`<button type="button" class="opt copy" data-a="wzCopy" data-id="${src.id}"><span class="sq c-t">${ic('copy',22)}</span><span class="rt"><b>${esc(src.room)}호와 같은 조건이에요</b><small>${esc(condText(src))}</small></span>${ic('chev',20)}</button><p class="lab" style="margin:20px 0 0">아니면 직접 골라주세요</p>`:''}${opt('type','월세','월세','보증금 + 매달 월세',d.type==='월세')}${opt('type','반전세','반전세','보증금이 크고 월세가 적어요',d.type==='반전세')}${opt('type','전세','전세','매달 내는 월세가 없어요',d.type==='전세')}</div>`}
    case'deposit':return`<form data-f="wz" class="wzf">${Q(d.type==='전세'?'전세금은 얼마인가요?':'보증금은 얼마인가요?')}${amt(d.deposit,d.type==='월세'?[100,500,1000]:[1000,5000,1e4],d.type==='전세'?'':'보증금 없어요')}${wzFoot()}</form>`;
    case'rent':return`<form data-f="wz" class="wzf">${Q('월세는 얼마인가요?','관리비는 다음에 따로 여쭤볼게요')}${amt(d.rent,[5,10,50])}${wzFoot()}</form>`;
    case'fee':return`<form data-f="wz" class="wzf">${Q('관리비는 얼마인가요?','수익에서 월세와 따로 정리해 드려요')}${amt(d.fee,[1,5,10],'관리비 없어요')}${wzFoot()}</form>`;
    case'payDay':{let g='';for(let i=1;i<=31;i++)g+=`<button type="button" class="${d.payDay===i?'on':''}${i===D?' td':''}" data-a="wzPick" data-k="payDay" data-v="${i}">${i}</button>`;
      return`<div class="wzf">${Q(d.type==='전세'?'관리비는 매달 며칠에 받으세요?':'월세는 매달 며칠에 받으세요?','그날 저녁에 받으셨는지 먼저 물어봐 드려요')}<div class="days">${g}</div></div>`}
    case'period':{const yr=d.yrs||(d.end?'x':'2');return`<form data-f="wz" class="wzf" data-k="period">${Q('계약 기간을 알려주세요')}
      <label class="fld"><span>계약 시작일</span><input class="in" type="date" name="start" id="${fid('wts')}" value="${esc(d.start||TODAY)}" required></label>
      <div class="fld"><span>계약 기간</span><div class="chips">${[['1','1년'],['2','2년'],['x','직접 입력']].map(([v,t])=>`<label class="chip"><input type="radio" name="yrs" value="${v}" ${yr===v?'checked':''}><span>${t}</span></label>`).join('')}</div></div>
      <label class="fld endf"><span>계약 끝나는 날</span><input class="in" type="date" name="end" id="${fid('wte')}" value="${esc(d.end||'')}"></label>${wzFoot()}</form>`}
    case'paidNow':return`<div class="wzf">${Q(`이번 달 ${M+1}월 ${d.type==='전세'?'관리비':'월세'}는<br>받으셨나요?`,`납부일 ${d.payDay}일이 이미 지났어요`)}${opt('paidNow','1','받았어요','',d.paidNow===true)}${opt('paidNow','0','아직 못 받았어요','미납으로 표시해 둘게요',d.paidNow===false)}</div>`;
    case'parking':return`<div class="wzf">${Q(`${who}도 주차를 하시나요?`)}${opt('parking','1','네, 주차해요','',d.parking===true,'car')}${opt('parking','0','아니요','',d.parking===false)}</div>`;
    case'note':return`<form data-f="wz" class="wzf">${Q('기억해 둘 내용이 있나요?','특약, 옵션, 반려동물 같은 것들이요')}<textarea class="in" name="v" id="${fid('wtx')}" placeholder="예) 반려묘 1마리 (동의함)" maxlength="300">${esc(d.note||'')}</textarea>
      <div class="chips" style="margin-top:10px">${['반려동물 있음','에어컨·세탁기 옵션','특약 있음','재계약 예정'].map(t=>`<button type="button" class="chip" data-a="wzAppend" data-v="${t}">${t}</button>`).join('')}</div>
      <button type="button" class="lnk" style="align-self:flex-start" data-a="wzSkip" data-k="note" data-v="">없어요</button>${wzFoot()}</form>`;
    case'confirm':{
      const tr=trackedD(d);
      const R=[['room','호실',`${b?.name||''} ${d.room}호`],['name','이름',d.name],['phone','연락처',d.phone||'없음'],['type','계약',d.type],['deposit',d.type==='전세'?'전세금':'보증금',man(d.deposit)],
        ...(d.type!=='전세'?[['rent','월세',man(d.rent)]]:[]),['fee','관리비',d.fee?man(d.fee):'없음'],...(tr?[['payDay','받는 날',`매월 ${d.payDay}일`]]:[]),
        ['period','계약 기간',`${dot2(d.start)} ~ ${dot2(d.end)}`],...(needPaid(d)?[['paidNow',`${M+1}월분`,d.paidNow?'받았어요':'아직이요']]:[]),['parking','주차',d.parking?'해요':'안 해요'],['note','특이사항',d.note||'없음']];
      return`<div class="wzf">${w.ocr?`<div class="note" style="margin-top:0">${ic('check',20,2.6)}<span>계약서에서 읽은 내용이에요. 틀린 곳은 눌러서 고쳐주세요.</span></div>`:''}
      ${Q(w.edit?'계약 내용을 확인해 주세요':'이대로 등록할까요?','고칠 곳이 있으면 눌러주세요')}
      <section class="card" style="padding:4px 18px;margin-top:0"><div class="list">${R.map(([k,l,v])=>`<button class="row cf" data-a="wzEdit" data-s="${k}"><span class="rt"><small>${l}</small><b>${esc(v)}</b></span>${ic('pen',18)}</button>`).join('')}</div></section>
      <div class="foot"><button class="btn pri" data-a="wzSaveT">${w.edit?'저장하기':'등록하기'}</button></div></div>`}
    case'done':{const u=unit(w.uid);return`<div class="wzf" style="text-align:center"><span class="ci" style="width:64px;height:64px;margin:18px auto 0">${ic('check',32,2.6)}</span>
      ${Q(`${esc(d.room)}호 ${esc(d.name)}님을<br>등록했어요`,'앱으로 초대하면 월세 알림과 공지를<br>세입자도 함께 받아요')}
      <div class="foot"><button class="btn pri" data-a="wzInvite">${ic('inv',20)}앱으로 초대하기</button>${pendRooms(bOf(d.b)).length?`<button class="btn sec" style="margin-top:8px" data-a="wzMore">남은 빈 방 채우기 (${pendRooms(bOf(d.b)).length}개)</button>`:''}<button class="btn gr" style="margin-top:8px" data-a="wzClose">장부로 가기</button></div></div>`}
  }
  return'';
}
function wzSaveT(){
  const w=P.wz,d=w.d,tr=trackedD(d);
  const o={b:d.b,key:d.key,room:d.room,name:cut(d.name,20),phone:cut(d.phone||'',20),birth:d.birth||'',type:d.type,deposit:d.deposit||0,rent:d.type==='전세'?0:(d.rent||0),fee:d.fee||0,jeonse:d.type==='전세'?(d.deposit||0):0,payDay:tr?d.payDay:0,start:d.start,end:d.end,parking:!!d.parking,note:cut(d.note||'',300)};
  if(w.edit){send({t:'unitEdit',id:w.edit,o});P.wz=null;P.nav.pop();rP();toast('수정했어요');return}
  const id='u'+uid(),paid={};if(needPaid(d)&&d.paidNow)paid[MK]='paid';
  send({t:'unit',u:{id,paid,joined:false,...o}});
  if(w.fill){P.wz=null;P.nav.pop();rP();toast(`${o.room}호 ${o.name}님을 등록했어요`);return}
  w.uid=id;w.hist=[];w.step='done';rP();
}
function wzSaveB(){
  const w=P.wz,d=w.d,s=d.spec;
  s.per=Array.from({length:s.floors},(_,i)=>s.per[i]??s.n);
  if(w.edit){
    const b=bOf(w.edit),keys=new Set(allRooms(d).map(r=>r.key)),nm=Object.fromEntries(allRooms(d).map(r=>[r.key,r.name]));
    const lost=S.units.filter(u=>u.b===b.id&&!keys.has(u.key));
    if(lost.length){toast(`${lost.map(u=>u.room+'호').join(', ')}에 세입자가 있어서 줄일 수 없어요`);return}
    for(const u of S.units.filter(u=>u.b===b.id&&nm[u.key]!==u.room))send({t:'unitEdit',id:u.id,o:{room:nm[u.key]}});
    send({t:'bldgEdit',id:b.id,v:{spec:s,names:d.names}});P.wz=null;P.nav.pop();rP();toast('호실 구성을 바꿨어요');return;
  }
  const b={id:'b'+uid(),name:cut(d.name,30)||'우리 건물',addr:cut(d.addr,60),acct:cut(d.acct,40),holder:DV.name,spec:s,names:d.names};
  send({t:'bldg',b});DV.b=b.id;saveD();
  w.bid=b.id;w.hist=[];w.step='done';rP();
}

/* ---------- 임대인 ---------- */
const topL=title=>{const un=S.alerts.some(a=>!a.read),many=S.buildings.length>1;return `<header class="top">${title?`<h1>${title}</h1>`:many?`<button class="bpick" data-a="pickB">${esc(bName())}${ic('down',22)}</button>`:`<button class="bpick" data-a="pickB">${esc(bName())}${S.buildings.length?ic('down',22):''}</button>`}<span class="topr">${title&&S.buildings.length?`<button class="bchip" data-a="pickB">${esc(bName())}${ic('down',18)}</button>`:''}<button class="ib" data-a="go" data-v="alerts" aria-label="알림">${ic('bell',24)}${un?'<i class="dt"></i>':''}</button></span></header>`};
function lHome(){
  const us=UB(),m=us.filter(u=>tracked(u)&&started(u));
  const asks=askList().filter(u=>inB(u.b));
  const sent=m.filter(u=>u.paid[MK]==='sent');
  const over=m.filter(u=>!u.paid[MK]&&!asks.includes(u)&&(u.payDay<D||(u.payDay===D&&S.snooze[u.id]===TODAY)));
  const pr=m.filter(u=>u.paid[MK]==='paid'),gotR=pr.reduce((a,u)=>a+u.rent,0),gotF=pr.reduce((a,u)=>a+u.fee,0),all=m.reduce((a,u)=>a+dueAmt(u),0);
  const reqs=S.reqs.filter(r=>r.status!=='완료'&&us.some(u=>u.id===r.u));
  const at=Number(DV.nt.askTime||20);
  let h=`<div class="scr">`+topL()+fbCard();
  if(!S.buildings.length)return h+`<section class="card" style="text-align:center"><div style="max-width:220px;margin:0 auto">${bdraw({name:'우리 건물',spec:{floors:3,first:'home',same:true,n:2,per:[2,2,2],base:0,roof:0}},'view',{small:true})}</div>
    <h2 class="h1" style="margin-top:14px">건물을 먼저 등록해 볼까요?</h2><p class="mute" style="margin:6px 0 0">몇 층인지, 한 층에 몇 호인지만<br>알려주시면 돼요</p><button class="btn pri" style="margin-top:18px" data-a="addB">${ic('plus',20,2.4)}건물 등록하기</button>${autoBtn('','예시 건물로 바로 써보기',1)}</section></div>`;
  if(!S.units.length&&!DV.fillLater)h+=`<section class="card"><p class="lab">${ic('user',18)}다음 할 일</p><h2 class="h1">방마다 누가 사는지<br>채워볼까요?</h2><p class="mute" style="margin:6px 0 0">한 방씩 물어볼게요. 세입자를 등록하면<br>납부일 저녁에 "월세 받으셨나요?" 물어봐 드려요</p>
    <div class="btns"><button class="btn gr" data-a="fillLater">나중에</button><button class="btn pri" data-a="fill" data-b="${S.buildings[0].id}">방 채우기</button></div>${autoBtn(S.buildings[0].id,'평균적인 세입자로 자동 채우기')}</section>`;
  if(asks.length&&DV.nt.ask){const u=asks[0];
    h+=`<section class="card"><p class="lab" style="color:var(--ai)">${ic('bell',18)}${u.payDay===D?`오늘 저녁 ${at-12}시 알림`:`${u.payDay}일이 납부일이었어요`}${asks.length>1?` · ${asks.length}곳 남음`:''}</p>
    <h2 class="h1">${esc(u.room)}호 ${esc(u.name)}님<br>${kindOf(u)} 받으셨나요?</h2><p class="amt">${man(dueAmt(u))}</p>${u.rent&&u.fee?`<p class="mute" style="margin:2px 0 0;font-size:.88em">월세 ${man(u.rent)} + 관리비 ${man(u.fee)}</p>`:''}
    <div class="btns"><button class="btn gr" data-a="snooze" data-id="${u.id}">아직이요</button><button class="btn pri" data-a="paid" data-id="${u.id}">받았어요</button></div></section>`;
  }else if(S.units.length&&!sent.length){
    h+=`<section class="card ok"><span class="ci">${ic('check',26,2.6)}</span><div><b style="font-size:1.08em">오늘 확인할 월세가 없어요</b><div class="mute" style="font-size:.9em">납부일 저녁에 먼저 물어볼게요</div></div></section>`;
  }
  if(sent.length)h+=`<section class="card"><p class="lab">${ic('send',18)}세입자가 납부 완료를 보냈어요</p><div class="list">${sent.map(u=>`<div class="row"><span class="av">${esc(u.room)}</span><span class="rt"><b>${esc(u.name)}님</b><small>${man(dueAmt(u))}${S.sentAt[u.id]?' · '+esc(S.sentAt[u.id]):''}</small></span><button class="btn pri sm" data-a="paid" data-id="${u.id}">확인</button></div>`).join('')}</div></section>`;
  if(m.length){const pct=all?Math.round((gotR+gotF)/all*100):0;
  h+=`<button class="card sum" data-a="tab" data-t="rev"><p class="lab">${M+1}월 받은 돈</p><p class="amt" style="margin:0">${man(gotR+gotF)}</p><div class="prog"><i style="width:${pct}%"></i></div>
    <div class="kv" style="padding:6px 0"><span>월세</span><span>${man(gotR)}</span></div><div class="kv" style="padding:6px 0"><span>관리비</span><span>${man(gotF)}</span></div><div class="mute" style="font-size:.88em;text-align:right">받을 돈 ${man(all)} 중 ${pct}%</div></button>`}
  if(over.length)h+=`<section class="card"><h3>아직 안 들어온 돈 <span class="badge b-red">${over.length}곳</span></h3><div class="list">${over.map(u=>`<div class="row"><span class="av">${esc(u.room)}</span><span class="rt"><b>${esc(u.name)}님</b><small>${man(dueAmt(u))} · ${u.payDay}일</small></span>${u.phone?`<a class="rb" href="${smsHref(u.phone,`안녕하세요, ${bOf(u.b)?.name||''} 집주인입니다. ${M+1}월 ${kindOf(u)} 확인 부탁드려요. 이미 보내셨다면 앱에서 '납부 완료'를 눌러주세요.`)}" aria-label="${esc(u.name)}님께 안내 문자">${ic('msg',20)}</a>`:''}<button class="btn sec sm" data-a="paid" data-id="${u.id}">받음</button></div>`).join('')}</div></section>`;
  h+=`<div class="tiles">
    <button class="tile" data-a="tab" data-t="book"><span class="sq c-b">${ic('bldg')}</span>건물 장부</button>
    <button class="tile" data-a="go" data-v="compose"><span class="sq c-o">${ic('mega')}</span>공지 보내기</button>
    <button class="tile" data-a="addExp"><span class="sq c-t">${ic('receipt')}</span>지출 적기</button>
    <button class="tile" data-a="go" data-v="reqs"><span class="sq c-r">${ic('inbox')}</span>세입자 요청${reqs.length?`<span class="badge b-red cnt">${reqs.length}</span>`:''}</button></div>`;
  const up=[];
  for(const u of us){const n=dday(u.end);if(n>=0&&n<=120)up.push({n,t:`${u.room}호 ${u.name}님 계약 만료`,k:'end'})}
  for(const x of S.notices)if(x.sched&&(x.b==='all'||inB(x.b))){const n=dday(x.sched);if(n>=0&&n<=60)up.push({n,t:x.title,k:'note'})}
  up.sort((a,b)=>a.n-b.n);
  if(up.length)h+=`<section class="card"><h3>다가오는 일정 <button class="ib" data-a="tab" data-t="cal" aria-label="달력 보기">${ic('chev',22)}</button></h3>${up.slice(0,4).map(e=>`<div class="ev"><span class="bar k-${e.k}"></span><span class="rt"><b>${esc(e.t)}</b></span><span class="badge ${e.n<=45?'b-red':'b-gray'}">${ddt(e.n)}</span></div>`).join('')}</section>`;
  return h+'</div>';
}
function lBook(){
  use('ledger');
  const bs=S.buildings.filter(b=>inB(b.id)),k=mkey(Y,M+P.bk);
  let h=`<div class="scr">${topL('장부')}`;
  if(!S.buildings.length)return h+`<section class="card" style="text-align:center"><h2 class="h1">등록된 건물이 없어요</h2><p class="mute">건물을 등록하면 여기에 그림으로 보여드려요</p><button class="btn pri" data-a="addB">${ic('plus',20,2.4)}건물 등록하기</button></section></div>`;
  const acts=`<div class="acts"><label class="act" for="${fid('ocr')}" data-a="ocrPre"><span class="sq c-b">${ic('cam')}</span>계약서 찍기</label>
   <button class="act" data-a="addT"><span class="sq c-g">${ic('pen')}</span>직접 입력</button>
   <button class="act" data-a="go" data-v="invite"><span class="sq c-r">${ic('inv')}</span>세입자 초대</button></div>
  <input type="file" id="${fid('ocr')}" class="vh" data-ch="ocr" accept="image/*" capture="environment">`;
  h+=`<div class="seg" role="group" style="margin-top:4px"><button class="${P.bmode==='draw'?'on':''}" data-a="bmode" data-v="draw">${ic('bldg',18)}건물로 보기</button><button class="${P.bmode==='list'?'on':''}" data-a="bmode" data-v="list">${ic('list',18)}목록으로 보기</button></div>`;
  if(P.bmode==='draw'){
    for(const b of bs){
      const rs=allRooms(b),us=S.units.filter(u=>u.b===b.id),tr=us.filter(u=>tracked(u)&&(!u.start||u.start.slice(0,7)<=k));
      const cnt=c=>us.filter(u=>stK(u,k)[1]===c).length,got=tr.filter(u=>u.paid[k]==='paid');
      const vac=(b.vacant||[]).length,todo=pendRooms(b).length;
      const amt=got.reduce((a,u)=>a+dueAmt(u),0),all=tr.reduce((a,u)=>a+dueAmt(u),0);
      h+=`<section class="card bdc">
       <div class="bdh"><div class="rt"><b class="bn">${esc(b.name)}</b><small>${rs.length}호실 · 입주 ${us.length}${vac?` · 공실 ${vac}`:''}</small></div>
        <div class="mnav"><button class="ib" data-a="bm" data-d="-1" aria-label="이전 달">${ic('left',20)}</button><b>${k===MK?'이번 달':(k.slice(0,4)!==String(Y)?k.slice(2,4)+'년 ':'')+mlab(k)}</b><button class="ib" data-a="bm" data-d="1" ${P.bk>=0?'disabled':''} aria-label="다음 달">${ic('chev',20)}</button></div></div>
       ${tr.length?`<p class="bds"><em><b>${tr.length}세대 중 ${got.length}세대</b> 받았어요</em><span>${man(amt)}${all>amt?` / ${man(all)}`:''}</span></p><div class="prog" style="margin:8px 0 2px"><i style="width:${all?amt/all*100:0}%"></i></div>`:''}
       <div class="chips fch">${[['all','전체',''],['due','미납',cnt('red')],['sent','확인 필요',cnt('org')],['empty','빈 방',rs.length-us.length]].filter(x=>x[0]==='all'||x[2]).map(([v,t,n])=>`<button class="chip${P.bf===v?' on':''}" data-a="bf" data-v="${v}">${t}${n!==''?` <b>${n}</b>`:''}</button>`).join('')}</div>
       ${bdraw(b,'ledger',{k,f:P.bf})}
       <p class="nb" style="text-align:center;margin-top:6px">${bmax(b)>=7?'옆으로 밀면 나머지 호실도 보여요 · ':''}호실을 누르면 바로 확인하고 기록할 수 있어요</p>
       ${todo?autoBtn(b.id,`남은 방 ${todo}개 자동으로 채우기`):''}${todo?`<button class="fillb" data-a="fill" data-b="${b.id}"><span class="sq c-b">${ic('user',22)}</span><span class="rt"><b>아직 정리 안 된 방 ${todo}개</b><small>한 방씩 물어볼게요 · 세입자 또는 공실</small></span>${ic('chev',20)}</button>`:''}
      </section>`;
    }
    return h+acts+'</div>';
  }
  const all=sortU(UB());
  const fl={all:()=>true,due:u=>['미납','확인 필요'].includes(st(u)[0]),end:u=>dday(u.end)<=90,app:u=>!u.joined};
  const us=all.filter(fl[P.lf]||fl.all);
  return h+`<div class="chips" style="margin-top:14px">${[['all','전체'],['due','미납·확인'],['end','만료 임박'],['app','앱 초대 전']].map(([k,t])=>`<button class="chip${P.lf===k?' on':''}" data-a="lf" data-v="${k}">${t} ${all.filter(fl[k]).length}</button>`).join('')}</div>
  <section class="card" style="padding-block:8px"><div class="list">${us.map(u=>`<button class="row" data-a="go" data-v="unit" data-id="${u.id}"><span class="av">${esc(u.room)}</span><span class="rt"><b>${esc(u.name)}</b><small>${curB()==='all'?esc(bOf(u.b)?.name||'')+' · ':''}${tracked(u)?`${kindOf(u)} ${man(dueAmt(u))} · ${u.payDay}일`:`전세 ${man(u.jeonse)}`}${u.joined?'':' · 앱 초대 전'}</small></span>${badge(st(u))}</button>`).join('')||'<p class="mute">해당하는 계약이 없어요</p>'}</div></section>${acts}</div>`;
}
function roomSheet(bid,key){
  const b=bOf(bid),r=allRooms(b).find(x=>x.key===key),u=unitAt(bid,key),k=mkey(Y,M+P.bk);
  if(!r)return;
  if(u){const s=stK(u,k),p=u.paid[k],pre=u.start&&u.start.slice(0,7)>k;
    sheet(`<div class="rsh-h"><span class="av">${esc(u.room)}</span><span class="rt"><b>${esc(u.name)}님</b><small>${esc(b.name)} · ${esc(u.type)}${u.joined?' · 앱 사용 중':' · 앱 초대 전'}</small></span>${badge(s)}</div>
    ${tracked(u)?`<div class="rsh-m"><span>${k===MK?'이번 달':mlab(k)} ${kindOf(u)}</span><b>${won(dueAmt(u))}</b></div><p class="mute" style="margin:2px 0 0;font-size:.86em">${[u.rent?'월세 '+man(u.rent):'',u.fee?'관리비 '+man(u.fee):''].filter(Boolean).join(' + ')} · 매월 ${u.payDay}일</p>
     ${pre?'':p==='paid'?`<button class="btn gr" style="margin-top:14px" data-a="rsUnpaid" data-id="${u.id}" data-m="${k}">받음 취소</button>`:`<button class="btn pri" style="margin-top:14px" data-a="rsPaid" data-id="${u.id}" data-m="${k}">${ic('check',20,2.6)}${p==='sent'?'입금 확인했어요':`${k===MK?'':mlab(k)+' '}${kindOf(u)} 받았어요`}</button>`}`
     :`<div class="rsh-m"><span>전세금</span><b>${man(u.jeonse)}</b></div><p class="mute" style="margin:2px 0 0;font-size:.86em">${dot2(u.end)} 만료</p>`}
    <div class="btns" style="margin-top:10px">${u.phone?`<a class="btn sec" href="${telHref(u.phone)}">${ic('phone',20)}전화</a><a class="btn sec" href="${smsHref(u.phone)}">${ic('msg',20)}문자</a>`:''}<button class="btn sec" data-a="go" data-v="unit" data-id="${u.id}">${ic('book',20)}장부</button></div>
    ${u.joined?'':`<button class="lnk" style="display:block;margin:6px auto 0" data-a="inviteU" data-id="${u.id}">앱으로 초대하기</button>`}`);return}
  const vac=isVac(b,key);
  sheet(`<h2>${esc(r.name)}호 · ${vac?'공실':'빈 방'}</h2><p class="mute" style="margin:0">${vac?'지금 비어 있는 방이에요':'아직 누가 사는지 적지 않은 방이에요'}</p>
   <button class="btn pri" style="margin-top:16px" data-a="emptyRoom" data-b="${bid}" data-k="${key}">${ic('user',20)}세입자 등록하기</button>
   <label class="btn sec" style="margin-top:8px" for="${fid('ocr')}" data-a="ocrPre" data-b="${bid}" data-k="${key}">${ic('cam',20)}계약서 찍어서 등록</label>
   <button class="btn gr" style="margin-top:8px" data-a="setVac" data-b="${bid}" data-k="${key}" data-on="${vac?'':'1'}">${vac?'공실 표시 지우기':'비어 있는 방이에요 (공실)'}</button>`);
}
function fillStart(bid,replace){use('twz');P.fill={b:bid,skip:[]};const e={v:'fill'};if(replace)P.nav[P.nav.length-1]=e;else P.nav.push(e);rP()}
function vFill(){
  const f=P.fill,b=f&&bOf(f.b);if(!b){P.nav.pop();return main()}
  const all=allRooms(b),left=pendRooms(b),pend=pendRooms(b,f.skip),done=all.length-left.length,pct=Math.round(done/all.length*100);
  const hd=`<header class="wzh"><button class="ib" data-a="back" aria-label="뒤로">${ic('back',26)}</button><div class="wzp" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(4,pct)}%"></i></div><button class="lnk" data-a="fillQuit">그만하기</button></header>`;
  if(!pend.length){const us=S.units.filter(u=>u.b===b.id).length,vac=(b.vacant||[]).length;
    return hd+`<div class="wz"><div class="wzf" style="text-align:center"><span class="ci" style="width:64px;height:64px;margin:14px auto 0">${ic('check',32,2.6)}</span>
    ${Q(left.length?'여기까지 정리했어요':'모든 방을 정리했어요',`세입자 ${us}명 · 공실 ${vac}개${left.length?` · 나중에 할 방 ${left.length}개`:''}`)}
    <div class="wzprev" style="margin-top:0">${bdraw(b,'fill',{small:true})}</div>
    <div class="foot"><button class="btn pri" data-a="fillEnd">장부 보러 가기</button>${left.length?`<button class="btn gr" style="margin-top:8px" data-a="fillRetry">건너뛴 방 다시 보기</button>`:''}</div></div></div>`}
  const cur=pend[0],a=`data-b="${b.id}" data-k="${cur.key}"`;
  return hd+`<div class="wz"><div class="wzf">${Q(`${esc(cur.name)}호에는<br>세입자가 있나요?`,`${esc(b.name)} · ${done}/${all.length} 정리 · 남은 방 ${pend.length}개`)}
    <button class="opt" data-a="fillT" ${a}><span class="sq c-b">${ic('user',22)}</span><span class="rt"><b>네, 살고 있어요</b><small>이름과 계약 내용을 여쭤볼게요</small></span>${ic('chev',20)}</button>
    <label class="opt" for="${fid('ocr')}" data-a="ocrPre" ${a} data-fill="1"><span class="sq c-t">${ic('cam',22)}</span><span class="rt"><b>계약서 찍어서 등록</b><small>사진으로 빠르게 채워요</small></span>${ic('chev',20)}</label>
    <input type="file" id="${fid('ocr')}" class="vh" data-ch="ocr" accept="image/*" capture="environment">
    <button class="opt" data-a="fillVac" ${a}><span class="sq c-g">${ic('home',22)}</span><span class="rt"><b>비어 있어요</b><small>공실로 표시해 둘게요</small></span></button>
    <button class="lnk" style="align-self:center" data-a="fillSkip" ${a}>잘 모르겠어요 · 이 방은 나중에</button>
    ${autoBtn(b.id,'나머지 방 자동으로 채우기')}
    <div class="wzprev">${bdraw(b,'fill',{cur:cur.key,small:true})}</div></div></div>`;
}
function vUnit(id){
  const u=unit(id);if(!u){P.nav.pop();return main()}
  const b=bOf(u.b),n=dday(u.end),ks=[5,4,3,2,1,0].map(i=>mkey(Y,M-i)),sm=String(u.start||'').slice(0,7);
  return subT(`${esc(u.room)}호`,`<button class="ib" data-a="edit" data-id="${u.id}" aria-label="수정">${ic('pen',22)}</button>`)+`<div class="scr">
  <section class="card"><p class="lab">${esc(b?.name||'')} ${esc(u.room)}호 · ${u.joined?'앱 사용 중':'앱 초대 전'}</p><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 class="h1">${esc(u.name)}님</h2>${badge(st(u))}</div>
  <p class="subc" style="margin:4px 0 0">${esc(u.phone||'연락처 없음')}</p>
  <div class="btns">${u.phone?`<a class="btn sec" href="${telHref(u.phone)}">${ic('phone',20)}전화</a><a class="btn sec" href="${smsHref(u.phone)}">${ic('msg',20)}문자</a>`:''}${u.joined?'':`<button class="btn sec" data-a="inviteU" data-id="${u.id}">${ic('inv',20)}초대</button>`}</div></section>
  ${tracked(u)?`<section class="card"><h3>최근 6개월 납부</h3><p class="mute" style="margin:0;font-size:.86em">달을 누르면 받음·안 받음을 바꿀 수 있어요</p><div class="bars" style="height:auto;margin-top:12px">${ks.map(k=>{const p=u.paid[k],pre=sm&&k<sm;return`<button class="bc" style="padding:4px 0" ${pre?'disabled':''} data-a="mpaid" data-id="${u.id}" data-m="${k}" aria-label="${mlab(k)} ${p==='paid'?'받음':'안 받음'}"><span class="sq ${p==='paid'?'c-b':p==='sent'?'c-o':'c-g'}" style="width:36px;height:36px;border-radius:50%">${pre?'':p==='paid'?ic('check',18,2.6):p==='sent'?ic('clock',18):'–'}</span>${mlab(k)}</button>`}).join('')}</div></section>`:''}
  <section class="card" style="padding-block:8px">
   <div class="kv"><span>계약</span><span>${esc(u.type)}</span></div>
   <div class="kv"><span>${u.type==='전세'?'전세금':'보증금'}</span><span>${man(u.type==='전세'?u.jeonse:u.deposit)}</span></div>
   ${u.rent?`<div class="kv"><span>월세</span><span>${man(u.rent)}</span></div>`:''}
   <div class="kv"><span>관리비</span><span>${u.fee?man(u.fee):'없음'}</span></div>
   ${tracked(u)?`<div class="kv"><span>받는 날</span><span>매월 ${u.payDay}일</span></div>`:''}
   <div class="kv"><span>계약 기간</span><span>${dot2(u.start)} ~ ${dot2(u.end)}<br><small style="color:${n<=60?'var(--red)':'var(--mute)'}">만료 ${ddt(n)}</small></span></div>
   <div class="kv"><span>주차</span><span>${u.parking?'이용':'안 함'}</span></div>
   ${u.birth?`<div class="kv"><span>생년월일</span><span>${esc(u.birth)}</span></div>`:''}
   <div class="kv"><span>특이사항</span><span>${esc(u.note||'없음')}</span></div></section>
  <button class="btn del" style="margin-top:12px" data-a="del" data-id="${u.id}">이 계약 삭제 (퇴거)</button></div>`;
}
function vScan(o){
  return subT('계약서 읽는 중')+`<div class="scr"><div class="scan"><img src="${o.url}" alt="찍은 계약서 사진"><i></i></div>
  <h2 class="h1" style="margin:20px 4px 4px">계약서를 읽고 있어요</h2><p class="mute" style="margin:0 4px">잠시만 기다려 주세요</p>
  <div class="sk" style="width:80%"></div><div class="sk" style="width:60%"></div></div>`;
}
function evs(y,m){
  const o={},add=(d,e)=>(o[d]=o[d]||[]).push(e),n=dim(y,m),k=mkey(y,m);
  for(const u of UB()){
    const bn=S.buildings.length>1&&curB()==='all'?(bOf(u.b)?.name||'')+' ':'';
    if(tracked(u)){const p=u.paid[k];add(Math.min(u.payDay,n),{k:'pay',id:u.id,t:`${bn}${u.room}호 ${kindOf(u)} ${man(dueAmt(u))}`,s:p==='paid'?['받음','blue']:p==='sent'?['확인 필요','org']:null})}
    if(u.end){const e=pd(u.end);if(e.getFullYear()===y&&e.getMonth()===m)add(e.getDate(),{k:'end',id:u.id,t:`${bn}${u.room}호 ${u.name}님 계약 만료`})}
  }
  for(const x of S.notices)if(x.sched&&(x.b==='all'||inB(x.b))){const e=pd(x.sched);if(e.getFullYear()===y&&e.getMonth()===m)add(e.getDate(),{k:'note',t:x.title})}
  return o;
}
function lCal(){
  use('cal');
  const d0=new Date(Y,M+P.calOff,1),y=d0.getFullYear(),m=d0.getMonth(),n=dim(y,m),first=d0.getDay(),E=evs(y,m),isCur=y===Y&&m===M;
  if(!P.calSel||pd(P.calSel).getMonth()!==m||pd(P.calSel).getFullYear()!==y)P.calSel=isCur?TODAY:ymd(y,m,1);
  const sd=pd(P.calSel).getDate();
  let cells='일월화수목금토'.split('').map(w=>`<div class="wd">${w}</div>`).join('')+'<div></div>'.repeat(first);
  for(let i=1;i<=n;i++){const e=E[i]||[],ks=[...new Set(e.map(x=>x.k))];
    cells+=`<button class="d${(first+i-1)%7===0?' su':''}${isCur&&i===D?' td':''}${i===sd?' sel':''}" data-a="day" data-d="${ymd(y,m,i)}" aria-label="${m+1}월 ${i}일 일정 ${e.length}개"><span class="n">${i}</span><span class="dots">${ks.map(k=>`<i class="dot k-${k}"></i>`).join('')}</span></button>`}
  const sel=E[sd]||[];
  return `<div class="scr"><header class="top"><h1>${y!==Y?y+'년 ':''}${m+1}월</h1><span class="topr">${S.buildings.length>1?`<button class="bchip" data-a="pickB">${esc(bName())}${ic('down',18)}</button>`:''}<button class="ib" data-a="calM" data-d="-1" aria-label="이전 달">${ic('left',24)}</button><button class="ib" data-a="calM" data-d="1" aria-label="다음 달">${ic('chev',24)}</button></span></header>
  <section class="card" style="padding:14px 10px"><div class="cal">${cells}</div>
  <div class="lg"><span><i class="dot k-pay"></i>월세 납부일</span><span><i class="dot k-end"></i>계약 만료</span><span><i class="dot k-note"></i>공지 일정</span></div></section>
  <section class="card"><h3>${m+1}월 ${sd}일${isCur&&sd===D?' 오늘':''}</h3>${sel.length?sel.map(e=>e.id?`<button class="ev evb" data-a="go" data-v="unit" data-id="${e.id}"><span class="bar k-${e.k}"></span><span class="rt"><b>${esc(e.t)}</b></span>${e.s?badge(e.s):''}${ic('chev',18)}</button>`:`<div class="ev"><span class="bar k-${e.k}"></span><span class="rt"><b>${esc(e.t)}</b></span>${e.s?badge(e.s):''}</div>`).join(''):'<p class="mute" style="margin:8px 0 0">일정이 없어요</p>'}</section></div>`;
}
const incR=k=>UB().filter(u=>tracked(u)&&u.paid[k]==='paid').reduce((a,u)=>a+u.rent,0);
const incF=k=>UB().filter(u=>tracked(u)&&u.paid[k]==='paid').reduce((a,u)=>a+u.fee,0);
const exsOf=k=>S.exp.filter(e=>e.m===k&&inB(e.b));
const outOf=k=>exsOf(k).reduce((a,e)=>a+e.amt,0);
const roomLab=u=>`${S.buildings.length>1&&curB()==='all'?esc(bOf(u.b)?.name||'')+' ':''}${esc(u.room)}호`;
function revSt(u,k){if(k===MK){const x=st(u);return x[0].endsWith(' 예정')?['예정','gray']:x}const p=u.paid[k];return p==='paid'?['받음','blue']:p==='sent'?['확인 필요','org']:['미납','red']}
function revList(k){
  const l=UB().filter(u=>tracked(u)&&(!u.start||u.start.slice(0,7)<=k)&&(!u.end||u.end.slice(0,7)>=k)).sort((a,b)=>a.payDay-b.payDay||a.room.localeCompare(b.room,'ko',{numeric:true}));
  if(!l.length)return'';
  const got=l.filter(u=>u.paid[k]==='paid').length;
  return`<section class="card"><h3>${mlab(k)} 월세 <span class="badge b-blue">${got}/${l.length}곳 받음</span></h3><div class="list">${l.map(u=>`<button class="row rvr" data-a="go" data-v="unit" data-id="${u.id}"><span class="rt"><b>${roomLab(u)} ${esc(u.name)}</b><small>매월 ${u.payDay}일${u.fee?` · 월세 ${man(u.rent)} + 관리비 ${man(u.fee)}`:''}</small></span><span class="rv2"><b>${man(dueAmt(u))}</b>${badge(revSt(u,k))}</span></button>`).join('')}</div></section>`;
}
function lRev(){
  use('rev');
  const ks=[5,4,3,2,1,0].map(i=>mkey(Y,M-i)),k=ks[P.revSel];
  const r=incR(k),f=incF(k),o=outOf(k),list=exsOf(k);
  const mx=Math.max(1,...ks.map(x=>Math.max(incR(x)+incF(x),outOf(x))));
  const left=f-o,cmx=Math.max(1,f,o);
  const yr=ks.filter(x=>x.startsWith(String(Y)));
  return `<div class="scr">${topL('수익')}
  <section class="card"><p class="lab">${mlab(k)}에 들어온 돈${k===MK?' · 지금까지':''}</p><p class="amt" style="margin:0">${man(r+f)}</p>
  <div class="kv" style="margin-top:10px"><span><i class="dot k-pay" style="margin-right:8px"></i>월세</span><span>${won(r)}</span></div>
  <div class="kv"><span><i class="dot" style="margin-right:8px;background:var(--teal)"></i>관리비</span><span>${won(f)}</span></div>
  <div class="bars" role="group" aria-label="최근 6개월 수입과 지출">${ks.map((x,i)=>{const a=incR(x),b=incF(x),c=outOf(x);return`<button class="bc${i===P.revSel?' on':''}" data-a="rev" data-i="${i}" aria-label="${mlab(x)} 월세 ${man(a)}, 관리비 ${man(b)}, 지출 ${man(c)}"><span class="pair"><span class="stk"><i class="f1" style="height:${b/mx*100}%"></i><i class="i1" style="height:${a/mx*100}%"></i></span><i class="o1" style="height:${c/mx*100}%"></i></span>${mlab(x)}</button>`}).join('')}</div>
  <div class="lg"><span><i class="dot k-pay"></i>월세</span><span><i class="dot" style="background:var(--teal)"></i>관리비</span><span><i class="dot" style="background:light-dark(#c9d0d8,#4a4f58)"></i>지출</span></div></section>
  ${revList(k)}
  <section class="card"><h3>관리비와 지출</h3><p class="mute" style="margin:0;font-size:.88em">걷은 관리비로 건물 비용이 충분한지 봐요</p>
  <div class="cmp"><div><span>관리비</span><span class="tr"><i style="width:${f/cmx*100}%;background:var(--teal)"></i></span><b>${man(f)}</b></div><div><span>지출</span><span class="tr"><i style="width:${o/cmx*100}%;background:light-dark(#9aa4b0,#6a717c)"></i></span><b>${man(o)}</b></div></div>
  <p style="margin:14px 0 0;font-weight:700;color:${left<0?'var(--red)':'var(--ai)'}">${f||o?(left<0?`${man(-left)} 모자라요`:`${man(left)} 남았어요`):'아직 기록이 없어요'}</p></section>
  <section class="card"><h3>${mlab(k)} 지출 <button class="btn sec sm" data-a="addExp">${ic('plus',18,2.4)}추가</button></h3>
  ${list.length?list.map(e=>`<div class="ev"><span class="sq c-g" style="width:40px;height:40px">${ic(e.cat==='수리비'?'tool':e.cat==='세금'?'doc':'wallet',20)}</span><span class="rt"><b>${esc(e.cat)}</b><small>${curB()==='all'?esc(bOf(e.b)?.name||'')+(e.memo?' · ':''):''}${esc(e.memo||'')}</small></span><b>${won(e.amt)}</b></div>`).join(''):'<p class="mute" style="margin:8px 0 0">이 달 지출이 없어요</p>'}</section>
  <section class="card"><h3>${Y}년 정리</h3><div class="kv"><span>월세 수입</span><span>${won(yr.reduce((a,x)=>a+incR(x),0))}</span></div><div class="kv"><span>관리비 수입</span><span>${won(yr.reduce((a,x)=>a+incF(x),0))}</span></div><div class="kv"><span>지출</span><span>${won(yr.reduce((a,x)=>a+outOf(x),0))}</span></div>
  <p class="nb" style="margin-left:0">세금 신고할 때는 월세와 관리비를 나눠서 봐야 해서 따로 정리해 드려요.</p>
  <button class="btn sec" style="margin-top:12px" data-a="exportCsv">${ic('dl',20)}장부 엑셀로 받기</button></section></div>`;
}
const rowsCard=rows=>`<section class="card" style="padding-block:6px"><div class="list">${rows.map(([v,i,c,t,r,a])=>`<button class="row" data-a="${a||'go'}" data-v="${v}"><span class="sq ${c}">${ic(i,22)}</span><span class="rt"><b>${t}</b></span>${r?`<span class="rv">${r}</span>`:''}${ic('chev',20)}</button>`).join('')}</div></section>`;
const dispLabel=()=>`글씨 ${({m:'보통',l:'크게',xl:'아주 크게'})[DV.font]} · ${({sys:'자동',light:'밝게',dark:'어둡게'})[DV.theme]}`;
const profileCard=sub=>`<button class="card sum ok prof" data-a="go" data-v="account"><span class="ci">${ic('user',26)}</span><span class="rt"><b style="font-size:1.15em">${esc(DV.name)}님</b><small>${sub}</small></span>${ic('chev',22)}</button>`;
function lMore(){
  const open=S.reqs.filter(r=>r.status!=='완료').length;
  return `<div class="scr"><header class="top"><h1>더보기</h1></header>
  ${profileCard(`집주인 · 건물 ${S.buildings.length}곳 · 세입자 ${S.units.length}명`)}
  ${rowsCard([['bldg','bldg','c-b','건물 관리',S.buildings.length+'곳'],['notices','mega','c-o','보낸 공지'],['reqs','inbox','c-r','세입자 요청',open?open+'건':''],['contacts','phone','c-t','연락처']])}
  ${rowsCard([['notif','bell','c-g','알림 설정'],['','type','c-g','화면 설정',dispLabel(),'disp']])}
  ${rowsCard([['','chat','c-b','의견 남기기','','feedback'],['','help','c-g','도움말 · 고객센터','','help'],['','out','c-g','시연 초기화','','resetAsk']])}</div>`;
}
function vAlerts(){
  const l=S.alerts;l.forEach(a=>a.read=true);save();
  return subT('알림')+`<div class="scr">${l.length?`<section class="card" style="padding-block:6px"><div class="list">${l.map(a=>`<div class="row"><span class="sq c-b">${ic('bell',20)}</span><span class="rt"><b>${esc(a.t)}</b><small>${esc(a.b)}</small><small>${esc(a.at)}</small></span></div>`).join('')}</div></section>`:'<p class="mute" style="text-align:center;padding:60px 0">새 알림이 없어요</p>'}</div>`;
}
const rqs=s=>s==='접수'?['새 요청','red']:s==='확인중'?['확인 중','org']:['처리 완료','blue'];
const rqsT=s=>s==='접수'?['전달됨','gray']:s==='확인중'?['확인 중','org']:['처리 완료','blue'];
const RTPL=['확인했어요. 내일 중으로 기사님 보내드릴게요','사진 한 장만 더 보내주실 수 있을까요?','이번 주 안에 직접 가서 볼게요','기사님 일정이 잡히면 바로 알려드릴게요'];
const replies=r=>(r.replies||[]).length?`<div class="rps">${r.replies.map(x=>`<div class="rp"><small>집주인 답변${x.at?' · '+esc(x.at):''}</small><p>${esc(x.t)}</p></div>`).join('')}</div>`:'';
function vReqD(id){
  const r=S.reqs.find(x=>x.id===id),u=me();if(!r||!u||r.u!==u.id){P.nav.pop();return main()}
  const lv=r.status==='접수'?0:r.status==='확인중'?1:2;
  return subT('내 요청')+`<div class="scr"><section class="card"><p class="lab">${esc(r.cat)} · ${md(r.date)}</p><h2 class="h1">${esc(r.title)}</h2>${r.body?`<p class="subc" style="margin:8px 0 0">${esc(r.body)}</p>`:''}${r.photo?`<p class="mute" style="margin:8px 0 0;font-size:.88em">${ic('img',16)} 사진 1장 첨부</p>`:''}</section>
  <section class="card"><h3>진행 상황</h3><ol class="rst">${['전달됨','확인 중','처리 완료'].map((t,i)=>`<li class="${i<lv?'done':i===lv?'on':''}"><i>${i<=lv?ic('check',14,3):''}</i><span>${t}</span></li>`).join('')}</ol></section>
  <section class="card"><h3>집주인 답변 ${(r.replies||[]).length?`<span class="badge b-blue">${r.replies.length}</span>`:''}</h3>${(r.replies||[]).length?replies(r):'<p class="mute" style="margin:8px 0 0">아직 답변이 없어요. 답변이 오면 알려드릴게요.</p>'}</section></div>`;
}
function vReqs(){
  use('reqs');
  const us=UB(),l=S.reqs.filter(r=>us.some(u=>u.id===r.u)).sort((a,b)=>(a.status==='완료')-(b.status==='완료')||b.date.localeCompare(a.date));
  return subT('세입자 요청')+`<div class="scr">${l.length?l.map(r=>{const u=unit(r.u);return`<section class="card"><p class="lab">${esc(u?.room||'')}호 ${esc(u?.name||'')} · ${esc(r.cat)} · ${md(r.date)}</p><h3>${esc(r.title)} ${badge(rqs(r.status))}</h3>${r.body?`<p class="subc" style="margin:6px 0 0">${esc(r.body)}</p>`:''}${r.photo?`<p class="mute" style="margin:6px 0 0;font-size:.88em">사진 1장 첨부</p>`:''}${replies(r)}
  ${r.status!=='완료'?`<div class="btns">${u?.phone?`<a class="btn gr${r.status==='접수'?'':' ico'}" href="${telHref(u.phone)}" aria-label="전화">${ic('phone',20)}${r.status==='접수'?'전화':''}</a>`:''}${r.status==='접수'?`<button class="btn sec" data-a="reply" data-id="${r.id}">확인했어요</button>`:`<button class="btn gr" data-a="reply" data-id="${r.id}">답변</button><button class="btn pri" data-a="req" data-id="${r.id}" data-s="완료">처리 완료</button>`}</div>`:''}</section>`}).join(''):'<p class="mute" style="text-align:center;padding:60px 0">아직 요청이 없어요<br>세입자가 앱에서 보내면 여기로 와요</p>'}</div>`;
}
function noticeCards(list){
  return list.length?list.map(x=>{const tgt=x.b==='all'?S.units:S.units.filter(u=>u.b===x.b);return`<section class="card"><p class="lab">${x.b==='all'?'모든 건물':esc(bOf(x.b)?.name||'')} · ${md(x.date)}${DV.role==='L'?` · ${tgt.length}세대`:''}</p><h3>${esc(x.title)}</h3><p class="subc" style="margin:6px 0 0">${esc(x.body)}</p>${x.sched?`<p style="margin:12px 0 0"><span class="badge b-org">${md(x.sched)} 일정</span></p>`:''}</section>`}).join(''):'<p class="mute" style="text-align:center;padding:40px 0">공지가 없어요</p>';
}
function vNotices(){
  const l=S.notices.filter(x=>x.b==='all'||inB(x.b)).sort((a,b)=>b.date.localeCompare(a.date));
  return subT('보낸 공지')+`<div class="scr"><button class="btn pri" style="margin-top:6px" data-a="go" data-v="compose">${ic('pen',20)}공지 쓰기</button>${noticeCards(l)}</div>`;
}
const TPL=[['엘리베이터 공사','엘리베이터 공사 안내','공사 기간 동안 엘리베이터를 쓸 수 없어요. 계단을 이용해 주세요. 불편을 드려 죄송합니다.'],['분리배출','쓰레기 분리배출 안내','재활용은 종류별로 나눠서 정해진 요일 저녁에 내놓아 주세요. 음식물은 전용 수거함에 버려 주세요.'],['단수','단수 안내','배관 공사로 아래 일정에 물이 나오지 않아요. 미리 물을 받아 두세요.'],['건물 소독','건물 소독 안내','공용 공간 소독을 해요. 소독 당일 창문을 잠시 닫아 주세요.'],['관리비','관리비 안내','다음 달부터 관리비가 조정돼요. 자세한 내용은 문의 주세요.']];
function vCompose(){
  if(!S.buildings.length)return subT('공지 쓰기')+`<div class="scr"><p class="mute" style="text-align:center;padding:40px 0">먼저 건물을 등록해 주세요</p></div>`;
  return subT('공지 쓰기')+`<div class="scr"><form data-f="notice">
  <div class="fld"><span>받는 곳</span><div class="chips">${[...(S.buildings.length>1?[['all','모든 건물']]:[]),...S.buildings.map(b=>[b.id,b.name])].map(([v,t],i)=>`<label class="chip"><input type="radio" name="b" value="${v}" ${(curB()===v||(curB()==='all'&&i===0))?'checked':''}><span>${esc(t)}</span></label>`).join('')}</div></div>
  <div class="fld"><span>자주 쓰는 공지</span><div class="chips">${TPL.map((x,i)=>`<button type="button" class="chip" data-a="tpl" data-i="${i}">${x[0]}</button>`).join('')}</div></div>
  <label class="fld"><span>제목</span><input class="in" id="${fid('nt')}" name="title" required placeholder="예) 엘리베이터 공사 안내"></label>
  <label class="fld"><span>내용</span><textarea class="in" id="${fid('nb')}" name="body" required placeholder="세입자에게 전할 내용을 적어주세요"></textarea></label>
  <label class="fld"><span>일정 날짜 (달력에 표시돼요)</span><input class="in" id="${fid('ns')}" name="sched" type="date"></label>
  <div class="foot"><button class="btn pri" type="submit">${ic('send',20)}보내기</button></div></form></div>`;
}
function vContacts(){
  use('contacts');
  const us=sortU(UB());
  const rows=P.ctab==='t'?us.filter(u=>u.phone).map(u=>[`${u.room}호 ${u.name}`,`${curB()==='all'?(bOf(u.b)?.name||'')+' · ':''}${u.phone}`,u.phone,u.room]):S.vendors.map(v=>[v.name,`${v.role} · ${v.phone}`,v.phone,'']);
  return subT('연락처')+`<div class="scr"><div class="seg" role="group" style="margin-top:4px"><button class="${P.ctab==='t'?'on':''}" data-a="ctab" data-v="t">세입자</button><button class="${P.ctab==='v'?'on':''}" data-a="ctab" data-v="v">수리·부동산</button></div>
  ${rows.length?`<section class="card" style="padding-block:6px"><div class="list">${rows.map(([n,s,p,r])=>`<div class="row"><span class="av">${r?esc(r):ic('tool',20)}</span><span class="rt"><b>${esc(n)}</b><small>${esc(s)}</small></span><a class="rb" href="${smsHref(p)}" aria-label="${esc(n)} 문자">${ic('msg',20)}</a><a class="rb" href="${telHref(p)}" aria-label="${esc(n)} 전화">${ic('phone',20)}</a></div>`).join('')}</div></section>`:`<p class="mute" style="text-align:center;padding:40px 0">${P.ctab==='t'?'연락처를 적은 세입자가 없어요':'자주 연락하는 수리 기사나 부동산을 저장해 두세요'}</p>`}
  ${P.ctab==='v'?`<button class="btn sec" style="margin-top:12px" data-a="addVendor">${ic('plus',20,2.4)}연락처 추가</button>`:''}
  <p class="nb">누르면 휴대폰의 전화·문자 앱이 열려요.</p></div>`;
}
function vBldg(){
  return subT('건물 관리')+`<div class="scr">${S.buildings.map(b=>{const us=S.units.filter(u=>u.b===b.id);const r=us.filter(tracked).reduce((a,u)=>a+u.rent,0),f=us.filter(tracked).reduce((a,u)=>a+u.fee,0);return`<section class="card"><div style="display:flex;gap:14px;align-items:center"><span class="sq c-b" style="width:52px;height:52px">${ic('bldg',26)}</span><span class="rt"><b style="font-size:1.1em">${esc(b.name)}</b><small>${esc(b.addr||'주소 없음')}</small></span>${curB()===b.id?'<span class="badge b-blue">보는 중</span>':''}</div>
  <div class="kv" style="margin-top:8px"><span>호실</span><span>${allRooms(b).length}호실 · ${us.length}세대 입주</span></div><div class="kv"><span>매달 월세</span><span>${man(r)}</span></div><div class="kv"><span>매달 관리비</span><span>${man(f)}</span></div><div class="kv"><span>입금 계좌</span><span>${esc(b.acct||'-')}</span></div>
  <div class="btns"><button class="btn gr" data-a="editB" data-id="${b.id}">정보 수정</button><button class="btn gr" data-a="editBS" data-id="${b.id}">호실 구성</button></div>
  ${us.length?'':`<button class="btn del" data-a="delB" data-id="${b.id}">이 건물 삭제</button>`}</section>`}).join('')}
  <button class="btn pri" style="margin-top:12px" data-a="addB">${ic('plus',20,2.4)}건물 추가</button></div>`;
}
function vInvite(){
  use('invite');
  const us=sortU(UB());if(!P.invU||!unit(P.invU))P.invU=(us.find(u=>!u.joined)||us[0])?.id;
  const u=unit(P.invU);if(!u)return subT('세입자 초대')+`<div class="scr"><section class="card" style="text-align:center"><h2 class="h1">먼저 세입자를 등록해 주세요</h2><p class="mute">등록한 세입자에게 초대 코드를 보낼 수 있어요</p><button class="btn pri" data-a="addT">세입자 등록하기</button></section></div>`;
  const b=bOf(u.b),code=codeOf(u),link=`${BASE}?code=${encodeURIComponent(code)}`;
  const msg=`[건물수첩] ${b?.name||''} ${u.room}호 ${u.name}님, 안녕하세요.\n우리 건물은 '건물수첩' 앱으로 월세 알림과 공지를 보내드려요.\n아래 주소를 눌러 '세입자예요'를 고른 뒤 초대 코드를 넣어주세요.\n초대 코드: ${code}\n${link}`;
  return subT('세입자 초대')+`<div class="scr"><h2 class="h1" style="margin:6px 4px 0">"우리 건물은<br>이 앱을 써요"</h2>
  <label class="fld"><span>누구를 초대할까요?</span><select class="in" id="${fid('invU')}" data-ch="invU">${us.map(x=>`<option value="${x.id}" ${x.id===P.invU?'selected':''}>${esc(x.room)}호 ${esc(x.name)}${x.joined?' (사용 중)':''}</option>`).join('')}</select></label>
  <section class="card"><p class="lab">초대 코드${u.joined?' · 이미 앱을 쓰고 있어요':''}</p><div class="code">${esc(code)}</div>
  <div class="btns" style="margin-top:0"><button class="btn sec" data-a="copyMsg">${ic('copy',20)}초대 글 복사</button>${u.phone?`<a class="btn pri" href="${smsHref(u.phone,msg)}">${ic('msg',20)}문자로 보내기</a>`:''}</div>
  <p class="lab" style="margin:18px 0 0;justify-content:center">세입자 휴대폰 카메라로 찍어도 돼요</p><div class="qr">${qrSvg(link)}</div>
  <div class="msg" data-msg style="margin-top:14px">${esc(msg)}</div></section></div>`;
}

/* ---------- 계정·알림 설정 ---------- */
function vAccount(){
  const u=me();
  return subT('내 정보')+`<div class="scr"><section class="card" style="text-align:center"><span class="ci" style="width:72px;height:72px;margin:0 auto 10px">${ic('user',36)}</span><h2 class="h1">${esc(DV.name)}님</h2><p style="margin:8px 0 0"><span class="badge b-blue">${DV.role==='L'?'집주인':'세입자'}</span></p></section>
  <section class="card" style="padding-block:8px">
   <div class="kv"><span>이름</span><span>${esc(DV.name)}</span></div>
   <div class="kv"><span>휴대폰 번호</span><span>${esc(DV.phone)}</span></div>
   <div class="kv"><span>로그인 방식</span><span>휴대폰 인증</span></div>
   <div class="kv"><span>가입일</span><span>${dot2(DV.joined)}</span></div>
   ${DV.role==='L'?`<div class="kv"><span>관리 건물</span><span>${S.buildings.map(b=>esc(b.name)).join(', ')||'-'}</span></div>`:`<div class="kv"><span>연결된 집</span><span>${esc(bOf(u?.b)?.name||'')} ${esc(u?.room||'')}호</span></div>`}</section>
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
  const u=me(),b=bOf(u.b),p=u.paid[MK],tot=dueAmt(u),kd=kindOf(u);
  const dueD=Math.min(u.payDay||1,dim(Y,M)),dd=dueD-D;
  const nx=new Date(Y,M+1,Math.min(u.payDay||1,dim(Y,M+1)));
  const un=S.alerts.some(a=>!a.read);
  let hero;
  if(!tracked(u))hero=`<section class="card ok"><span class="ci">${ic('home',26)}</span><div><b style="font-size:1.2em">전세로 살고 있어요</b><div class="mute" style="font-size:.9em">계약 만료 ${md(u.end)}</div></div></section>`;
  else if(!started(u))hero=`<section class="card ok"><span class="ci">${ic('home',26)}</span><div><b style="font-size:1.2em">${md(u.start)} 입주 예정이에요</b><div class="mute" style="font-size:.9em">매달 ${u.payDay}일 ${won(tot)}</div></div></section>`;
  else if(p==='paid')hero=`<section class="card ok"><span class="ci">${ic('check',26,2.6)}</span><div><p class="lab" style="margin:0">${M+1}월 ${kd}</p><b style="font-size:1.25em">집주인이 확인했어요</b><div class="mute" style="font-size:.9em">다음 납부일 ${nx.getMonth()+1}월 ${nx.getDate()}일</div></div></section>`;
  else if(p==='sent')hero=`<section class="card"><p class="lab">${ic('clock',18)}${M+1}월 ${kd}</p><h2 class="h1">집주인 확인을<br>기다리고 있어요</h2><p class="mute" style="margin:8px 0 0">${esc(S.sentAt[u.id]||'')} 납부 완료를 보냈어요</p><div class="btns"><button class="btn gr" data-a="tcancel">보내기 취소</button></div></section>`;
  else hero=`<section class="card"><p class="lab" style="${dd===0?'color:var(--ai)':''}">${ic('bell',18)}${dd===0?`오늘은 ${kd} 납부일이에요`:`${M+1}월 ${dueD}일까지`}</p><div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px"><p class="amt" style="margin:0">${won(tot)}</p><span class="badge ${dd<0?'b-red':dd<=3?'b-org':'b-gray'}">${ddt(dd)}</span></div>
   <p class="mute" style="margin:2px 0 0;font-size:.88em">${[u.rent?`월세 ${man(u.rent)}`:'',u.fee?`관리비 ${man(u.fee)}`:''].filter(Boolean).join(' + ')}</p>
   ${b?.acct?`<div class="acct"><span class="rt"><small>입금 계좌 · 예금주 ${esc(holder(b))}</small><b>${esc(b.acct)}</b></span><button class="btn sec sm" data-a="copyAcct">${ic('copy',18)}복사</button></div>`:''}
   <div class="btns"><button class="btn pri" data-a="tsend">${ic('send',20)}납부 완료 보내기</button></div><p class="mute" style="margin:10px 0 0;font-size:.86em;text-align:center">송금한 뒤 눌러주세요. 집주인에게 바로 알려드려요.</p></section>`;
  const nt=myNotices()[0],rq=S.reqs.filter(r=>r.u===u.id).sort((a,b)=>b.date.localeCompare(a.date))[0];
  return `<div class="scr"><header class="top"><div><small>${esc(b?.name||'')}</small><h1>${esc(u.room)}호 ${esc(u.name)}님</h1></div><button class="ib" data-a="go" data-v="alerts" aria-label="알림">${ic('bell',24)}${un?'<i class="dt"></i>':''}</button></header>${hero}
  ${nt?`<button class="card sum" data-a="tab" data-t="news"><p class="lab">${ic('mega',18)}공지 · ${md(nt.date)}</p><b style="font-size:1.06em">${esc(nt.title)}</b>${nt.sched?`<p style="margin:8px 0 0"><span class="badge b-org">${md(nt.sched)} 일정</span></p>`:''}</button>`:''}
  ${rq?`<button class="card sum" data-a="go" data-v="reqd" data-id="${rq.id}"><p class="lab">${ic('tool',18)}내 요청</p><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><b style="font-size:1.04em">${esc(rq.title)}</b>${badge(rqsT(rq.status))}</div></button>`:''}
  <div class="tiles"><button class="tile" data-a="tab" data-t="req"><span class="sq c-o">${ic('tool')}</span>수리·건의 요청</button><button class="tile" data-a="go" data-v="policy"><span class="sq c-t">${ic('link')}</span>주거 지원정책</button></div></div>`;
}
function tPay(){
  const u=me(),tot=dueAmt(u),ks=[5,4,3,2,1,0].map(i=>mkey(Y,M-i));
  const pm=Object.entries(u.paid).filter(([k,v])=>v==='paid'&&k.startsWith(Y+'-')).length;
  const n=dday(u.end);
  return `<div class="scr"><header class="top"><h1>내 지출</h1></header>
  <section class="card"><p class="lab">매달 내는 돈</p><p class="amt" style="margin:0">${won(tot)}</p>
  <div class="split" aria-hidden="true"><i style="width:${tot?u.rent/tot*100:0}%;background:var(--ac)"></i><i style="flex:1;background:var(--teal)"></i></div>
  <div class="kv"><span><i class="dot k-pay" style="margin-right:8px"></i>월세</span><span>${won(u.rent)}</span></div>
  <div class="kv"><span><i class="dot" style="margin-right:8px;background:var(--teal)"></i>관리비</span><span>${won(u.fee)}</span></div></section>
  <section class="card"><p class="lab">${Y}년에 낸 돈</p><p class="amt" style="margin:0">${man(pm*tot)}</p><p class="mute" style="margin:4px 0 0;font-size:.9em">앱에 기록된 ${pm}개월 기준이에요</p></section>
  ${u.rent?`<section class="card"><h3><span style="display:flex;gap:8px;align-items:center">${ic('receipt',22)}연말정산 준비</span></h3><p class="subc" style="margin:6px 0 0">무주택 세입자는 연말정산 때 월세 세액공제를 받을 수 있어요. 올해 기록된 월세는 <b>${won(pm*u.rent)}</b>이에요.</p>
  <div class="btns"><button class="btn sec" data-a="copyTax">${ic('copy',20)}납부 내역 복사</button><a class="btn gr" href="https://www.hometax.go.kr" target="_blank" rel="noopener">홈택스</a></div><p class="nb" style="margin-left:0">공제 조건은 홈택스에서 꼭 확인해 주세요.</p></section>`:''}
  <section class="card"><h3>월별 기록</h3>${ks.slice().reverse().map(k=>{const p=u.paid[k];return`<div class="ev"><span class="rt"><b>${mlab(k)}</b><small>${won(tot)}</small></span>${badge(p==='paid'?['납부 확인','blue']:p==='sent'?['확인 대기','org']:k===MK?['납부 전','gray']:['기록 없음','gray'])}</div>`}).join('')}</section>
  <section class="card" style="padding-block:8px"><div class="kv"><span>${u.type==='전세'?'전세금':'보증금'}</span><span>${man(u.type==='전세'?u.jeonse:u.deposit)}</span></div><div class="kv"><span>계약 만료</span><span>${md(u.end)} · ${ddt(n)}</span></div></section></div>`;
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
  <section class="card" style="padding-block:6px">${l.length?l.map(r=>`<button class="row" data-a="go" data-v="reqd" data-id="${r.id}"><span class="sq ${r.cat==='수리'?'c-o':'c-b'}">${ic(r.cat==='수리'?'tool':'msg',22)}</span><span class="rt"><b>${esc(r.title)}</b><small>${(r.replies||[]).length?`답변 ${r.replies.length}개`:'답변 없음'}</small></span>${badge(rqsT(r.status))}${ic('chev',18)}</button>`).join(''):'<p class="mute">아직 보낸 요청이 없어요</p>'}</section></div>`;
}
const tNews=()=>`<div class="scr"><header class="top"><h1>공지</h1></header>${noticeCards(myNotices())}</div>`;
const POL=[['청년월세 지원','만 19~34세 무주택 청년 월세 지원','https://www.bokjiro.go.kr','복지로'],['주거급여','소득이 적은 가구의 임차료 지원','https://www.bokjiro.go.kr','복지로'],['마이홈 포털','공공임대와 주거 지원 제도를 한곳에서','https://www.myhome.go.kr','마이홈'],['버팀목 전세자금대출','낮은 금리의 전세자금 대출','https://nhuf.molit.go.kr','주택도시기금'],['전세보증금 반환보증','보증금을 돌려받지 못할 때를 대비','https://www.khug.or.kr','주택도시보증공사'],['전입신고·확정일자','이사 후 꼭 챙겨야 하는 신고','https://www.gov.kr','정부24']];
const polList=()=>`<section class="card" style="padding-block:6px"><div class="list">${POL.map(([t,s,u,o])=>`<a class="row plain" href="${u}" target="_blank" rel="noopener"><span class="sq c-t">${ic('link',22)}</span><span class="rt"><b>${t}</b><small>${s} · ${o}</small></span>${ic('chev',20)}</a>`).join('')}</div></section><p class="nb">각 기관 홈페이지로 연결돼요.</p>`;
const vPolicy=()=>subT('주거 지원정책')+`<div class="scr">${polList()}</div>`;
function vMyHome(){
  const u=me(),b=bOf(u.b),lp=S.llPhone;
  return subT('내 집 정보')+`<div class="scr"><section class="card"><p class="lab">${esc(b?.addr||'')}</p><h2 class="h1">${esc(b?.name||'')} ${esc(u.room)}호</h2></section>
  <section class="card" style="padding-block:8px"><div class="kv"><span>계약</span><span>${esc(u.type)}</span></div><div class="kv"><span>${u.type==='전세'?'전세금':'보증금'}</span><span>${man(u.type==='전세'?u.jeonse:u.deposit)}</span></div>${u.rent?`<div class="kv"><span>월세</span><span>${man(u.rent)} · 매월 ${u.payDay}일</span></div>`:''}<div class="kv"><span>관리비</span><span>${u.fee?man(u.fee):'없음'}</span></div><div class="kv"><span>계약 기간</span><span>${dot2(u.start)} ~ ${dot2(u.end)}</span></div><div class="kv"><span>주차</span><span>${u.parking?'이용':'안 함'}</span></div></section>
  <section class="card"><h3>집주인 ${esc(holder(b))}님</h3>${lp?`<p class="mute" style="margin:2px 0 0">${esc(lp)}</p><div class="btns"><a class="btn sec" href="${telHref(lp)}">${ic('phone',20)}전화</a><a class="btn sec" href="${smsHref(lp)}">${ic('msg',20)}문자</a></div>`:''}</section></div>`;
}
function tMore(){
  const u=me();
  return `<div class="scr"><header class="top"><h1>더보기</h1></header>
  ${profileCard(`${esc(bOf(u.b)?.name||'')} ${esc(u.room)}호 세입자`)}
  ${rowsCard([['myhome','home','c-b','내 집 정보'],['policy','link','c-t','주거 지원정책'],['alerts','bell','c-o','받은 알림']])}
  ${rowsCard([['notif','bell','c-g','알림 설정'],['','type','c-g','화면 설정',dispLabel(),'disp']])}
  ${rowsCard([['','help','c-g','도움말 · 고객센터','','help'],['','gear','c-g','시연 도우미',RES.length?`응답 ${RES.length}건`:'','demoPage'],['','out','c-g','시연 초기화','','resetAsk']])}</div>`;
}

/* ---------- 앱 안 설문 (구글폼 주소가 없을 때) ---------- */
const FEATS=['월세 받으셨나요? 알림','건물 그림 장부','계약서 사진 등록','공지 보내기','수리 요청 받기','월세·관리비 정리','달력','연락처','장부 엑셀'];
function vSurvey(){
  const r=(n,v,t)=>`<label class="chip"><input type="radio" name="${n}" value="${esc(v)}"><span>${t}</span></label>`;
  const area=(S?.buildings||[]).map(b=>b.addr).filter(Boolean).join(', ');
  return subT('의견 들려주기')+`<div class="scr"><form data-f="survey">
  <h2 class="h1" style="margin:8px 4px 0">써보시니 어떠셨어요?</h2><p class="mute" style="margin:4px 4px 0">2분이면 끝나요</p>
  <p class="sec-t">임대하시는 환경</p>
  <label class="fld"><span>임대하시는 지역 (구·동)</span><input class="in" name="area" id="${fid('sva')}" value="${esc(area)}" placeholder="예) 관악구 신림동"></label>
  <div class="fld"><span>관리하시는 건물 수</span><div class="chips">${['1곳','2곳','3~5곳','6곳 이상'].map(v=>r('bcnt',v,v)).join('')}</div></div>
  <div class="fld"><span>관리하시는 세대 수</span><div class="chips">${['1~5세대','6~10세대','11~20세대','21~50세대','51세대 이상'].map(v=>r('units',v,v)).join('')}</div></div>
  <div class="fld"><span>지금은 월세를 어떻게 관리하세요?</span><div class="chips">${['통장 확인','수첩·장부','엑셀','다른 앱','관리인·부동산'].map(v=>r('now',v,v)).join('')}</div></div>
  <p class="sec-t">앱을 써보신 느낌</p>
  <div class="fld"><span>이 앱을 실제로 쓰실 생각이 있으세요?</span><div class="scale">${[['1','전혀요'],['2','별로요'],['3','보통'],['4','쓸 것 같아요'],['5','꼭 쓸래요']].map(([v,t])=>`<label class="chip"><input type="radio" name="will" value="${v}"><b>${v}</b>${t}</label>`).join('')}</div></div>
  <div class="fld"><span>쓸모 있어 보인 기능 (여러 개 골라도 돼요)</span><div class="chips">${FEATS.map(f=>`<label class="chip"><input type="checkbox" name="feats" value="${f}"><span>${f}</span></label>`).join('')}</div></div>
  <div class="fld"><span>어떤 화면이 보기 편하셨어요?</span><div class="chips">${[['A','A 깔끔한'],['B','B 큰 글씨'],['C','C 컬러']].map(([v,t])=>r('design',v,t)).join('')}</div></div>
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
  <section class="card"><h3>연결 ${connHtml()}</h3><p class="mute" style="margin:4px 0 0">${inRoom?`시연 코드 ${esc(S.room)} · 이 폰은 ${DV.role==='L'?'집주인':'세입자'} 폰`:'아직 연결된 시연이 없어요. 집주인 폰에서 건물과 세입자를 등록한 뒤, 초대 코드로 이 폰을 연결하세요.'}</p></section>
  <section class="card"><h3>집주인 폰에서 열기</h3><p class="subc" style="margin:4px 0 0">집주인 분 휴대폰 카메라로 이 QR을 찍으면 앱이 열려요.</p><div class="qr">${qrSvg(link)}</div><p class="mute" style="text-align:center;font-size:.85em;word-break:break-all;margin:10px 0 0">${esc(link)}</p><div class="btns"><button class="btn sec" data-a="copyUrl" data-u="${esc(link)}">${ic('copy',20)}주소 복사</button></div></section>
  ${inRoom?`<section class="card"><h3>화면 디자인</h3><p class="mute" style="margin:0 0 10px">두 폰이 함께 바뀌어요</p><div class="seg">${[['a','A 깔끔한'],['b','B 큰 글씨'],['c','C 컬러']].map(([v,t])=>`<button class="${S.ui===v?'on':''}" data-a="setUi" data-v="${v}">${t}</button>`).join('')}</div></section>
  <section class="card"><h3>앱 알림 보여주기</h3><div class="list">
   <button class="row" data-a="demoAsk"><span class="sq c-b">${ic('bell',22)}</span><span class="rt"><b>집주인 폰 · 납부일 저녁 질문</b><small>"○○호 월세 받으셨나요?"</small></span>${ic('send',20)}</button>
   <button class="row" data-a="demoDay"><span class="sq c-o">${ic('bell',22)}</span><span class="rt"><b>세입자 폰 · 납부일 아침 알림</b><small>"오늘은 월세 납부일이에요"</small></span>${ic('send',20)}</button></div></section>
  ${S.buildings.length?`<section class="card"><h3>빠르게 채우기</h3><p class="subc" style="margin:4px 0 12px">집주인 폰의 빈 방을 평균적인 세입자·납부 기록·지출로 한 번에 채워요.</p><button class="btn sec" data-a="auto" data-b="">빈 방 자동으로 채우기</button></section>`:''}
  <section class="card"><h3>의견 부탁하기</h3><p class="subc" style="margin:4px 0 12px">집주인 폰에 "의견을 들려주세요" 창을 띄워요.</p><button class="btn pri" data-a="sendSurvey">${ic('chat',20)}집주인 폰에 의견 요청 띄우기</button></section>`:''}
  ${RES.length?`<section class="card"><h3>앱 안 설문 결과 <span class="badge b-blue">${RES.length}건</span></h3>${RES.slice().reverse().map(r=>`<div class="ev"><span class="rt"><b>${esc(r.name||'이름 없음')} · ${esc(r.area||'-')} · 의향 ${esc(r.will||'-')}/5</b><small>${esc(r.at)} · ${esc(r.bcnt||'-')} · ${esc(r.units||'-')} · 디자인 ${esc(r.design||'-')}</small>${r.feats?`<small>${esc(r.feats)}</small>`:''}${r.memo?`<small>"${esc(r.memo)}"</small>`:''}</span></div>`).join('')}<div class="btns"><button class="btn sec" data-a="copyRes">${ic('copy',20)}결과 복사 (엑셀에 붙여넣기)</button></div><div style="text-align:center"><button class="lnk" data-a="clearRes">결과 모두 지우기</button></div></section>`:''}
  ${stand?'':`<section class="card"><h3>홈 화면에 추가</h3><p class="subc" style="margin:4px 0 0">아이폰: 사파리 아래 공유 버튼 → 홈 화면에 추가<br>안드로이드: 크롬 오른쪽 위 ⋮ → 홈 화면에 추가</p>${installEvt?`<div class="btns"><button class="btn sec" data-a="install">지금 추가하기</button></div>`:''}</section>`}
  ${'Notification'in window?`<section class="card"><h3>휴대폰 알림</h3><p class="subc" style="margin:4px 0 12px">앱이 뒤에 있을 때도 알림 소리를 받으려면 허용해 주세요.</p><button class="btn gr" data-a="askNotif" ${Notification.permission==='granted'?'disabled':''}>${Notification.permission==='granted'?'허용됨':'알림 허용하기'}</button></section>`:''}
  ${inRoom?`<button class="btn del" style="margin-top:12px" data-a="endDemo">이번 시연 끝내기</button><p class="nb" style="text-align:center">두 폰 모두 첫 화면으로 돌아가요.</p>`:''}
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
  const m={unit:()=>vUnit(o.id),fill:vFill,scan:()=>vScan(o),wz:wzView,notices:vNotices,compose:vCompose,contacts:vContacts,bldg:vBldg,invite:vInvite,policy:vPolicy,alerts:vAlerts,reqs:vReqs,account:vAccount,notif:vNotif,myhome:vMyHome,reqd:()=>vReqD(o.id),survey:vSurvey};
  return(m[o.v]||main)();
}
function tabs(){
  const r=DV.role,u=me();
  const dot=r==='L'?{home:UB().some(x=>x.paid[MK]==='sent')}:{home:!!(u&&tracked(u)&&!u.paid[MK]&&u.payDay-D<=3)};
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
  else{const t=P.nav[P.nav.length-1];key=DV.role+(t?t.v+(t.id||'')+(t.v==='wz'?P.wz?.step:''):P.tab[DV.role]);h=(t?sub(t):main())+(P.nav.length?'':tabs())}
  el.dataset.scr=scr;
  const old=P.view.querySelector('.scr,.ob,.wz')?.scrollTop||0;
  P.view.innerHTML=h;
  if(key===P.lastKey){const sc=P.view.querySelector('.scr,.ob,.wz');if(sc)sc.scrollTop=old}
  else{const f=P.view.querySelector('.wz .big,.wz .bigu input');if(f&&!f.value&&matchMedia('(pointer:fine)').matches)f.focus()}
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
const demoData=()=>({name:'송예린',phone:'010-5550-2039',birth:'1998-04-12',type:'월세',deposit:5e6,rent:520000,payDay:20,fee:60000,start:TODAY,end:ymd(Y+2,M,D-1),parking:false,note:'반려동물 불가, 벽걸이 에어컨 옵션 포함'});
async function runOCR(file){
  if(!file)return;
  if(!S.buildings.length){toast('먼저 건물을 등록해 주세요');return}
  closeSheet();const pre=P.ocrPre;P.ocrPre=null;
  const o={v:'scan',url:URL.createObjectURL(file)};P.nav.push(o);rP();
  await wait(2200);
  if(P.nav[P.nav.length-1]!==o)return;
  if(pre)twzStart({...demoData(),b:pre.b,key:pre.key,room:pre.room},{ocr:true,replace:true,step:'confirm',fill:pre.fill});
  else twzStart(demoData(),{ocr:true,replace:true,step:'room'});
}

/* ---------- 내보내기 ---------- */
function exportCsv(){
  use('export');
  const rows=[['연월','건물','호실','세입자','구분','금액','메모']];
  for(let m=0;m<=M;m++){const k=mkey(Y,m);
    for(const u of sortU(UB()))if(tracked(u)&&u.paid[k]==='paid'){const b=bOf(u.b)?.name||'';if(u.rent)rows.push([k,b,u.room,u.name,'월세 수입',u.rent,'']);if(u.fee)rows.push([k,b,u.room,u.name,'관리비 수입',u.fee,''])}
    for(const e of exsOf(k))rows.push([k,bOf(e.b)?.name||'','','',`지출 · ${e.cat}`,-e.amt,e.memo||''])}
  if(rows.length===1){toast('아직 받을 내용이 없어요');return}
  const csv='﻿'+rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`건물수첩_장부_${Y}.csv`;document.body.appendChild(a);a.click();a.remove();
  toast('엑셀 파일을 받았어요');
}

/* ---------- 동작 ---------- */
async function copyText(t,ok){try{await navigator.clipboard.writeText(t);toast(ok)}catch(e){toast('복사하지 못했어요. 길게 눌러 복사해 주세요')}}
const wzScrollTop=()=>P.view.querySelector('.wz')?.scrollTo(0,0);
const A={
  obRole:d=>{P.ob.role=d.r;if(d.r==='L'){P.ob.phone='010-';obGo('phone')}else obGo('invite')},
  obBack:()=>{const o=P.ob;if(o.hist.length){o.step=o.hist.pop();rP()}},
  obGo:d=>obGo(d.s),
  noCode:()=>sheet(`<h2>초대 코드가 없나요?</h2><p class="subc">건물수첩은 집주인이 세입자를 초대하는 방식이에요. 아래 글을 집주인에게 보내 초대를 부탁해 보세요.</p><div class="msg" data-msg>집주인님, 월세 알림과 공지를 '건물수첩' 앱으로 받고 싶어요. 앱에서 저를 세입자로 초대해 주실 수 있을까요?</div><div class="btns"><button class="btn sec" data-a="copyMsg">${ic('copy',20)}글 복사</button><button class="btn pri" data-a="closeX">닫기</button></div>`),
  closeX:()=>closeSheet(),
  pushOpen:(d,el)=>{el.remove();let go=d.go;if(!go)return;if(go.includes(':')){const[v,id]=go.split(':');if(!DV.logged)return;P.page=null;if(DV.role==='T')P.tab.T='req';P.nav=[{v,id}];rP();return}if(go==='demo'){P.page='demo';rP();return}if(go==='feedback'){openFeedback();return}if(!DV.logged)return;P.page=null;const r=DV.role;if(TABS[r].some(x=>x[0]===go)){P.nav=[];P.tab[r]=go}else P.nav=[{v:go}];rP()},
  tab:d=>{P.tab[DV.role]=d.t;P.nav=[];P.wz=null;rP();P.view.querySelector('.scr')?.scrollTo(0,0)},
  go:d=>{closeSheet();P.nav.push({v:d.v,id:d.id});rP()},
  back:()=>{if(P.page){P.page=null}else P.nav.pop();rP()},
  disp:()=>dispSheet(),
  help:()=>toast('시연판에서는 준비 중이에요'),
  demoPage:()=>{P.page='demo';rP()},
  feedback:()=>openFeedback(),
  pickB:()=>{if(!S.buildings.length){bwzStart();return}sheet(`<h2>어느 건물을 볼까요?</h2><div class="list">${[...(S.buildings.length>1?[{id:'all',name:'모든 건물',addr:`${S.buildings.length}곳 함께 보기`}]:[]),...S.buildings].map(b=>`<button class="row" data-a="setB" data-id="${b.id}"><span class="sq ${b.id===curB()?'c-b':'c-g'}">${ic('bldg',22)}</span><span class="rt"><b>${esc(b.name)}</b><small>${esc(b.addr||'')}</small></span>${b.id===curB()?ic('check',22,2.6):''}</button>`).join('')}
    <button class="row" data-a="addB"><span class="sq c-b">${ic('plus',22,2.4)}</span><span class="rt"><b style="color:var(--ai)">건물 추가</b></span></button>
    <button class="row" data-a="go" data-v="bldg"><span class="sq c-g">${ic('pen',22)}</span><span class="rt"><b>건물 정보 관리</b></span>${ic('chev',20)}</button></div>`)},
  setB:d=>{DV.b=d.id;saveD();closeSheet();if(P.nav[P.nav.length-1]?.v==='bldg')P.nav.pop();rP()},
  paid:d=>{const u=unit(d.id);if(!u)return;use('paid');send({t:'paid',id:u.id,m:MK,was:u.paid[MK]||''});rP();toast(`${u.room}호 ${kindOf(u)} 받은 걸로 기록했어요`)},
  mpaid:d=>{const u=unit(d.id);if(!u)return;if(u.paid[d.m]==='paid')send({t:'unpaid',id:u.id,m:d.m});else{use('paid');send({t:'paid',id:u.id,m:d.m,was:u.paid[d.m]||''})}rP()},
  snooze:d=>{const u=unit(d.id);send({t:'snooze',id:d.id,d:TODAY});rP();toast(`${u?.room}호는 미납 목록에 넣어둘게요`)},
  reply:d=>{const r=S.reqs.find(x=>x.id===d.id);if(!r)return;sheet(`<h2>답변 보내기</h2><p class="mute" style="margin:-4px 0 12px">${esc(r.title)}</p><form data-f="reply" data-id="${r.id}"><div class="list rtl">${RTPL.map(t=>`<button type="button" class="row" data-a="rtpl" data-v="${esc(t)}"><span class="rt"><b>${esc(t)}</b></span></button>`).join('')}</div><label class="fld"><span>직접 적기</span><textarea class="in" name="msg" id="${fid('rpm')}" maxlength="300" placeholder="세입자에게 보낼 답변을 적어주세요"></textarea></label><button class="btn pri" style="margin-top:14px" type="submit">${ic('send',20)}보내기</button></form>`)},
  rtpl:(d,el)=>{const f=el.closest('form');f.elements.msg.value=d.v;f.querySelectorAll('.rtl .row').forEach(x=>x.classList.toggle('on',x===el))},
  req:d=>{send({t:'reqst',id:d.id,s:d.s});rP();toast(d.s==='완료'?'처리 완료로 바꿨어요':'확인했다고 세입자에게 알렸어요')},
  lf:d=>{P.lf=d.v;rP()},
  bmode:d=>{P.bmode=d.v;rP()},
  calM:d=>{P.calOff+=Number(d.d);P.calSel=null;rP()},
  day:d=>{P.calSel=d.d;rP()},
  rev:d=>{P.revSel=Number(d.i);rP()},
  font:d=>{DV.font=d.v;saveD();rP();dispSheet()},
  theme:d=>{DV.theme=d.v;saveD();rP();dispSheet()},
  tg:d=>{DV.nt[d.k]=!DV.nt[d.k];saveD();rP()},
  testDay:()=>{toast('3초 뒤에 알림이 와요');setTimeout(()=>dayPush(true),3000)},
  ctab:d=>{P.ctab=d.v;rP()},
  tpl:(d,el)=>{const t=TPL[d.i],f=el.closest('form');f.elements.title.value=t[1];f.elements.body.value=t[2]},
  edit:d=>{const u=unit(d.id);if(u)twzStart(JSON.parse(JSON.stringify(u)),{edit:u.id,step:'confirm'})},
  inviteU:d=>{closeSheet();P.invU=d.id;P.nav.push({v:'invite'});rP()},
  del:d=>{const u=unit(d.id);sheet(`<h2>${esc(u?.room)}호 계약을 지울까요?</h2><p class="mute">세입자가 나갔을 때 지워주세요. 납부 기록도 함께 사라져요.</p><div class="btns"><button class="btn gr" data-a="closeX">취소</button><button class="btn pri" style="background:var(--red);color:#fff" data-a="delYes" data-id="${d.id}">지우기</button></div>`)},
  delYes:d=>{send({t:'unitDel',id:d.id});closeSheet();P.nav=[];rP();toast('계약을 지웠어요. 방이 비었어요')},
  addExp:()=>{if(!S.buildings.length){toast('먼저 건물을 등록해 주세요');return}sheet(`<h2>지출 적기</h2><form data-f="exp">${curB()==='all'?`<label class="fld"><span>건물</span><select class="in" name="b" id="${fid('xb')}">${S.buildings.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select></label>`:''}<div class="fld"><span>종류</span><div class="chips">${['공용관리비','수리비','공과금','세금','기타'].map((c,i)=>`<label class="chip"><input type="radio" name="cat" value="${c}" ${i===1?'checked':''}><span>${c}</span></label>`).join('')}</div></div><label class="fld unit"><span>금액</span><input class="in" id="${fid('xa')}" name="amt" inputmode="numeric" required placeholder="0"><em>원</em></label><label class="fld"><span>메모</span><input class="in" id="${fid('xm')}" name="memo" placeholder="예) 보일러 수리"></label><button class="btn pri" style="margin-top:16px" type="submit">추가하기</button></form>`)},
  addVendor:()=>sheet(`<h2>연락처 추가</h2><form data-f="vendor"><label class="fld"><span>이름</span><input class="in" id="${fid('vn')}" name="name" required placeholder="예) 박기사 전기"></label><div class="fld"><span>구분</span><div class="chips">${['수리 기사','부동산','청소','세무','기타'].map((c,i)=>`<label class="chip"><input type="radio" name="role" value="${c}" ${i?'':'checked'}><span>${c}</span></label>`).join('')}</div></div><label class="fld"><span>전화번호</span><input class="in" id="${fid('vp')}" name="phone" type="tel" inputmode="numeric" required placeholder="010-0000-0000"></label><button class="btn pri" style="margin-top:16px" type="submit">저장하기</button></form>`),
  addB:()=>{closeSheet();bwzStart()},
  addT:()=>twzStart(),
  emptyRoom:d=>{closeSheet();const b=bOf(d.b),r=allRooms(b).find(x=>x.key===d.k);twzStart({b:d.b,key:d.k,room:r.name})},
  roomTap:d=>roomSheet(d.b,d.k),
  rsPaid:d=>{const u=unit(d.id);closeSheet();use('paid');send({t:'paid',id:u.id,m:d.m,was:u.paid[d.m]||''});rP();toast(`${u.room}호 ${d.m===MK?'':mlab(d.m)+' '}${kindOf(u)} 받은 걸로 기록했어요`)},
  rsUnpaid:d=>{closeSheet();send({t:'unpaid',id:d.id,m:d.m});rP();toast('받음을 취소했어요')},
  setVac:d=>{closeSheet();send({t:'vacant',b:d.b,key:d.k,on:!!d.on});rP();toast(d.on?'공실로 표시했어요':'공실 표시를 지웠어요')},
  ocrPre:d=>{if(d.k){const r=allRooms(bOf(d.b)).find(x=>x.key===d.k);P.ocrPre={b:d.b,key:d.k,room:r.name,fill:!!d.fill}}else P.ocrPre=null},
  bm:d=>{P.bk=Math.min(0,Math.max(-11,P.bk+Number(d.d)));rP()},
  bf:d=>{P.bf=d.v;rP()},
  fill:d=>fillStart(d.b),
  fillQuit:()=>{P.fill=null;P.nav.pop();rP();toast('남은 방은 장부에서 언제든 이어서 채울 수 있어요')},
  fillLater:()=>{DV.fillLater=true;saveD();rP();toast('장부에서 언제든 채울 수 있어요')},
  auto:d=>{use('auto');const fromFill=P.nav.at(-1)?.v==='fill';send({t:'auto',seed:Math.floor(Math.random()*2**31),d:TODAY,b:d.b||'',newB:!!d.n});
    if(P.wz){P.wz=null;P.nav=[]}else if(fromFill){P.fill=null;P.nav=[]}
    P.tab.L='book';P.bmode='draw';P.bf='all';P.bk=0;rP();toast('평균적인 세입자로 채웠어요')},
  fillT:d=>{const r=allRooms(bOf(d.b)).find(x=>x.key===d.k);twzStart({b:d.b,key:d.k,room:r.name},{fill:true})},
  fillVac:d=>{send({t:'vacant',b:d.b,key:d.k,on:true});rP()},
  fillSkip:d=>{P.fill.skip.push(d.k);rP()},
  fillRetry:()=>{P.fill.skip=[];rP()},
  fillEnd:()=>{P.fill=null;P.nav=[];P.tab.L='book';P.bmode='draw';rP()},
  wzCopy:d=>{const s=unit(d.id),w=P.wz;Object.assign(w.d,{type:s.type,deposit:s.type==='전세'?s.jeonse:s.deposit,rent:s.rent,fee:s.fee});if(s.payDay)w.d.payDay=s.payDay;else delete w.d.payDay;w.skip=true;wzAdv();wzScrollTop()},
  editB:d=>{const b=bOf(d.id)||{};sheet(`<h2>건물 정보 수정</h2><form data-f="bldg" data-id="${b.id}"><label class="fld"><span>건물 이름</span><input class="in" id="${fid('bn')}" name="name" required value="${esc(b.name||'')}"></label><label class="fld"><span>주소</span><input class="in" id="${fid('ba')}" name="addr" value="${esc(b.addr||'')}" placeholder="예) 관악구 신림동"></label><label class="fld"><span>월세 받는 계좌</span><input class="in" id="${fid('bc')}" name="acct" value="${esc(b.acct||'')}" placeholder="은행 계좌번호"></label><button class="btn pri" style="margin-top:16px" type="submit">저장하기</button></form>`)},
  editBS:d=>bwzEdit(bOf(d.id)),
  delB:d=>{send({t:'bldgDel',id:d.id});if(DV.b===d.id){DV.b=null;saveD()}rP();toast('건물을 지웠어요')},
  copyMsg:(d,el)=>copyText(el.closest('.card,.sheet')?.querySelector('[data-msg]')?.textContent||'','글을 복사했어요'),
  copyUrl:d=>copyText(d.u,'주소를 복사했어요'),
  copyAcct:()=>{const a=String(bOf(me().b)?.acct||'');copyText(a.replace(/^\S+\s/,''),`계좌번호를 복사했어요 · ${a.split(' ')[0]}`)},
  copyTax:()=>{const u=me(),b=bOf(u.b);const ls=Object.entries(u.paid).filter(([k,v])=>v==='paid'&&k.startsWith(Y+'-')).sort().map(([k])=>`${k} 월세 ${won(u.rent)}`);copyText(`[${Y}년 월세 납부 내역]\n주소: ${b?.addr||''} ${b?.name||''} ${u.room}호\n임대인: ${holder(b)}\n${ls.join('\n')}\n합계: ${won(ls.length*u.rent)}`,'납부 내역을 복사했어요')},
  tsend:()=>{const u=me();send({t:'sent',id:u.id,m:MK,at:`${md(TODAY)} ${nowT()}`});rP();toast('집주인에게 납부 완료를 보냈어요')},
  tcancel:()=>{send({t:'cancel',id:me().id,m:MK});rP()},
  logout:()=>{resetDevice();toast('로그아웃했어요')},
  exportCsv:()=>exportCsv(),
  setUi:d=>{send({t:'ui',v:d.v});rP()},
  demoAsk:()=>{send({t:'demoAsk'});toast('집주인 폰에 알림을 보냈어요')},
  demoDay:()=>{if(DV.role==='T'){toast('3초 뒤에 알림이 와요');setTimeout(()=>dayPush(true),3000)}else{send({t:'demoDay'});toast('세입자 폰에 알림을 보냈어요')}},
  sendSurvey:()=>{syncForm();send({t:'survey'});toast('집주인 폰에 의견 요청을 띄웠어요')},
  copyRes:()=>{const H=['응답 시각','이름','지역','건물 수','세대 수','현재 관리 방법','사용 의향(1~5)','유용한 기능','선호 디자인','의견','시연 기록'];const cl=v=>String(v??'').replace(/[\t\n\r]+/g,' ');copyText([H.join('\t'),...RES.map(r=>[r.at,r.name,r.area,r.bcnt,r.units,r.now,r.will,r.feats,r.design,r.memo,r.rec].map(cl).join('\t'))].join('\n'),'결과를 복사했어요. 엑셀에 붙여넣으세요')},
  clearRes:()=>sheet(`<h2>설문 결과를 모두 지울까요?</h2><p class="mute">${RES.length}건이 이 폰에서 사라져요. 먼저 복사해 두세요.</p><div class="btns"><button class="btn gr" data-a="closeX">취소</button><button class="btn pri" style="background:var(--red);color:#fff" data-a="clearYes">지우기</button></div>`),
  clearYes:()=>{RES=[];store(LSS,RES);closeSheet();rP()},
  resetAsk:()=>sheet(`<h2>이 폰을 처음 상태로 되돌릴까요?</h2><p class="mute">가입 정보와 시연 내용이 이 폰에서 지워지고 첫 화면으로 돌아가요. 다른 폰은 그대로예요.</p>
    <button class="btn pri" style="margin-top:8px" data-a="resetYes">초기화${RES.length?' (설문 결과는 남기기)':''}</button>
    ${RES.length?`<button class="btn gr" style="margin-top:8px;color:var(--red)" data-a="resetYes" data-all="1">설문 결과 ${RES.length}건까지 모두 지우기</button>`:''}
    <button class="btn gr" style="margin-top:8px" data-a="closeX">취소</button>`),
  resetYes:d=>{if(d.all){RES=[];store(LSS,RES)}P.page=null;resetDevice();toast('처음 상태로 되돌렸어요')},
  endDemo:()=>sheet(`<h2>이번 시연을 끝낼까요?</h2><p class="mute">집주인 폰과 이 폰 모두 첫 화면으로 돌아가요.</p><div class="btns"><button class="btn gr" data-a="closeX">취소</button><button class="btn pri" data-a="endYes">끝내기</button></div>`),
  endYes:async()=>{const op={t:'end',k:uid(),f:DV.id,room:DV.room};closeSheet();toast('시연을 끝내는 중…');try{await fetch(topicUrl(DV.room),{method:'POST',body:JSON.stringify(op)})}catch(e){}resetDevice();toast('시연을 끝냈어요')},
  install:async()=>{if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;rP()},
  askNotif:async()=>{try{await Notification.requestPermission()}catch(e){}rP()},
  /* 질문형 입력 */
  rgSi:d=>{P.wz.d.rg={si:d.v};if(rgGus(d.v).length===1)P.wz.d.rg.gu=rgGus(d.v)[0];rP()},
  rgGu:d=>{P.wz.d.rg.gu=d.v;rP()},
  rgDong:d=>{const g=P.wz.d.rg;P.wz.d.addr=`${g.si} ${g.gu} ${d.v}`;P.wz.d.rg=null;wzAdv()},
  rgBack:d=>{const g=P.wz.d.rg;if(d.l==='0')P.wz.d.rg=null;else P.wz.d.rg={si:g.si};rP()},
  rgSelf:()=>{P.wz.d.rg.self=true;rP()},
  wzBack:()=>{const w=P.wz;if(w&&w.step==='addr'&&w.d.rg){A.rgBack({l:w.d.rg.gu&&rgGus(w.d.rg.si).length>1?'1':'0'});return}if(!w||w.step==='done'||!w.hist.length){A.wzClose();return}w.step=w.hist.pop();rP()},
  wzClose:()=>{P.wz=null;P.nav.pop();rP()},
  wzNext:()=>{wzAdv();wzScrollTop()},
  wzPick:d=>{const w=P.wz,k=d.k;let v=d.v;
    if(k==='payDay')v=Number(v);else if(k==='paidNow'||k==='parking')v=v==='1';
    if(k==='first'){w.d.spec.first=v}else{
      if(k==='type'&&w.d.type!==v){if(v==='전세')w.d.rent=0;else if(w.d.type==='전세')delete w.d.rent;delete w.d.payDay}
      w.d[k]=v}
    wzAdv();wzScrollTop()},
  wzInc:d=>{const s=P.wz.d.spec,dd=Number(d.d),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    if(d.k==='floors'){s.floors=cl(s.floors+dd,1,30);if(s.floors===1&&s.first==='park')s.first='home'}
    else if(d.k==='n')s.n=cl(s.n+dd,1,12);
    else if(d.k==='per'){const i=Number(d.i);s.per=Array.from({length:s.floors},(_,j)=>s.per[j]??s.n);s.per[i]=cl(s.per[i]+dd,0,12)}
    else s[d.k]=cl(s[d.k]+dd,0,6);
    rP()},
  wzSame:()=>{const s=P.wz.d.spec;s.same=!s.same;if(!s.same)s.per=Array.from({length:s.floors},()=>s.n);rP()},
  wzFill:(d,el)=>{const i=el.closest('form').elements.v;i.value=d.v},
  wzAppend:(d,el)=>{const i=el.closest('form').elements.v;i.value=(i.value?i.value.replace(/\s+$/,'')+', ':'')+d.v},
  wzSkip:d=>{P.wz.d[d.k]=d.v;wzAdv()},
  wzSkipAcct:()=>{P.wz.d.acct='';wzSaveB()},
  wzZero:(d,el)=>{const f=el.closest('form');f.elements.v.value='0';f.requestSubmit()},
  wzAdd:(d,el)=>{const i=el.closest('form').elements.v;i.value=String(Math.round(((parseFloat(i.value)||0)+Number(d.n))*10)/10);i.dispatchEvent(new Event('input',{bubbles:true}))},
  wzPickB:d=>{const w=P.wz;w.d.b=d.v;delete w.d.key;delete w.d.room;rP()},
  wzRoom:d=>{const w=P.wz;w.d.b=d.b;w.d.key=d.k;w.d.room=d.n;wzAdv();wzScrollTop()},
  wzEdit:d=>{const w=P.wz;w.hist.push(w.step);w.step=d.s;w.skip=true;rP();wzScrollTop()},
  wzSaveT:()=>wzSaveT(),
  wzToT:()=>{const id=P.wz.bid;P.wz=null;fillStart(id,true)},
  wzInvite:()=>{const id=P.wz.uid;P.wz=null;P.invU=id;P.nav[P.nav.length-1]={v:'invite'};rP()},
  wzMore:()=>{const b=P.wz.d.b;P.wz=null;fillStart(b,true)},
  wzRename:d=>{const w=P.wz,r=allRooms(w.d).find(x=>x.key===d.k);sheet(`<h2>호실 이름 바꾸기</h2><form data-f="rename" data-k="${d.k}"><label class="fld"><span>부르는 이름</span><input class="in" name="v" id="${fid('rn')}" value="${esc(r.name)}" maxlength="10" autocomplete="off" style="font-size:1.3em;font-weight:800"></label><p class="nb" style="margin-left:0">예) 201 → 201-1, 가동 201, 상가A</p><button class="btn pri" style="margin-top:16px" type="submit">바꾸기</button></form>`);setTimeout(()=>document.getElementById(fid('rn'))?.select(),50)}
};
const F={
  obInvite:async f=>{
    const c=String(f.elements.code.value).trim().toUpperCase().replace(/\s/g,'');P.ob.code=c;
    const m=c.match(/^([A-Z0-9]{5})-?(.+)$/);if(!m){toast('코드를 다시 확인해 주세요');return}
    P.ob.busy=true;rP();
    const room=m[1];
    let msgs=null;try{msgs=await fetchAll(room,'all')}catch(e){}
    P.ob.busy=false;
    if(!msgs){rP();toast('연결하지 못했어요. 인터넷을 확인해 주세요');return}
    replaying=true;DV.room=room;DV.lastId=null;S=null;OUT=[];store(LSO,OUT);
    for(const x of msgs)handle(x);
    replaying=false;
    const found=!!S,u=S&&findByCode(m[2]);
    if(!u){DV.room=null;S=null;saveD();rP();toast(found?'그 호실에 등록된 세입자가 없어요':'코드를 찾을 수 없어요. 집주인 폰 화면의 코드를 확인해 주세요');return}
    saveD();P.ob.unit=u.id;P.ob.phone='010-';obGo('confirm');
  },
  obPhone:f=>{const p=f.elements.phone.value.trim();if(p.replace(/\D/g,'').length<10){toast('휴대폰 번호를 끝까지 넣어주세요');return}P.ob.phone=fmtPhone(p);P.ob.otp='';obGo('code');
    const code=String(100000+Math.floor(Math.random()*9e5));
    setTimeout(()=>{push('[건물수첩] 인증번호',`인증번호 [${code}]를 입력해 주세요`,'','지금','메시지');if(P.ob?.step==='code'){P.ob.otp=code;const i=document.getElementById(fid('cd'));if(i)i.value=code}},1000)},
  obCode:f=>{const c=f.elements.code.value.trim();if(c.length!==6){toast('인증번호 6자리를 넣어주세요');return}if(P.ob.role==='L')obGo('name');else finishLogin()},
  obName:f=>{P.ob.name=f.elements.name.value.trim();if(!P.ob.name){toast('성함을 넣어주세요');return}finishLogin()},
  wz:f=>{
    const w=P.wz,d=w.d,s=w.step,v=f.elements.v?String(f.elements.v.value).trim():'';
    const mw=()=>{const x=parseFloat(v.replace(/,/g,''));return isFinite(x)?Math.round(x*1e4):NaN};
    if(w.kind==='b'){
      if(s==='name'){if(!v){toast('건물 이름을 적어주세요');return}d.name=v}
      else if(s==='addr'){if(!v){toast('동 이름을 적어주세요');return}const g=d.rg||{};d.addr=[g.si,g.gu&&g.gu!=='그 밖의 군'?g.gu:'',v].filter(Boolean).join(' ');d.rg=null}
      else if(s==='acct')d.acct=v;
    }else{
      if(s==='name'){if(!v){toast('이름을 적어주세요');return}d.name=v}
      else if(s==='phone'){if(v&&v.replace(/\D/g,'').length<9){toast('번호를 끝까지 넣어주세요');return}d.phone=v?fmtPhone(v):''}
      else if(s==='deposit'){const x=mw();if(isNaN(x)){toast('금액을 적어주세요');return}d.deposit=x}
      else if(s==='rent'){const x=mw();if(!(x>0)){toast('월세를 적어주세요');return}d.rent=x}
      else if(s==='fee'){const x=mw();if(isNaN(x)){toast('금액을 적거나 "관리비 없어요"를 눌러주세요');return}d.fee=x}
      else if(s==='note')d.note=v;
      else if(s==='period'){const st=f.elements.start.value||TODAY,yr=f.elements.yrs.value;let en=f.elements.end.value;
        if(yr!=='x'){const a=pd(st);en=ds(new Date(a.getFullYear()+Number(yr),a.getMonth(),a.getDate()-1))}
        if(!en||en<=st){toast('계약 끝나는 날을 확인해 주세요');return}
        d.start=st;d.end=en;d.yrs=yr;if(!needPaid(d))delete d.paidNow}
    }
    wzAdv();wzScrollTop();
  },
  rename:f=>{const w=P.wz,k=f.dataset.k,v=f.elements.v.value.trim().replace(/호$/,'');
    if(v&&allRooms(w.d).some(r=>r.key!==k&&r.name===v)){toast('같은 이름의 호실이 있어요');return}
    if(v)w.d.names[k]=v;else delete w.d.names[k];closeSheet();rP()},
  formUrl:f=>{const u=f.elements.u.value.trim();
    if(u&&!/^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/.test(u)){toast('구글폼 주소가 아니에요');return}
    store(LSF,u);if(S&&DV.room&&DV.logged&&S.form!==u)send({t:'form',u});rP();toast(u?'구글폼 주소를 저장했어요':'구글폼 주소를 지웠어요')},
  notice:f=>{const fd=new FormData(f);const x={id:'n'+uid(),b:fd.get('b')||'all',title:cut(String(fd.get('title')).trim(),60),body:cut(String(fd.get('body')).trim(),600),date:TODAY,sched:String(fd.get('sched')||'')};
    use('notice');send({t:'notice',x});const n=x.b==='all'?S.units.length:S.units.filter(u=>u.b===x.b).length;P.nav=[{v:'notices'}];rP();toast(`${n}세대에 공지를 보냈어요`)},
  reply:f=>{const m=cut(f.elements.msg.value.trim(),300);if(!m){toast('답변을 고르거나 적어주세요');return}send({t:'reqst',id:f.dataset.id,s:'확인중',msg:m,at:`${md(TODAY)} ${nowT()}`});use('reply');closeSheet();rP();toast('세입자에게 답변을 보냈어요')},
  req:f=>{const fd=new FormData(f);const u=me();send({t:'req',r:{id:'r'+uid(),u:u.id,cat:String(fd.get('cat')),title:cut(String(fd.get('title')).trim(),60),body:cut(String(fd.get('body')).trim(),600),date:TODAY,status:'접수',photo:!!(f.elements.photo?.files?.length)}});rP();toast('집주인에게 요청을 보냈어요')},
  exp:f=>{const fd=new FormData(f);const amt=parseInt(String(fd.get('amt')).replace(/[^\d]/g,''))||0;if(!amt){toast('금액을 적어주세요');return}
    use('exp');const k=P.tab.L==='rev'?mkey(Y,M-(5-P.revSel)):MK;send({t:'exp',e:{id:'e'+uid(),b:fd.get('b')||(curB()==='all'?S.buildings[0].id:curB()),m:k,cat:String(fd.get('cat')),amt,memo:cut(String(fd.get('memo')||'').trim(),60)}});closeSheet();rP();toast(`${mlab(k)} 지출에 넣었어요`)},
  vendor:f=>{const fd=new FormData(f);send({t:'vendor',v:{id:'v'+uid(),name:cut(String(fd.get('name')).trim(),30),role:String(fd.get('role')),phone:cut(fmtPhone(String(fd.get('phone')).trim()),20)}});closeSheet();rP();toast('연락처를 저장했어요')},
  bldg:f=>{const fd=new FormData(f),v={name:cut(String(fd.get('name')).trim(),30),addr:cut(String(fd.get('addr')||'').trim(),60),acct:cut(String(fd.get('acct')||'').trim(),40)};
    send({t:'bldgEdit',id:f.dataset.id,v});toast('건물 정보를 고쳤어요');closeSheet();rP()},
  survey:f=>{const fd=new FormData(f);const will=fd.get('will');if(!will){toast('사용 의향에 답해 주세요');f.querySelector('.scale')?.scrollIntoView({behavior:'smooth',block:'center'});return}
    const n=new Date();
    const a={at:`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())} ${nowT()}`,name:DV.name,area:cut(String(fd.get('area')||'').trim(),60),bcnt:fd.get('bcnt')||'',units:fd.get('units')||'',now:fd.get('now')||'',will,feats:fd.getAll('feats').join(', '),design:fd.get('design')||'',memo:cut(String(fd.get('memo')||'').trim(),600),rec:cut(recText(),300)};
    send({t:'answer',a});P.nav=[];rP();sheet(`<div style="text-align:center;padding:10px 0"><span class="ci" style="width:72px;height:72px;margin:0 auto 14px">${ic('check',36,2.6)}</span><h2>소중한 의견 감사합니다</h2><p class="mute">앱을 만드는 데 꼭 반영할게요.</p><button class="btn pri" style="margin-top:14px" data-a="closeX">닫기</button></div>`)}
};
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-a]');if(!t)return;
  if(t.dataset.a==='ovClose'){if(e.target===t)closeSheet();return}
  const f=A[t.dataset.a];if(f)f(t.dataset,t);
});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();F[f.dataset.f]?.(f)});
document.addEventListener('focusin',e=>{const t=e.target;if(t.type==='tel')setTimeout(()=>{try{const n=t.value.length;t.setSelectionRange(n,n)}catch(_){}},0)});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.type==='tel'){const v=fmtPhone(t.value,!String(e.inputType||'').startsWith('delete'));if(v!==t.value)t.value=v}
  if(t.hasAttribute('data-amt')){const r=t.closest('form')?.querySelector('[data-read]');const x=parseFloat(t.value.replace(/,/g,''));if(r)r.textContent=x>0?man(x*1e4):''}
});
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

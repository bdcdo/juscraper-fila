import {coletar} from './coleta.js';
const TZ='America/Sao_Paulo';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>Number.isFinite(Number(v))?Math.trunc(Number(v)):0;
const pl=(n,a,b)=>n+' '+(n===1?a:b);
const EXT=['','uma','duas','três','quatro','cinco','seis','sete','oito','nove','dez'];
const ext=(n,f)=>n>=0&&n<=10?(f&&n===1?'uma':f&&n===2?'duas':EXT[n]):String(n);
const P=await fetch('plano.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('plano.json: '+r.status);return r.json()});
const REPO=P.repo,URL0='https://github.com/'+REPO,CORTE=P.corte,DESDE=P.desde,SALDO0=P.saldo_inicial;
const PRS=new Set(P.itens.filter(i=>i.tipo==='pr').map(i=>i.n));
const BASE=new Set(P.itens.map(i=>i.n));
const TOTAL=BASE.size;
// [ordem, fase, número, autor, tags, o que fazer]; ordem vazia = sai junto com o item de cima
const PLANO=P.itens.map(i=>[i.ordem??'',i.fase,i.n,i.autor,i.tags.join('|'),i.fazer]);
// nomes de quem toca a fila, na ordem do plano.json (a ordem define a cor)
const PESSOAS=P.pessoas||{};
const LOGINS=Object.keys(PESSOAS);
const nome=l=>PESSOAS[l]||l;
const FASES=P.fases;
const ORDEM=PLANO.map(p=>[p[1],p[2]]);
// [dia, trabalho, nota, itens, 'todos'|'algum', saldo previsto]
const CRONO=P.cronograma.map(c=>[c.dia,c.titulo,c.nota,c.itens,c.regra,c.saldo_previsto,c.responsavel]);
const PROJ=Object.fromEntries([[DESDE,SALDO0],...CRONO.map(c=>[c[0],c[5]])]);

const dkey=d=>new Date(d).toLocaleDateString('en-CA',{timeZone:TZ});
const hojeK=()=>dkey(Date.now());
const addDay=(k,n)=>{const d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const FERIADOS=P.feriados||{};
// dia útil: segunda a sexta, fora dos feriados do plano.json
const util=k=>{const w=new Date(k+'T12:00:00Z').getUTCDay();return w>0&&w<6&&!FERIADOS[k]};
const fmtT=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleTimeString('pt-BR',{timeZone:TZ,hour:'2-digit',minute:'2-digit'})};
const fmtDT=iso=>{const d=new Date(iso);if(isNaN(d))return '';return dkey(d)===hojeK()?'hoje, '+fmtT(iso):d.toLocaleString('pt-BR',{timeZone:TZ,day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})};
const fmtD=k=>k.slice(8,10)+'/'+k.slice(5,7);
const wd=k=>new Date(k+'T12:00:00Z').toLocaleDateString('pt-BR',{timeZone:'UTC',weekday:'short'}).replace('.','');
const link=(t,n)=>URL0+(t==='pr'?'/pull/':'/issues/')+num(n);

/* icons: authored 16px, 1.5 stroke */
const IC={
 iopen:'<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="6.25"/><circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none"/></svg>',
 idone:'<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6.25"/><path d="M5.3 8.2 7.2 10l3.5-3.8"/></svg>',
 inp:'<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="6.25"/><path d="M4 12 12 4"/></svg>',
 propen:'<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="4" cy="3.5" r="1.6"/><circle cx="4" cy="12.5" r="1.6"/><circle cx="12" cy="12.5" r="1.6"/><path d="M4 5.1v5.8M12 10.9V6.5a2 2 0 0 0-2-2H7.5M9 3 7.5 4.5 9 6"/></svg>',
 prdraft:'<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="4" cy="3.5" r="1.6"/><circle cx="4" cy="12.5" r="1.6"/><circle cx="12" cy="12.5" r="1.6"/><path d="M4 5.1v5.8M12 9v.3M12 6.2v.3M12 3.4v.3"/></svg>',
 prmerged:'<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="4" cy="3.5" r="1.6"/><circle cx="4" cy="12.5" r="1.6"/><circle cx="12" cy="9" r="1.6"/><path d="M4 5.1v5.8M4.4 5.2C5 7.6 7.4 9 10.4 9"/></svg>',
 prclosed:'<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="4" cy="3.5" r="1.6"/><circle cx="4" cy="12.5" r="1.6"/><circle cx="12" cy="12.5" r="1.6"/><path d="M4 5.1v5.8M10.2 3.2l3.6 3.6M13.8 3.2l-3.6 3.6"/></svg>',
 sync:'<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 6.5A5.6 5.6 0 0 0 3.3 4.6M2.5 9.5a5.6 5.6 0 0 0 10.2 1.9"/><path d="M3 2v3h3M13 14v-3h-3"/></svg>'};

let S=null,M=new Map();
const saiu=it=>!!it&&it.s!=='open';
const tipoDe=n=>PRS.has(n)?'pr':'issue';
function estado(it,n){
  const t=it?.t||tipoDe(n);
  if(!it)return{cls:'plain',ic:t==='pr'?IC.propen:IC.iopen,txt:'Sem dado'};
  if(it.s==='open')return it.d?{cls:'draft',ic:IC.prdraft,txt:'Rascunho'}:{cls:'open',ic:t==='pr'?IC.propen:IC.iopen,txt:'Aberto'};
  if(it.s==='merged')return{cls:'done',ic:IC.prmerged,txt:'Mergeado'};
  if(it.s==='done')return{cls:'done',ic:IC.idone,txt:'Concluída'};
  if(it.s==='np')return{cls:'np',ic:IC.inp,txt:'Não planejada'};
  return{cls:'np',ic:IC.prclosed,txt:'Fechado'};
}
const chip=(it,n,withNum)=>{const e=estado(it,n);return '<a class="st '+e.cls+'" href="'+link(it?.t||tipoDe(n),n)+'" target="_blank" rel="noopener">'+e.ic+(withNum?'#'+num(n)+' ':'')+esc(withNum?e.txt.toLowerCase():e.txt)+'</a>'};

function projetado(k){
  if(k<=DESDE)return SALDO0;
  if(PROJ[k]!=null)return PROJ[k];
  const ult=CRONO[CRONO.length-1][0];
  if(k>ult){let v=PROJ[ult],d=ult;while(d<k){d=addDay(d,1);if(util(d))v--}return Math.max(0,v)}
  let d=k;while(PROJ[d]==null&&d>DESDE)d=addDay(d,-1);return PROJ[d]??SALDO0;
}
function saldoEm(k){
  const lim=Math.min(new Date(k+'T23:59:59-03:00').getTime(),Date.now());
  let n=0;for(const it of S.itens){if(it.t!=='issue')continue;if(!(Date.parse(it.c)<=lim))continue;if(it.s==='open'||!(Date.parse(it.x)<=lim))n++}
  return n;
}
// depois do último dia do cronograma, a meta cai uma issue por dia útil até zerar
const ULT=CRONO[CRONO.length-1][0];
const ZERO=(()=>{let d=ULT,v=PROJ[ULT];while(v>0){d=addDay(d,1);if(util(d))v--}return d})();
// responsável do dia: o do cronograma, se houver; senão o revezamento por dia útil a partir de revezamento.inicio
const REV=P.revezamento;
function resp(k){
  const c=CRONO.find(x=>x[0]===k);if(c&&c[6])return c[6];
  if(!REV||!util(k))return '';
  if(k<REV.inicio)return REV.antes||'';
  let i=0;for(let d=REV.inicio;d<k;d=addDay(d,1))if(util(d))i++;
  return REV.ordem[i%REV.ordem.length];
}
const pill=l=>l?'<span class="who p'+(LOGINS.indexOf(l)+1)+'">'+esc(nome(l))+'</span>':'';
const quem=k=>pill(resp(k));
// dono do item: o responsavel do plano.json; senão, quem tem o primeiro dia do cronograma com o item
const DONO=new Map();
for(const i of P.itens){if(i.responsavel){DONO.set(i.n,i.responsavel);continue}const c=CRONO.find(x=>x[3].includes(i.n));if(c&&resp(c[0]))DONO.set(i.n,resp(c[0]))}
const dono=n=>DONO.get(n)||'';
const diaFeito=c=>c[4]==='algum'?c[3].some(n=>saiu(M.get(n))):c[3].every(n=>saiu(M.get(n)));

function calcula(){
  M=new Map(S.itens.map(i=>[i.n,i]));
  const feitos=[...BASE].filter(n=>saiu(M.get(n))).length;
  const ext=S.itens.filter(i=>!BASE.has(i.n)&&i.x&&i.x>=CORTE&&(i.s==='merged'||i.s==='done')).sort((a,b)=>String(b.x).localeCompare(String(a.x)));
  const novos=S.itens.filter(i=>!BASE.has(i.n)&&i.s==='open'&&i.c>=CORTE).sort((a,b)=>b.n-a.n);
  const hk=hojeK(),saldo=saldoEm(hk),proj=projetado(hk);
  return{feitos,ext,novos,saldo,proj,hk};
}

function render(){
  if(!S)return;
  const R=calcula();
  const dif=R.proj-R.saldo;
  const t=dif>0?(dif===1?'Uma issue':ext(dif,true).replace(/^./,c=>c.toUpperCase())+' issues')+' à frente da meta':dif<0?(-dif===1?'Uma issue':ext(-dif,true).replace(/^./,c=>c.toUpperCase())+' issues')+' atrás da meta':'No ritmo da meta';
  $('#manchete').textContent=t;
  const prox=PLANO.find(p=>p[0]!==''&&!saiu(M.get(p[2])));
  $('#resumo').innerHTML='Saldo de <b>'+R.saldo+'</b> issues abertas para uma meta de <b>'+R.proj+'</b> hoje. Do plano saíram <b>'+R.feitos+' de '+TOTAL+'</b> itens, e mais <b>'+R.ext.length+'</b> '+(R.ext.length===1?'extra':'extras')+' fora dele.'+(prox?' Próximo da fila: <b>#'+prox[2]+'</b>'+(dono(prox[2])?' ('+esc(nome(dono(prox[2])))+')':'')+'.':'')+(LOGINS.length?' Abertos por responsável: '+LOGINS.map(l=>esc(nome(l))+' <b>'+PLANO.filter(p=>dono(p[2])===l&&!saiu(M.get(p[2]))).length+'</b>').join(', ')+'.':'');
  ticks(R);hoje(R);fila();crono(R);fora(R);rail(R);draw();
  $('#c-fila').textContent=PLANO.filter(p=>!saiu(M.get(p[2]))).length;
  $('#c-crono').textContent=CRONO.filter(c=>!diaFeito(c)).length;
  $('#c-fora').textContent=R.ext.length+R.novos.length;
}

function ticks(R){
  let h='';
  for(const f of FASES){
    const xs=ORDEM.filter(o=>o[0]===f);
    h+='<div class="rg"><div class="tk">'+xs.map(([_,n])=>{const it=M.get(n);const c=!it?'':it.s==='np'?'out np':saiu(it)?'out':'';return '<a class="'+c+'" href="'+link(it?.t||tipoDe(n),n)+'" target="_blank" rel="noopener" title="#'+n+' '+esc(it?.ti||'')+' ('+estado(it,n).txt.toLowerCase()+')" aria-label="#'+n+', '+estado(it,n).txt.toLowerCase()+'"></a>'}).join('')+'</div><span class="nm">'+esc(f)+' '+xs.filter(o=>saiu(M.get(o[1]))).length+'/'+xs.length+'</span></div>';
  }
  if(R.ext.length){const ex=R.ext.slice().sort((a,b)=>a.n-b.n);h+='<div class="rg"><div class="tk">'+ex.map(i=>'<a class="ex" href="'+link(i.t,i.n)+'" target="_blank" rel="noopener" title="#'+i.n+' '+esc(i.ti)+'" aria-label="#'+i.n+', extra"></a>').join('')+'</div><span class="nm">Extras +'+ex.length+'</span></div>'}
  $('#ticks').innerHTML=h;
}

function hoje(R){
  let c=CRONO.find(x=>x[0]===R.hk),rot='Hoje';
  if(!c){c=CRONO.find(x=>x[0]>R.hk);rot=c?'Próximo dia de trabalho':''}
  const atras=CRONO.filter(x=>x[0]<R.hk&&!diaFeito(x));
  if(!c){$('#hoje').innerHTML='<div class="when">Cronograma de '+fmtD(CRONO[0][0])+' a '+fmtD(CRONO[CRONO.length-1][0])+'</div>'+(resp(R.hk)?'<div class="when"><span>Hoje</span>'+quem(R.hk)+'</div>':'')+'<h2>O cronograma acabou</h2><p class="note">Siga pela Fila: o próximo item aberto está no topo. A meta cai uma issue por dia útil até zerar em '+fmtD(ZERO)+', com o revezamento seguindo dia a dia.</p>';return}
  const feito=diaFeito(c);
  $('#hoje').innerHTML='<div class="when"><span>'+rot+', '+esc(wd(c[0]))+' '+fmtD(c[0])+'</span>'+quem(c[0])+(feito?'<span class="st done">'+IC.idone+'Feito'+(c[0]>R.hk?' antes do prazo':'')+'</span>':'')+'</div><h2>'+esc(c[1])+'</h2><p class="note">'+esc(c[2])+'</p><div class="chips">'+c[3].map(n=>chip(M.get(n),n,true)).join('')+'</div>'+
    (feito&&rot==='Hoje'?'':'')+
    (atras.length?'<div class="late-list">Atrasado: '+atras.map(x=>fmtD(x[0])+' ('+x[3].filter(n=>!saiu(M.get(n))).map(n=>'#'+n).join(', ')+')').join('; ')+'</div>':'');
}

const st={f:'abertos',p:'',q:''};
try{const s=localStorage.getItem('jsq-f');if(['abertos','todos','sairam'].includes(s))st.f=s;const p=localStorage.getItem('jsq-p');if(p===''||LOGINS.includes(p))st.p=p}catch(e){}
function fila(){
  const q=st.q;let h='',vis=0;
  for(const f of FASES){
    const xs=PLANO.filter(p=>p[1]===f);
    const ys=xs.filter(p=>{const it=M.get(p[2]);const s=saiu(it);if(st.f==='abertos'&&s)return false;if(st.f==='sairam'&&!s)return false;if(st.p&&dono(p[2])!==st.p)return false;return !q||('#'+p[2]+' '+p[3]+' '+nome(dono(p[2]))+' '+p[4]+' '+p[5]+' '+(it?.ti||'')).toLowerCase().includes(q)});
    if(!ys.length)continue;vis+=ys.length;
    h+='<tr class="grp"><td colspan="5">'+esc(f)+'<span>'+xs.filter(p=>saiu(M.get(p[2]))).length+' de '+xs.length+' saíram</span></td></tr>';
    h+=ys.map(p=>{const it=M.get(p[2]);const t=it?.t||tipoDe(p[2]);
      return '<tr class="'+(saiu(it)?'out':'')+'"><td class="o">'+p[0]+'</td><td class="n"><a href="'+link(t,p[2])+'" target="_blank" rel="noopener">#'+p[2]+'</a></td><td class="t"><div class="ti">'+esc(it?.ti||'(título aparece ao sincronizar)')+'</div><div class="nx">'+esc(p[5])+'</div><div class="tags">'+p[4].split('|').map(g=>'<span class="tag'+(g==='externo'?' ext':'')+'">'+esc(g)+'</span>').join('')+'</div></td><td class="a">'+(pill(dono(p[2]))||'<span class="nobody">sem responsável</span>')+'<div class="by">aberto por '+esc(p[3])+'</div></td><td class="s">'+chip(it,p[2],false)+'</td></tr>'}).join('');
  }
  const vazio=st.f==='abertos'&&!q?'Nada aberto na fila do plano. Todos os '+TOTAL+' itens saíram.':'Nenhum item da fila bate com esse filtro.';
  $('#tbFila tbody').innerHTML=vis?h:'<tr><td colspan="5"><div class="empty">'+esc(vazio)+'<br><button type="button" id="limpa">Mostrar todos</button></div></td></tr>';
  const lb=$('#limpa');if(lb)lb.addEventListener('click',()=>{st.f='todos';st.p='';st.q='';$('#q').value='';syncSeg();fila()});
}
function syncSeg(){document.querySelectorAll('.seg button[data-f]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===st.f)));document.querySelectorAll('.seg button[data-p]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p===st.p)));try{localStorage.setItem('jsq-f',st.f);localStorage.setItem('jsq-p',st.p)}catch(e){}}

function crono(R){
  $('#cronoNota').textContent='Depois de '+fmtD(ULT)+', a meta cai uma issue por dia útil e zera em '+fmtD(ZERO)+'.'+(REV?' O responsável alterna a cada dia útil entre '+REV.ordem.map(nome).join(' e ')+' a partir de '+fmtD(REV.inicio)+(REV.antes?'; antes disso, '+nome(REV.antes):'')+'.':'');
  $('#tbCrono tbody').innerHTML=CRONO.map(c=>{
    const ok=diaFeito(c),k=c[0];
    const s=ok?'<span class="st done">'+IC.idone+'Feito</span>':k<R.hk?'<span class="st late">Atrasado</span>':k===R.hk?'<span class="st open">Hoje</span>':'<span class="st plain">Previsto</span>';
    return '<tr class="'+(k===R.hk?'is-today':'')+'"><td class="d"><b>'+fmtD(k)+'</b><span>'+esc(wd(k))+'</span>'+quem(k)+'</td><td class="t"><div class="ti">'+esc(c[1])+'</div><div class="nx">'+esc(c[2])+'</div><div class="chips" style="margin-top:8px">'+c[3].map(n=>chip(M.get(n),n,true)).join('')+'</div></td><td class="a">'+c[5]+' issues</td><td class="s">'+s+'</td></tr>';
  }).join('');
}

function fora(R){
  const row=i=>{const e=estado(i,i.n);return '<a class="row" href="'+link(i.t,i.n)+'" target="_blank" rel="noopener"><span style="color:var(--'+(e.cls==='done'?'done':e.cls==='open'?'open':'gray')+')">'+e.ic+'</span><span class="num">#'+num(i.n)+'</span><span class="ti">'+esc(i.ti)+'</span><span class="when">'+(i.x?esc(e.txt.toLowerCase())+' '+esc(fmtDT(i.x)):'aberto '+esc(fmtDT(i.c)))+'</span></a>'};
  $('#exCt').textContent=R.ext.length;$('#nvCt').textContent=R.novos.length;
  $('#extras').innerHTML=R.ext.length?R.ext.map(row).join(''):'<div class="empty">Nenhum PR mergeado ou issue concluída fora do plano desde '+fmtD(DESDE)+'.</div>';
  $('#novos').innerHTML=R.novos.length?R.novos.map(row).join(''):'<div class="empty">Nada aberto depois do plano.</div>';
}

function rail(R){
  $('#saldo').textContent=R.saldo;
  const dif=R.proj-R.saldo;
  $('#saldoS').textContent='meta de hoje '+R.proj+(dif>0?', '+dif+' à frente':dif<0?', '+(-dif)+' atrás':', no ritmo');
  $('#plano').textContent=R.feitos;
  $('#planoT').textContent=P.titulo||'Plano';$('#planoS').textContent='de '+TOTAL+' itens saíram';
  $('#phases').innerHTML=FASES.map(f=>{const xs=ORDEM.filter(o=>o[0]===f);const d=xs.filter(o=>saiu(M.get(o[1]))).length;return '<div class="ph"><span>'+esc(f)+'</span><div class="bar2"><i style="width:'+(100*d/xs.length).toFixed(1)+'%"></i></div><em>'+d+'/'+xs.length+'</em></div>'}).join('');
  $('#extra').textContent=R.ext.length;
  const prs=R.ext.filter(i=>i.t==='pr').length,fx=R.ext.filter(i=>/^fix\b|^fix\(/i.test(i.ti)).length;
  $('#extraS').textContent=R.ext.length?pl(prs,'PR mergeado','PRs mergeados')+', '+fx+' com fix no título':'desde '+fmtD(DESDE);
  $('#exLink').innerHTML=R.ext.length?'<button type="button" id="verEx">Ver a lista em Fora do plano</button>':'Conta PRs mergeados e issues concluídas que não estavam no plano.';
  const v=$('#verEx');if(v)v.addEventListener('click',()=>{abre('fora');$('#t-fora').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
}

const svg=$('#chart');
function draw(){
  if(!S)return;
  const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
  const hk=hojeK();let fim=ZERO;if(hk>fim)fim=addDay(hk,2);
  const dias=[];for(let d=DESDE;d<=fim;d=addDay(d,1))dias.push(d);
  const real=dias.filter(d=>d<=hk).map(d=>saldoEm(d)),proj=dias.map(projetado);
  const all=[...real,...proj];let lo=Math.min(...all)-2,hi=Math.max(...all)+2;lo=Math.max(0,Math.floor(lo/2)*2);hi=Math.ceil(hi/2)*2;
  const L=26,R=6,T=8,B=22,pw=W-L-R,ph=H-T-B,n=dias.length;
  const cw=pw/n,x=i=>L+cw*i,y=v=>T+ph*(1-(v-lo)/(hi-lo));
  let g='';
  dias.forEach((d,i)=>{if(!util(d))g+='<rect x="'+x(i)+'" y="'+T+'" width="'+cw+'" height="'+ph+'" fill="var(--sunk)"/>'});
  for(let v=lo;v<=hi;v+=(hi-lo>12?4:2))g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="var(--line)"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="11" fill="var(--faint)">'+v+'</text>';
  const passo=Math.max(3,Math.ceil(n*34/pw));
  dias.forEach((d,i)=>{if(d===hk||(i%passo===0&&Math.abs(i-dias.indexOf(hk))>=passo))g+='<text x="'+(x(i)+cw/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="11" fill="'+(d===hk?'var(--ink)':'var(--faint)')+'"'+(d===hk?' font-weight="650"':'')+'>'+fmtD(d)+'</text>'});
  const step=arr=>arr.map((v,i)=>(i?'H'+x(i)+'V'+y(v):'M'+x(0)+','+y(v))).join('')+'H'+x(arr.length);
  g+='<path d="'+step(proj)+'" fill="none" stroke="var(--faint)" stroke-width="1.5" stroke-dasharray="4 4"/>';
  if(real.length){g+='<path d="'+step(real)+'" fill="none" stroke="var(--done)" stroke-width="2.5" stroke-linejoin="round"/>';const i=real.length-1;g+='<circle cx="'+(x(i)+cw)+'" cy="'+y(real[i])+'" r="4" fill="var(--done)" stroke="var(--surface)" stroke-width="2"/>'}
  const ih=dias.indexOf(hk);if(ih>=0)g+='<rect x="'+x(ih)+'" y="'+T+'" width="'+cw+'" height="'+ph+'" fill="none" stroke="var(--line2)" stroke-dasharray="2 3"/>';
  svg.innerHTML=g;
}
const ro=new ResizeObserver(draw);ro.observe(svg);

/* tabs */
const TABS=['fila','crono','fora'];
function abre(id,foco){TABS.forEach(t=>{const on=t===id;const b=$('#t-'+t);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$('#v-'+t).hidden=!on});if(foco)$('#t-'+id).focus();try{localStorage.setItem('jsq-tab',id)}catch(e){}}
TABS.forEach((t,i)=>{const b=$('#t-'+t);b.addEventListener('click',()=>abre(t));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();abre(TABS[(i+(e.key==='ArrowRight'?1:2))%3],true)}})});
try{const t=localStorage.getItem('jsq-tab');if(TABS.includes(t))abre(t)}catch(e){}
$('#segP').innerHTML='<button type="button" data-p="">Todos</button>'+LOGINS.map(l=>'<button type="button" data-p="'+esc(l)+'">'+esc(nome(l))+'</button>').join('');
if(!LOGINS.length)$('#segP').hidden=true;
syncSeg();
document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.f!=null)st.f=b.dataset.f;else st.p=b.dataset.p;syncSeg();fila()}));
let tq;$('#q').addEventListener('input',e=>{clearTimeout(tq);tq=setTimeout(()=>{st.q=e.target.value.trim().toLowerCase();fila()},120)});

/* dados */
const syncTxt=$('#syncTxt');
function aplica(snap,origem){
  if(!snap||!Array.isArray(snap.itens))return;
  if(S&&S.gerado_em&&snap.gerado_em&&snap.gerado_em<S.gerado_em)return;
  S={gerado_em:String(snap.gerado_em||''),itens:snap.itens.map(i=>({n:num(i.n),t:i.t==='pr'?'pr':'issue',s:String(i.s||''),ti:String(i.ti||''),au:String(i.au||''),c:String(i.c||''),x:i.x?String(i.x):'',d:!!i.d}))};
  const velho=Date.now()-Date.parse(S.gerado_em)>2*864e5;
  syncTxt.textContent=(origem==='gh'?'Sincronizado ':'Retrato de ')+fmtDT(S.gerado_em)+(velho&&origem!=='gh'?', desatualizado':'');
  render();
}
try{const c=JSON.parse(localStorage.getItem('jsq-snap')||'null');if(c)aplica(c,'cache')}catch(e){}

const acts=$('#acts'),erro=$('#erro');
const aviso=(html,err)=>{erro.innerHTML=html?'<div class="notice'+(err?' err':'')+'" role="'+(err?'alert':'status')+'">'+html+'</div>':''};
let rodando=false,ultimo=0;

// retrato gerado pelo GitHub Actions; serve de reserva se a API falhar
fetch('dados/retrato.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(s=>{if(s)aplica(s,'retrato')}).catch(()=>{});

function btnSync(on){const b=$('#btnAt');if(!b)return;b.disabled=on;b.innerHTML=on?'<span class="spin" aria-hidden="true"></span>Sincronizando':IC.sync+'Sincronizar'}
async function atualizar(){
  if(rodando)return;
  rodando=true;btnSync(true);aviso('');
  try{
    const snap=await coletar({repo:REPO,desde:DESDE});
    aplica(snap,'gh');ultimo=Date.now();
    try{localStorage.setItem('jsq-snap',JSON.stringify(snap))}catch(e){}
  }catch(e){
    const m=String(e.message||e);
    if(e.reset)aviso('A API do GitHub limita consultas sem login a 60 por hora. O quadro mostra o último retrato e libera de novo às '+esc(fmtT(e.reset*1000))+'.');
    else aviso('A sincronização falhou ('+esc(m.slice(0,200))+'). O quadro mostra o último retrato.',true);
  }finally{rodando=false;btnSync(false)}
}

acts.innerHTML='<button class="btn on-shell" id="btnAt" type="button"></button>';
btnSync(false);
$('#btnAt').addEventListener('click',atualizar);
atualizar();
const foco=()=>{if(document.visibilityState==='visible'&&Date.now()-ultimo>6e5)atualizar()};
document.addEventListener('visibilitychange',foco);window.addEventListener('focus',foco);

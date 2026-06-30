// ══════════════════════════════════════════════════════
//  LAYOUT DO REGISTRO
//
//  CABEÇALHO (3 bytes):
//    [0]    lápide  (1 byte)  0=vivo 1=excluído
//    [1..2] tamanho (2 bytes) comprimento do corpo
//  CORPO (fixo 73 + variável desc):
//    [0..3]   id        (4 bytes int32)
//    [4..53]  nome      (50 bytes string)
//    [54..63] codigo    (10 bytes string)
//    [64..67] data      (4 bytes int32 dias-epoch)
//    [68]     estado    (1 byte)
//    [69..72] userId    (4 bytes int32)
//    [73..]   descricao (variável ≤200 bytes)
// ══════════════════════════════════════════════════════
const HDR = 3;   // tamanho do cabeçalho
const CF  = 73;  // tamanho do corpo fixo

function buildCorpo(c){
  const d = enc.encode(c.desc||'').slice(0,200);
  const b = new Uint8Array(CF + d.length);
  let o=0;
  b.set(i32b(c.id),o);        o+=4;
  b.set(strBytes(c.nome,50),o);o+=50;
  b.set(strBytes(c.cod,10),o); o+=10;
  b.set(i32b(dateToI32(c.data)),o);o+=4;
  b[o]=c.estado&0xff;          o+=1;
  b.set(i32b(c.uid),o);        o+=4;
  b.set(d,o);
  return b;
}

function buildReg(c){
  const corpo=buildCorpo(c);
  const r=new Uint8Array(HDR+corpo.length);
  r[0]=0;
  r.set(i16b(corpo.length),1);
  r.set(corpo,HDR);
  return r;
}

function parseCorpo(b){
  let o=0;
  const id   =b2i32(b,o);o+=4;
  const nome =bytesStr(b,o,50);o+=50;
  const cod  =bytesStr(b,o,10);o+=10;
  const data =i32ToDate(b2i32(b,o));o+=4;
  const estado=b[o];o+=1;
  const uid  =b2i32(b,o);o+=4;
  const desc =dec.decode(b.slice(o));
  return{id,nome,cod,data,estado,uid,desc};
}

// ══════════════════════════════════════════════════════
//  STORAGE  (vetor de bytes no localStorage)
// ══════════════════════════════════════════════════════
const LS_ARQ  = 'tp4_arq';
const LS_META = 'tp4_meta';

function load(){
  const r=localStorage.getItem(LS_ARQ);
  return r?new Uint8Array(JSON.parse(r)):new Uint8Array(0);
}
function save(a){localStorage.setItem(LS_ARQ,JSON.stringify(Array.from(a)))}
function nextId(){const n=parseInt(localStorage.getItem(LS_META)||'0')+1;localStorage.setItem(LS_META,String(n));return n}

// percorre o arquivo e retorna lista de registros
function scanAll(){
  const a=load(); const rs=[];let p=0;
  while(p+HDR<=a.length){
    const lap=a[p];
    const tam=b2i16(a,p+1);
    if(tam<=0||p+HDR+tam>a.length)break;
    const corpo=a.slice(p+HDR,p+HDR+tam);
    rs.push({off:p,lap,tam,c:parseCorpo(corpo)});
    p+=HDR+tam;
  }
  return rs;
}

// ── operações no vetor de bytes ──

function cruIncluir(obj){
  obj.id=nextId();
  const reg=buildReg(obj);
  const a=load();
  const n=new Uint8Array(a.length+reg.length);
  n.set(a);n.set(reg,a.length);
  save(n);
  return obj.id;
}

function cruAlterar(id,obj){
  const a=load();
  const rs=scanAll();
  const r=rs.find(x=>x.lap===0&&x.c.id===id);
  if(!r)return false;
  obj.id=id;
  const novoCorpo=buildCorpo(obj);
  const novoTam=novoCorpo.length;
  const oldLen=HDR+r.tam;
  const newLen=HDR+novoTam;
  const n=new Uint8Array(a.length-oldLen+newLen);
  n.set(a.slice(0,r.off));
  n[r.off]=0;
  n.set(i16b(novoTam),r.off+1);
  n.set(novoCorpo,r.off+HDR);
  n.set(a.slice(r.off+oldLen),r.off+newLen);
  save(n);
  return true;
}

function cruExcluir(id){
  const a=load();
  const r=scanAll().find(x=>x.lap===0&&x.c.id===id);
  if(!r)return false;
  a[r.off]=1; // marca lápide
  save(a);
  return true;
}

function cruBuscarId(id){return scanAll().find(x=>x.lap===0&&x.c.id===id)||null}
function cruBuscarNome(q){const l=q.toLowerCase();return scanAll().filter(x=>x.lap===0&&x.c.nome.toLowerCase().includes(l))}

// ══════════════════════════════════════════════════════
//  UI
// ══════════════════════════════════════════════════════
let selId=null;

// notificação
function notif(msg,tipo='ok'){
  const el=document.getElementById('notif');
  el.textContent=msg;el.className='show '+tipo;
  clearTimeout(el._t);el._t=setTimeout(()=>el.className='',3200);
}

// leitura/escrita do formulário
function formRead(){
  return{
    id:    parseInt(document.getElementById('fId').value)||0,
    nome:  document.getElementById('fNome').value.trim(),
    cod:   document.getElementById('fCodigo').value.trim(),
    data:  document.getElementById('fData').value,
    estado:parseInt(document.getElementById('fEstado').value),
    uid:   1,
    desc:  document.getElementById('fDesc').value.trim(),
  };
}

function formWrite(c){
  document.getElementById('fId').value     =c.id;
  document.getElementById('fNome').value   =c.nome;
  document.getElementById('fCodigo').value =c.cod;
  document.getElementById('fData').value   =c.data;
  document.getElementById('fEstado').value =String(c.estado);
  document.getElementById('fDesc').value   =c.desc;
}

function opLimpar(){
  selId=null;
  document.getElementById('fId').value='';
  document.getElementById('fNome').value='';
  document.getElementById('fCodigo').value=nanoId();
  document.getElementById('fData').value='';
  document.getElementById('fEstado').value='0';
  document.getElementById('fDesc').value='';
  document.getElementById('sInput').value='';
  renderAll();
}

function opIncluir(){
  const f=formRead();
  if(!f.nome){notif('Informe o nome do curso.','err');return}
  if(!f.data){notif('Informe a data de início.','err');return}
  if(!f.cod||f.cod.length!==10)f.cod=nanoId();
  const id=cruIncluir(f);
  selId=id;
  notif('Curso #'+id+' incluído com sucesso.');
  renderAll();
  const rec=cruBuscarId(id);
  if(rec)formWrite(rec.c);
}

function opAlterar(){
  if(!selId){notif('Selecione um curso na lista.','err');return}
  const f=formRead();
  if(!f.nome){notif('Informe o nome.','err');return}
  if(!f.data){notif('Informe a data.','err');return}
  if(cruAlterar(selId,f)){
    notif('Curso #'+selId+' alterado.');
    renderAll();
  }else{notif('Registro não encontrado.','err')}
}

function opExcluir(){
  if(!selId){notif('Selecione um curso na lista.','err');return}
  if(!confirm('Excluir curso #'+selId+'?\n(A lápide será marcada — bytes permanecem no arquivo.)')){return}
  if(cruExcluir(selId)){
    notif('Curso #'+selId+' excluído (lápide=1).');
    opLimpar();
  }else{notif('Registro não encontrado.','err')}
}

function opBuscar(){
  const q=document.getElementById('sInput').value.trim();
  if(!q){notif('Digite algo para buscar.','err');return}
  const res=cruBuscarNome(q);
  if(!res.length){notif('Nenhum resultado.','err');renderLista();return}
  selId=res[0].c.id;
  formWrite(res[0].c);
  notif(res.length+' resultado(s). Mostrando #'+selId+'.');
  renderAll();
}

// ── lista de registros ──
const BADGES=['bg0','bg1','bg2','bg3'];
const BLABELS=['Ativo','Encerrado','Concluído','Cancelado'];

function renderLista(){
  const el=document.getElementById('rlist');
  const q=document.getElementById('sInput').value.toLowerCase();
  const rs=scanAll().filter(r=>r.lap===0&&(!q||r.c.nome.toLowerCase().includes(q)));
  if(!rs.length){el.innerHTML='<div class="empty">Nenhum curso encontrado.</div>';return}
  el.innerHTML=rs.map(r=>{
    const c=r.c;
    const act=selId===c.id?' active':'';
    const bc=BADGES[c.estado]||'bg0';
    const bl=BLABELS[c.estado]||'?';
    return`<div class="ritem${act}" onclick="selecionar(${c.id})">
      <div>
        <div class="rname">${esc(c.nome)}</div>
        <div class="rmeta">ID ${c.id} · ${esc(c.cod)} · ${c.data||'—'} · user#${c.uid}</div>
      </div>
      <span class="badge ${bc}">${bl}</span>
    </div>`;
  }).join('');
}

function selecionar(id){
  selId=id;
  const r=cruBuscarId(id);
  if(r)formWrite(r.c);
  renderLista();
  renderBytes();
}

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

// ── visualizador de bytes ──
function buildMapa(){
  const mapa={};
  const a=load();let p=0;
  while(p+HDR<=a.length){
    const lap=a[p];
    const tam=b2i16(a,p+1);
    if(tam<=0||p+HDR+tam>a.length)break;
    const dead=lap===1;
    mapa[p]  ={f:'lapide',dead};
    mapa[p+1]={f:'tamanho',dead};
    mapa[p+2]={f:'tamanho',dead};
    const b=p+HDR;
    for(let i=0;i<4;i++) mapa[b+i]   ={f:'id',dead};
    for(let i=0;i<50;i++)mapa[b+4+i] ={f:'nome',dead};
    for(let i=0;i<10;i++)mapa[b+54+i]={f:'codigo',dead};
    for(let i=0;i<4;i++) mapa[b+64+i]={f:'data',dead};
    mapa[b+68]={f:'estado',dead};
    for(let i=0;i<4;i++) mapa[b+69+i]={f:'useridFk',dead};
    for(let i=CF;i<tam;i++)mapa[b+i]={f:'descricao',dead};
    p+=HDR+tam;
  }
  return mapa;
}

function offDeSelId(){
  if(selId===null)return null;
  const rs=scanAll();
  const r=rs.find(x=>x.c.id===selId);
  return r?{start:r.off,end:r.off+HDR+r.tam-1}:null;
}

const FLABELS={lapide:'lápide',tamanho:'tamanho',id:'id',nome:'nome',codigo:'código',data:'data início',estado:'estado',useridFk:'userId (FK)',descricao:'descrição',unknown:'?'};

function renderBytes(){
  const a=load();
  const view=document.getElementById('bview');
  const stats=document.getElementById('bstats');
  if(!a.length){
    view.innerHTML='<div class="empty" style="margin-top:40px">Arquivo vazio — inclua um curso para visualizar os bytes.</div>';
    stats.innerHTML='';return;
  }
  const mapa=buildMapa();
  const all=scanAll();
  const vivos=all.filter(x=>x.lap===0).length;
  const excl=all.length-vivos;
  stats.innerHTML=`<div class="stat">Total: <strong>${a.length} bytes</strong></div>
    <div class="stat">Vivos: <strong>${vivos}</strong></div>
    <div class="stat">Excluídos: <strong>${excl}</strong></div>
    <div class="stat">Registros: <strong>${all.length}</strong></div>`;

  const sel=offDeSelId();
  const COLS=32;
  let h='<div class="bgrid">';
  for(let row=0;row*COLS<a.length;row++){
    const st=row*COLS;
    const addr=st.toString(16).padStart(4,'0').toUpperCase();
    h+=`<div class="brow"><span class="baddr">${addr}</span><div class="bhex">`;
    for(let c=0;c<COLS;c++){
      const o=st+c;if(o>=a.length)break;
      const by=a[o];
      const inf=mapa[o]||{f:'unknown',dead:false};
      const fc=inf.dead&&inf.f!=='lapide'?'fc-lapide dead':(inf.dead?'fc-lapide dead':'fc-'+inf.f);
      const isSel=sel&&o>=sel.start&&o<=sel.end?' sel':'';
      const hex=by.toString(16).padStart(2,'0').toUpperCase();
      h+=`<span class="bc ${fc}${isSel}" data-o="${o}" data-b="${by}" data-f="${inf.f}" onmouseenter="showTip(event,${o},${by},'${inf.f}')" onmouseleave="hideTip()">${hex}</span>`;
    }
    h+='</div></div>';
  }
  h+='</div>';
  view.innerHTML=h;
}

function showTip(e,o,b,f){
  const t=document.getElementById('tip');
  const ch=b>=32&&b<127?String.fromCharCode(b):'.';
  const fl=FLABELS[f]||f;
  t.innerHTML=`<span style="color:var(--muted)">offset</span> 0x${o.toString(16).toUpperCase().padStart(4,'0')} (${o})<br><span style="color:var(--muted)">valor </span> 0x${b.toString(16).toUpperCase().padStart(2,'0')} = ${b} '${ch}'<br><span style="color:var(--muted)">campo </span> ${fl}`;
  t.style.display='block';
  t.style.left=(e.clientX+14)+'px';
  t.style.top=(e.clientY-10)+'px';
}
document.addEventListener('mousemove',e=>{
  const t=document.getElementById('tip');
  if(t.style.display==='block'){t.style.left=(e.clientX+14)+'px';t.style.top=(e.clientY-10)+'px'}
});
function hideTip(){document.getElementById('tip').style.display='none'}

function renderAll(){renderLista();renderBytes()}

// ── init ──
document.getElementById('fCodigo').value=nanoId();
renderAll();

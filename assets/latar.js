/* Tani Scan — latar "sengkedan". Hanya MENGAMATI proses; argumen & hasil fungsi asli diteruskan utuh. */
(()=>{
'use strict';
/* Ubah ke false untuk proses yang termasuk fitur utama Anda */
const PANTAU={analisis:true,data:true,cuaca:true,ekspor:true};
const WARNA={analisis:[23,115,90],data:[55,112,120],cuaca:[47,127,158],ekspor:[143,91,11]};

const root=document.documentElement,gelapOS=matchMedia('(prefers-color-scheme:dark)'),
      diam=matchMedia('(prefers-reduced-motion:reduce)');
const cv=document.createElement('canvas'),g=cv.getContext('2d');
cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
document.body.prepend(cv);
const pil=document.createElement('div');
pil.className='proses';pil.setAttribute('role','status');pil.innerHTML='<i></i><span></span>';
document.body.append(pil);

const aktif=new Map();
let id=0,energi=0,fase=0,riak=-1,lalu=0,warna=[23,115,90],tujuan=warna,W=0,H=0,sembunyi;

function segarkan(){
  const t=[...aktif.values()].pop();
  root.classList.toggle('sibuk',!!t);
  if(!t)return;
  clearTimeout(sembunyi);
  tujuan=WARNA[t.jenis];
  pil.style.setProperty('--warna','rgb('+tujuan+')');
  pil.lastChild.textContent=t.label+(aktif.size>1?' (+'+(aktif.size-1)+')':'');
  pil.classList.add('tampil');pil.classList.remove('selesai');
}
/* mulai() mengembalikan fungsi selesai(). tunda: proses super singkat tidak ditampilkan */
function mulai(jenis,label,{min=1200,tunda=0}={}){
  if(!PANTAU[jenis])return()=>{};
  const k=++id;let t0=0,beres=false;
  const tampil=()=>{t0=performance.now();aktif.set(k,{jenis,label});segarkan();gambar()};
  const tm=tunda?setTimeout(tampil,tunda):(tampil(),0);
  const jaga=setTimeout(()=>selesai(),30000);
  function selesai(){
    if(beres)return;beres=true;clearTimeout(tm);clearTimeout(jaga);
    if(!t0)return;
    setTimeout(()=>{
      aktif.delete(k);segarkan();
      if(!aktif.size){
        riak=0;pil.classList.add('selesai');pil.lastChild.textContent='Proses berakhir';
        sembunyi=setTimeout(()=>pil.classList.remove('tampil'),1400);
      }
      gambar();
    },Math.max(0,min-(performance.now()-t0)));
  }
  return selesai;
}

/* ---- pemicu ---- */
if(typeof api==='function'){
  const asli=api;
  const LABEL={login:'Memeriksa akun',register:'Membuat akun',save:'Menyimpan hasil pindai',list:'Memuat riwayat'};
  api=function(u,d){
    const a=d&&d.action,p=asli.apply(this,arguments);
    if(LABEL[a]){const s=mulai('data',LABEL[a],a==='list'?{tunda:200,min:700}:{});Promise.resolve(p).then(s,s)}
    return p;
  };
}
/* selesai saat elemen yang diisi/diubah aplikasi benar-benar berubah */
function tunggu(el,opsi,cek,s){
  const m=new MutationObserver(()=>{if(cek()){m.disconnect();s()}});
  m.observe(el,opsi);
}
if(typeof analyze==='function'){
  const asli=analyze;
  analyze=function(b){
    const r=asli.apply(this,arguments);
    if(b.classList.contains('is-loading'))
      tunggu(b,{attributes:true,attributeFilter:['class']},()=>!b.classList.contains('is-loading'),mulai('analisis','Menganalisis daun'));
    return r;
  };
}
const wx=document.getElementById('wx');
const pantauCuaca=()=>tunggu(wx,{childList:true},()=>true,mulai('cuaca','Mengambil cuaca lokal'));
if(wx&&typeof cuaca==='function'){
  const asli=cuaca;
  cuaca=function(){pantauCuaca();return asli.apply(this,arguments)};
}
if(typeof csv==='function'){
  const asli=csv;
  csv=function(){const r=asli.apply(this,arguments);mulai('ekspor','Menyiapkan CSV')();return r};
}

/* ---- tema ---- */
function mode(){
  const m=root.dataset.theme||(gelapOS.matches?'dark':'light');
  if(root.dataset.mode!==m)root.dataset.mode=m;
  gambar();
}
/* ---- gambar ---- */
function ukur(){
  const d=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;
  cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);gambar();
}
const garisY=(x,i)=>i*68-20+Math.sin(x*.0042+i*.5+fase)*24+Math.sin(x*.0105-i*.35+fase*.6)*9;
function jalur(i,a,b){
  g.beginPath();
  for(let x=a;x<=b+18;x+=18)g.lineTo(x,garisY(x,i));
  g.stroke();
}
function gambar(){
  if(!W)return;
  const gelap=root.dataset.mode==='dark',e=diam.matches?(aktif.size?1:0):energi;
  if(diam.matches)warna=tujuan;
  const c=(gelap?warna.map(v=>v+(255-v)*.4):warna).map(Math.round).join(',');
  g.clearRect(0,0,W,H);g.lineCap='round';
  for(let i=0,n=Math.ceil(H/68)+2;i<n;i++){
    g.lineWidth=1;g.strokeStyle='rgba('+c+','+(.09+.09*e)+')';jalur(i,0,W);
    if(e<.02||diam.matches)continue;
    /* aliran air: ekor pudar, kepala terang */
    const x=((fase*(240+i%3*70)+i*397)%(W+360))-180;
    g.lineWidth=2.4;
    for(let k=0;k<4;k++){g.strokeStyle='rgba('+c+','+(e*(.08+k*.09))+')';jalur(i,x+k*30,x+k*30+30)}
  }
  if(riak>=0&&!diam.matches){
    g.lineWidth=2;g.strokeStyle='rgba('+c+','+.28*(1-riak)+')';
    g.beginPath();g.arc(60,H-40,riak*Math.hypot(W,H),0,7);g.stroke();
  }
}
function putar(t){
  requestAnimationFrame(putar);
  if(diam.matches)return;
  const sibuk=aktif.size>0;
  if(!sibuk&&energi<.02&&riak<0&&t-lalu<80)return; /* diam: ~12 fps */
  const dt=Math.min((t-lalu)/1000||0,.1);lalu=t;
  energi+=((sibuk?1:0)-energi)*(1-Math.exp(-dt*3));
  fase+=dt*(.04+.55*energi);
  warna=warna.map((v,i)=>v+(tujuan[i]-v)*Math.min(1,dt*5));
  if(riak>=0){riak+=dt*.8;if(riak>1)riak=-1}
  gambar();
}
new MutationObserver(mode).observe(root,{attributes:true,attributeFilter:['data-theme']});
gelapOS.addEventListener('change',mode);diam.addEventListener('change',gambar);
addEventListener('resize',ukur);
mode();ukur();requestAnimationFrame(putar);
/* cuaca bisa sudah berjalan sebelum skrip ini dimuat */
if(wx&&wx.textContent.startsWith('Mengambil')&&wx.offsetParent)pantauCuaca();

window.TaniLatar={mulai,uji(j='analisis'){const s=mulai(j,'Uji animasi latar');setTimeout(s,4000)}};
})();

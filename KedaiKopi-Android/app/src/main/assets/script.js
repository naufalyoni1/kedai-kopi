const $=s=>document.querySelector(s);
const rp=n=>'Rp'+Number(n).toLocaleString('id-ID');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

const DEFAULT_MENU=[
{id:1,n:'Kopi Mocha',c:'Latte',d:'Espresso, cokelat & susu',p:32000,r:4.8,col:'#6b3f26'},
{id:2,n:'Flat White',c:'Latte',d:'Espresso dengan susu mikro',p:30000,r:4.7,col:'#7a4a2e'},
{id:3,n:'Cappuccino',c:'Cappuccino',d:'Espresso, susu & busa tebal',p:28000,r:4.9,col:'#5a3320'},
{id:4,n:'Cappuccino Karamel',c:'Cappuccino',d:'Cappuccino dengan saus karamel manis',p:33000,r:4.6,col:'#8a5530'},
{id:5,n:'Macchiato',c:'Macchiato',d:'Espresso dengan sedikit busa susu',p:26000,r:4.5,col:'#4a2a18'},
{id:6,n:'Macchiato Karamel',c:'Macchiato',d:'Vanila, susu & karamel',p:34000,r:4.8,col:'#7d4b2a'},
{id:7,n:'Americano',c:'Americano',d:'Espresso dengan air panas',p:22000,r:4.4,col:'#2f1a10'},
{id:8,n:'Americano Dingin',c:'Americano',d:'Segar dengan es batu',p:24000,r:4.5,col:'#3a2114'}];
const SEED_ORDERS=[
{id:1001,nama:'Rina',ringkas:'2× Cappuccino',total:56000,status:'Selesai',tgl:'28/11/2026'},
{id:1002,nama:'Dimas',ringkas:'1× Kopi Mocha, 1× Americano Dingin',total:56000,status:'Diproses',tgl:'29/11/2026'},
{id:1003,nama:'Sari',ringkas:'1× Flat White',total:30000,status:'Selesai',tgl:'29/11/2026'}];
const CATS=['Semua','Cappuccino','Macchiato','Latte','Americano'];

let MENU=load('kk_menu',DEFAULT_MENU);
let orders=load('kk_orders',SEED_ORDERS);
let profile=load('kk_profile',{nama:'Pelanggan',email:'pelanggan@email.com',telp:'',alamat:''});
let cat='Semua',cart={};

/* ---------- Menu pelanggan ---------- */
function renderChips(){
 $('#chips').innerHTML=CATS.map(c=>`<button class="chip ${c===cat?'on':''}" data-c="${c}">${c}</button>`).join('');
}
function renderMenu(){
 const list=MENU.filter(m=>cat==='Semua'||m.c===cat);
 $('#grid').innerHTML=list.map(m=>`<article class="card">
 <div class="thumb"><span class="rate">⭐ ${m.r}</span><svg viewBox="0 0 220 200" style="--coffee:${m.col}"><use href="#cup"/></svg></div>
 <h3>${esc(m.n)}</h3><small>${esc(m.d)}</small>
 <div class="row"><span class="price">${rp(m.p)}</span><button class="add" data-id="${m.id}" aria-label="Tambah ${esc(m.n)}">+</button></div></article>`).join('')||'<p class="sub">Belum ada menu di kategori ini.</p>';
}

/* ---------- Keranjang ---------- */
function renderCart(){
 Object.keys(cart).forEach(id=>{if(!MENU.some(m=>m.id==id))delete cart[id]});
 const ids=Object.keys(cart);
 let total=0,count=0;
 $('#items').innerHTML=ids.length?ids.map(id=>{
  const m=MENU.find(x=>x.id==id),q=cart[id];total+=m.p*q;count+=q;
  return `<div class="ci"><div><b>${esc(m.n)}</b><br><small>${rp(m.p)}</small></div>
  <div class="qty"><button data-m="${id}">−</button><span>${q}</span><button data-p="${id}">+</button></div></div>`}).join('')
  :'<p style="color:var(--muted)">Keranjang masih kosong.</p>';
 $('#total').textContent=rp(total);
 $('#count').textContent=count;
}
$('#chips').onclick=e=>{const c=e.target.dataset.c;if(c){cat=c;renderChips();renderMenu()}};
$('#grid').onclick=e=>{const id=e.target.dataset.id;if(id){cart[id]=(cart[id]||0)+1;renderCart()}};
$('#items').onclick=e=>{
 const m=e.target.dataset.m,p=e.target.dataset.p;
 if(p)cart[p]++;
 if(m){cart[m]--;if(cart[m]<=0)delete cart[m]}
 renderCart();
};
$('#cartBtn').onclick=()=>$('#panel').classList.add('open');
$('#close').onclick=()=>$('#panel').classList.remove('open');
$('#checkout').onclick=()=>{
 const ids=Object.keys(cart);
 if(!ids.length){alert('Keranjang masih kosong.');return}
 let total=0;
 const ringkas=ids.map(id=>{const m=MENU.find(x=>x.id==id);total+=m.p*cart[id];return cart[id]+'× '+m.n}).join(', ');
 orders.unshift({id:Math.max(1000,...orders.map(o=>o.id))+1,nama:profile.nama,ringkas,total,status:'Diproses',tgl:new Date().toLocaleDateString('id-ID'),mine:true});
 save('kk_orders',orders);
 alert('Terima kasih! Pesanan Anda sedang diproses.');
 cart={};renderCart();$('#panel').classList.remove('open');
};

/* ---------- Drawer (garis tiga) ---------- */
const closeDrawer=()=>$('#drawer').classList.remove('open');
$('#burger').onclick=()=>$('#drawer').classList.add('open');
$('#dClose').onclick=closeDrawer;
$('#drawer').onclick=e=>{if(e.target.closest('a'))closeDrawer()};

/* ---------- Profil ---------- */
function renderProfil(){
 $('#pAvatar').textContent=(profile.nama||'?').trim().charAt(0).toUpperCase();
 $('#pNama').textContent=profile.nama;
 $('#pEmail').textContent=profile.email;
 $('#pnama').value=profile.nama;$('#pemail').value=profile.email;
 $('#ptelp').value=profile.telp;$('#palamat').value=profile.alamat;
 const mine=orders.filter(o=>o.mine);
 $('#pOrders').innerHTML=mine.length?mine.map(o=>`<div class="oh"><div><b>#${o.id}</b> · ${esc(o.tgl)}<br><small>${esc(o.ringkas)}</small></div><div style="text-align:right"><b>${rp(o.total)}</b><br><span class="st">${o.status}</span></div></div>`).join('')
  :'<p style="color:var(--muted)">Belum ada pesanan. Yuk pesan kopi favoritmu!</p>';
}
$('#pForm').onsubmit=e=>{
 e.preventDefault();
 profile={nama:$('#pnama').value.trim(),email:$('#pemail').value.trim(),telp:$('#ptelp').value.trim(),alamat:$('#palamat').value.trim()};
 save('kk_profile',profile);renderProfil();
 $('#pnote').textContent='Data berhasil disimpan.';
};

/* ---------- Dashboard Admin ---------- */
let aTab='ringkasan';
const isAdmin=()=>{try{return sessionStorage.getItem('kk_admin')==='1'}catch(e){return false}};
const setAdmin=v=>{try{v?sessionStorage.setItem('kk_admin','1'):sessionStorage.removeItem('kk_admin')}catch(e){}};

function renderAdmin(){
 const on=isAdmin();
 $('#aLogin').hidden=on;$('#aDash').hidden=!on;
 if(!on)return;
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===aTab));
 document.querySelectorAll('[data-pane]').forEach(p=>{p.hidden=p.dataset.pane!==aTab});

 const sum=orders.filter(o=>o.status!=='Dibatalkan').reduce((a,o)=>a+o.total,0);
 $('#aStats').innerHTML=[['Total Pesanan',orders.length],['Pendapatan',rp(sum)],['Sedang Diproses',orders.filter(o=>o.status==='Diproses').length],['Jumlah Menu',MENU.length]]
  .map(([l,v])=>`<div class="pcard stat"><small>${l}</small><b>${v}</b></div>`).join('');

 const qty={};
 orders.filter(o=>o.status!=='Dibatalkan').forEach(o=>o.ringkas.split(', ').forEach(s=>{
  const m=s.match(/^(\d+)× (.+)$/);if(m)qty[m[2]]=(qty[m[2]]||0)+Number(m[1]);
 }));
 const top=Object.entries(qty).sort((x,y)=>y[1]-x[1]).slice(0,5),max=top.length?top[0][1]:1;
 $('#aTop').innerHTML=top.length?top.map(([n,q])=>`<div class="bar"><span>${esc(n)}</span><div><i style="width:${q/max*100}%"></i></div><b>${q}</b></div>`).join('')
  :'<p style="color:var(--muted)">Belum ada data penjualan.</p>';

 $('#aOrders').innerHTML='<tr><th>No</th><th>Tanggal</th><th>Pelanggan</th><th>Pesanan</th><th>Total</th><th>Status</th></tr>'+orders.map(o=>
  `<tr><td>#${o.id}</td><td>${esc(o.tgl)}</td><td>${esc(o.nama)}</td><td>${esc(o.ringkas)}</td><td>${rp(o.total)}</td>
  <td><select data-o="${o.id}">${['Diproses','Selesai','Dibatalkan'].map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('');

 $('#mkat').innerHTML=CATS.slice(1).map(c=>`<option>${c}</option>`).join('');
 $('#aMenu').innerHTML='<tr><th>Menu</th><th>Kategori</th><th>Harga</th><th>Aksi</th></tr>'+MENU.map(m=>
  `<tr><td>${esc(m.n)}</td><td>${m.c}</td><td>${rp(m.p)}</td>
  <td><button class="mini" data-edit="${m.id}">Ubah Harga</button><button class="mini del" data-del="${m.id}">Hapus</button></td></tr>`).join('');
}
$('#lForm').onsubmit=e=>{
 e.preventDefault();
 if($('#luser').value.trim()==='admin'&&$('#lpass').value==='admin123'){
  setAdmin(true);aTab='ringkasan';$('#lnote').textContent='';e.target.reset();renderAdmin();
 }else $('#lnote').textContent='Username atau kata sandi salah.';
};
$('#aDash').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='logout'){setAdmin(false);renderAdmin();return}
 if(b.dataset.tab){aTab=b.dataset.tab;renderAdmin()}
};
$('#aOrders').onchange=e=>{
 const id=e.target.dataset.o;
 if(id){orders.find(o=>o.id==id).status=e.target.value;save('kk_orders',orders);renderAdmin()}
};
$('#aMenu').onclick=e=>{
 const ed=e.target.dataset.edit,del=e.target.dataset.del;
 if(ed){
  const m=MENU.find(x=>x.id==ed);
  const v=parseInt(prompt('Harga baru untuk '+m.n+' (Rp):',m.p),10);
  if(v>0){m.p=v}
 }
 if(del&&confirm('Hapus menu ini?')){MENU=MENU.filter(x=>x.id!=del)}
 if(ed||del){save('kk_menu',MENU);renderAdmin();renderMenu();renderCart()}
};
$('#mForm').onsubmit=e=>{
 e.preventDefault();
 MENU.push({id:Math.max(0,...MENU.map(m=>m.id))+1,n:$('#mnama').value.trim(),c:$('#mkat').value,d:$('#mdesk').value.trim(),p:parseInt($('#mharga').value,10),r:4.5,col:'#6b3f26'});
 save('kk_menu',MENU);e.target.reset();renderAdmin();renderMenu();
};

/* ---------- Navigasi halaman (hash) ---------- */
function route(){
 const h=location.hash.slice(1);
 const v=h==='profil'?'Profil':h==='admin'?'Admin':'Home';
 ['Home','Profil','Admin'].forEach(n=>{$('#view'+n).hidden=n!==v});
 if(v==='Profil')renderProfil();
 if(v==='Admin')renderAdmin();
 if(v==='Home'){const el=h&&document.getElementById(h);if(el)el.scrollIntoView();else if(h)scrollTo(0,0)}
 else scrollTo(0,0);
}
addEventListener('hashchange',route);

/* ---------- Lainnya ---------- */
$('#form').onsubmit=e=>{e.preventDefault();$('#note').textContent='Terima kasih, '+$('#nama').value+'! Pesan Anda sudah terkirim.';e.target.reset()};
$('#theme').onclick=()=>{
 const r=document.documentElement;
 const dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
 r.dataset.theme=dark?'light':'dark';
};
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
renderChips();renderMenu();renderCart();route();

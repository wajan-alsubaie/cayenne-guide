{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const items=F.map(([id,photo,x,y,order,manual,name,what,why,how,tip,draw])=>({id,photo,x,y,order,manual,name,what,why,how,tip,draw}));
const by=id=>items.find(i=>i.id===id);
const tag=i=>i.order?'<small class="o">صُمم خصيصًا لي طيف</small>':'<small>قياسي</small>';
let queue=items,cur=0,shown='';

// الشريط العلوي والقائمة
const bar=()=>$('#bar').classList.toggle('on',scrollY>innerHeight-90);
addEventListener('scroll',bar,{passive:true});bar();
$$('.gd').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();$('#guide').showModal();$('#guide').scrollTop=0}));
$('#guide').onclick=e=>{if(e.target.id==='guide'||e.target.id==='gx')$('#guide').close()};
$('#mb').onclick=()=>$('#menu').showModal();
$('#menu').onclick=e=>{if(e.target.id!=='menu'&&!e.target.closest('a,button'))return;$('#menu').close()};

// الصور والنقاط
function view(k){
  const l=items.filter(i=>i.photo===k&&!HIDDEN.includes(i.id));
  $('#pic').innerHTML=`<img src="img/${k}.jpg" width="716" height="404" alt="${PHOTOS[k][1]}">`+l.map((i,n)=>`<button class="dot" data-id="${i.id}" style="left:${i.x}%;top:${Math.max(i.y,7)}%" aria-label="${i.name}"><i>${n+1}</i></button>`).join('');
  $('#list').innerHTML=l.map((i,n)=>`<button class="row" data-id="${i.id}"><b>${n+1}</b><span>${i.name}</span>${tag(i)}</button>`).join('');
  $$('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));
}
$('#views').innerHTML=Object.entries(PHOTOS).map(([k,v])=>`<button data-v="${k}">${v[0]}</button>`).join('');
$('#views').onclick=e=>{const b=e.target.closest('[data-v]');if(b)view(b.dataset.v)};
view('front');

// البحث والتصفية
const plain=s=>s.toLowerCase().replace(/[\u064B-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
let f='';
function grid(){
  const q=plain($('#q').value.trim()).split(/\s+/);
  const l=items.filter(i=>(f===''||String(i.order)===f)&&q.every(w=>plain([i.name,i.what,i.why,...i.how].join(' ')).includes(w)));
  $('#grid').innerHTML=l.map(i=>`<button class="row" data-id="${i.id}"><span>${i.name}</span>${tag(i)}</button>`).join('');
  $('#none').hidden=l.length>0;
}
$('#q').oninput=grid;
$('#filt').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;f=b.dataset.f;$$('#filt button').forEach(x=>x.setAttribute('aria-pressed',x===b));grid()};
grid();

// عارض التقريب
function place(i,z){
  const box=$('#zoom'),W=box.clientWidth,H=box.clientHeight,img=$('#zoom img');
  const base=Math.max(W/716,H/404),s=base*z,w=716*s,h=404*s,cl=(v,m)=>Math.min(0,Math.max(m,v));
  const tx=cl(W/2-i.x/100*w,W-w),ty=cl(H/2-i.y/100*h,H-h);
  img.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;
  $('.ring').style.left=tx+i.x/100*w+'px';$('.ring').style.top=ty+i.y/100*h+'px';
}
function open(id,list){
  if(list)queue=list;
  cur=queue.findIndex(i=>i.id===id);const i=queue[cur],img=$('#zoom img');
  $('#info').innerHTML=`${tag(i)}<h2 id="ttl">${i.name}</h2><h3>وش هو؟</h3><p>${i.what}</p><h3>وش يعني لك؟</h3><p>${i.why}</p><h3>كيف تستخدمينه؟</h3><ol>${i.how.map(s=>`<li><span>${s}</span></li>`).join('')}</ol>${i.tip?`<p class="tip"><strong>انتبهي:</strong> ${i.tip}</p>`:''}<p class="src">${i.manual?'الخطوات من أدلة ونشرات بورشه للجيل نفسه.':'شرح عام، وأسماء القوائم ممكن تختلف في سيارتك. التفاصيل في دليل المالك داخل الشاشة.'}</p>`;
  $('#in').innerHTML=i.draw?DRAW[i.draw]():'';$('#stage').classList.toggle('solo',!i.draw);
  if(!$('#dlg').open)$('#dlg').showModal();
  $('#dlg').scrollTop=0;$('#info').scrollTop=0;$('#info').focus({preventScroll:true});
  if(shown!==i.photo){shown=i.photo;img.src=`img/${i.photo}.jpg`;img.style.transition='none';place(i,1);img.getBoundingClientRect();img.style.transition=''}
  requestAnimationFrame(()=>place(i,2.3));
}
const step=d=>open(queue[(cur+d+queue.length)%queue.length].id);
document.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;const box=b.closest('#pic,#list')?'#list':'#grid';open(b.dataset.id,$$(box+' [data-id]').map(x=>by(x.dataset.id)))});
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);$('#x').onclick=()=>$('#dlg').close();
$('#dlg').addEventListener('close',()=>shown='');
$('#dlg').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')step(1);if(e.key==='ArrowRight')step(-1)});
addEventListener('resize',()=>{if($('#dlg').open)place(queue[cur],2.3)});

// الجداول
$('#tabs').innerHTML=T.map(([c,...r])=>`<table><caption>${c}</caption><tbody>${r.map(x=>`<tr><th scope="row">${x[0]}</th><td><bdi dir="rtl">${x[1]}</bdi></td></tr>`).join('')}</tbody></table>`).join('');
$('#eq').innerHTML=E.map(([c,...r])=>`<div><h3>${c}</h3><ul>${r.map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span>${x[2]?`<em>لي طيف: ${x[2]}</em>`:''}</li>`).join('')}</ul></div>`).join('');
$('#no').innerHTML=N.map(x=>{const[a,b]=x.split('|');return`<li><b>${a}</b><span>${b}</span></li>`}).join('');
$('#opt').innerHTML=O.map(x=>{const[a,b]=x.split('|');return`<li><b>${a}</b><span>${b}</span></li>`}).join('');
}

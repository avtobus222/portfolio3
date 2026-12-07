/* Общие куски страниц в стиле «Обо мне»: вступление, инструменты, лента умений,
   процесс, единый футер. Тексты берутся из js/data/sections.js */

const caseIdx=t=>GD.findIndex(g=>g.type===t);

/* ---------- вступление + живые цифры ---------- */
const intro=(title,lead,seek,stats)=>`<div class="ab-intro pn rv glow"><h2>${title}</h2><p class="ab-lead">${lead}</p>
 ${seek?`<a class="ab-seek" href="#${seek.to}" data-go="${seek.to}"><span class="sh"></span><span class="sk-t"><b>${seek.t}</b><span class="sk-ch">${(seek.ch||[]).map(t=>`<em>${t}</em>`).join("")}</span></span><span class="sk-go">${seek.b}</span></a>`:""}
 ${stats?`<div class="ab-stats">${stats.map(([n,t])=>`<div><b data-n="${n}">0</b><small>${t}</small></div>`).join("")}</div>`:""}</div>`;

/* ---------- «Что я умею» и инструменты в одном окне ----------
   Список умений: открыта одна строка, переключается по нажатию. Внизу окна — инструменты. */
const TOOL_IC={"3ds Max":"cube","Photoshop":"palette","Blender":"orbit","model-viewer":"window","Unity (2D)":"gamepad","C#":"code","Notion":"book","Taiga":"board","UI-мокапы":"image"};
const skillsPanel=k=>{const S=SEC[k];
 return `<div class="ab-skills pn rv glow sp" id="sp-${k}"><h3>Что я умею</h3>
 <div class="sp-list">${S.sk.map(([ic,t,p,tgs,ct],i)=>`<div class="sp-i" data-i="${i}"><button class="sp-b" type="button" aria-expanded="false"><span class="sp-ic">${ico(ic)}</span><span class="sp-t">${t}</span></button><div class="sp-d"><div><p>${p}</p><div class="chips">${tg(tgs)}</div>${ct&&caseIdx(ct)>=0?`<button class="tc-a" type="button" data-case="${caseIdx(ct)}">Открыть кейс →</button>`:""}</div></div></div>`).join("")}</div>
 <div class="sp-tools"><small>Инструменты</small><div>${S.tools.map(([n,d])=>`<span class="sp-tool" title="${d}">${ico(TOOL_IC[n]||"gear")}${n}</span>`).join("")}</div></div></div>`};

function spInit(k){
 const root=$("#sp-"+k);if(!root)return;
 const list=$(".sp-list",root),its=$$(".sp-i",root),n=its.length;
 let cur=-1;
 const set=i=>{cur=i;its.forEach((e,x)=>{const on=x===i;e.classList.toggle("on",on);$(".sp-b",e).setAttribute("aria-expanded",on)})};
 /* высота списка = самая высокая раскрытая строка, чтобы страница не прыгала */
 const fit=()=>{list.style.minHeight="";list.classList.add("nt");const keep=cur;let m=0;
  its.forEach((e,x)=>{set(x);m=Math.max(m,list.offsetHeight)});set(keep<0?0:keep);list.style.minHeight=m+"px";void list.offsetHeight;list.classList.remove("nt")};
 its.forEach((e,i)=>{const b=$(".sp-b",e);
  b.onclick=()=>set(i)});
 root.addEventListener("click",e=>{const c=e.target.closest("[data-case]");if(c)openCase(GD[+c.dataset.case])});
 set(0);
 requestAnimationFrame(()=>requestAnimationFrame(fit));
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
 addEventListener("resize",()=>{if(root.isConnected)fit()});
}

/* ---------- карточки «Что я умею» в виде ленты ---------- */
const skillBand=(k,id="b-sk")=>band(id,{title:"Что я умею",sub:"Листай или нажми на карточку, чтобы поставить её в центр.",hint:"нажми на карточку, чтобы поставить её в центр"});
const skillItems=k=>SEC[k].sk.map(([ic,t,p,tgs,ct],i)=>({yr:SEC[k].short[i],ic,t,d:p,chips:tgs,btn:ct&&caseIdx(ct)>=0?{l:"Открыть кейс →",fn:()=>openCase(GD[caseIdx(ct)])}:null}));

/* ---------- процесс: шаги переключаются нажатием на этап или стрелками ---------- */
const proc=(id,title,arr)=>`<section class="pn ab-path glow rv pr" id="${id}">
 <div class="tl-head"><div class="bd-title"><h3>${title}</h3><p>Нажми на этап или листай стрелками.</p></div><div class="pr-ctl"><button class="car-b pp" aria-label="Назад">‹</button><span class="pr-n"></span><button class="car-b pn2" aria-label="Вперёд">›</button></div></div>
 <div class="pr-rail" style="--n:${arr.length}"><i class="pr-fill"></i>${arr.map((s,k)=>`<button data-k="${k}"><span>${k+1}</span><em>${s[0]}</em></button>`).join("")}</div>
 <div class="pr-card"><span class="pr-big"></span><div class="pr-tx"><h4></h4><p></p></div></div></section>`;

function procInit(id,arr){
 const root=$("#"+id);if(!root)return;
 const bs=$$(".pr-rail button",root),fill=$(".pr-fill",root),big=$(".pr-big",root),h=$(".pr-card h4",root),p=$(".pr-card p",root),card=$(".pr-card",root),num=$(".pr-n",root);
 let cur=0;
 const set=(k,user)=>{
  cur=(k+arr.length)%arr.length;
  bs.forEach((b,i)=>b.classList.toggle("on",i<=cur));bs.forEach((b,i)=>b.classList.toggle("cur",i===cur));
  fill.style.transform=`scaleX(${cur/(arr.length-1||1)})`;
  big.textContent=String(cur+1).padStart(2,"0");h.textContent=arr[cur][0];p.textContent=arr[cur][1];
  num.textContent=String(cur+1).padStart(2,"0")+" / "+String(arr.length).padStart(2,"0");
  card.classList.remove("sw");void card.offsetWidth;card.classList.add("sw")};
 bs.forEach(b=>b.onclick=()=>set(+b.dataset.k,1));
 $(".pp",root).onclick=()=>set(cur-1,1);$(".pn2",root).onclick=()=>set(cur+1,1);
 set(0)}

/* ---------- единый футер: короткая строка и кнопка «Написать», контакты всплывают над ней ---------- */
const footer=k=>`<footer class="ft ft-c pn glow rv"><h3>${SEC[k].cta[0]}</h3><button class="btn main" type="button" data-contacts="up">Написать</button></footer>`;

/* ---------- общие оживления страницы ---------- */
function pageInit(){
 /* кнопка-«ищу» в шапке прокручивает к нужному блоку */
 $$("#lw [data-go]").forEach(a=>a.onclick=e=>{e.preventDefault();const t=document.getElementById(a.dataset.go),pg=a.closest(".pg");if(t&&pg)pg.scrollTo({top:pg.scrollTop+t.getBoundingClientRect().top-90,behavior:"smooth"})});
 /* цифры в шапке считают от нуля, когда страница открылась */
 $$("#lw .ab-stats b").forEach(b=>{const n=+b.dataset.n;let i=0;const t=setInterval(()=>{i++;b.textContent=i;if(i>=n)clearInterval(t)},Math.max(40,900/n))})}


/* ---------- «Обозреватель»: список слева, подробности справа (вместо карусели) ---------- */
const explorer=(id,title,sub,tabs)=>`<section class="pn ab-path glow rv ex${tabs===2?" ex-c":tabs?" ex-tabs":""}" id="${id}"><div class="pn-h"><h3>${title}</h3><p>${sub}</p></div><div class="ex-body"><div class="ex-l"></div><div class="ex-d"></div></div></section>`;

function explorerInit(id,items){
 const root=$("#"+id);if(!root)return;
 const l=$(".ex-l",root),d=$(".ex-d",root);
 l.innerHTML=items.map((e,i)=>`<button data-i="${i}"><span class="ex-i">${e.ic?ico(e.ic):String(i+1).padStart(2,"0")}</span><span class="ex-t"><b>${e.l}</b>${e.s?`<small>${e.s}</small>`:""}</span><u></u></button>`).join("");
 d.innerHTML=items.map((e,i)=>`<div class="ex-p" data-i="${i}">${e.k?`<small class="ex-k">${e.k}</small>`:""}<h4>${e.t}</h4>${e.p?`<em>${e.p}</em>`:""}${e.d?`<p>${e.d}</p>`:""}${e.pts?`<ul>${e.pts.map(t=>`<li>${t}</li>`).join("")}</ul>`:""}${e.chips?`<div class="chips">${tg(e.chips)}</div>`:""}${e.btn?`<button class="tc-a" data-a="${i}">${e.btn.l}</button>`:""}</div>`).join("");
 const bs=$$(".ex-l button",root),ps=$$(".ex-p",root);
 let cur=-1;
 const set=(i,user)=>{cur=i;bs.forEach((b,k)=>b.classList.toggle("on",k===i));ps.forEach((p,k)=>p.classList.toggle("on",k===i))};
 l.style.setProperty("--n",items.length);
 bs.forEach((b,i)=>{b.onclick=()=>set(i,1);b.onpointerenter=e=>{if(e.pointerType==="mouse")set(i,1)}});
 d.addEventListener("click",e=>{const a=e.target.closest(".tc-a");if(a)items[+a.dataset.a].btn.fn()});
 set(0)}

/* ---------- Галерея кейсов с фильтром ---------- */
const gallery=(id,title,sub)=>`<section class="pn ab-path glow rv gl" id="${id}"><div class="tl-head"><div class="bd-title"><h3>${title}</h3><p>${sub}</p></div></div><div class="gl-f"></div><div class="gl-g"></div></section>`;

function galleryInit(id,items){
 const root=$("#"+id);if(!root)return;
 const f=$(".gl-f",root),g=$(".gl-g",root),types=[...new Set(items.map(e=>e.type))];
 f.innerHTML=["Все",...types].map((t,i)=>`<button class="${i?"":"on"}" data-t="${i?t:""}">${t}${i?"":` <em>${items.length}</em>`}</button>`).join("");
 g.innerHTML=items.map((e,i)=>`<button class="cg-c" data-i="${i}" data-t="${e.type}"><span class="cg-n">${String(i+1).padStart(2,"0")}</span><span class="cg-ty">${e.type}${e.wip?" · в работе":""}</span><h4>${e.t}</h4><p>${e.d}</p><span class="chips">${tg(e.tags||[])}</span><span class="cg-go">Открыть кейс <i>→</i></span></button>`).join("");
 const cs=$$(".cg-c",g);let locked=false;
 requestAnimationFrame(()=>{g.style.minHeight=g.offsetHeight+"px"});
 f.onclick=e=>{const b=e.target.closest("button");if(!b)return;$$("button",f).forEach(x=>x.classList.toggle("on",x===b));
  const t=b.dataset.t;cs.forEach(c=>{const show=!t||c.dataset.t===t;c.classList.toggle("off",!show)})};
 g.addEventListener("click",e=>{const c=e.target.closest(".cg-c");if(c)items[+c.dataset.i].open()});
 g.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".cg-c");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")})}


/* «Что я умею» одинаково на всех страницах: плитки сверху, пояснение снизу, само перескакивает */
const skillsBlock=()=>explorer("b-sk","Что я умею","Само переключается, а ещё можно навести или нажать на навык.",2);
const skillsInit=k=>explorerInit("b-sk",SEC[k].sk.map(([ic,t,p,tgs,ct],i)=>({ic,l:SEC[k].short[i],t,d:p,chips:tgs,btn:ct&&caseIdx(ct)>=0?{l:"Открыть кейс →",fn:()=>openCase(GD[caseIdx(ct)])}:null})));

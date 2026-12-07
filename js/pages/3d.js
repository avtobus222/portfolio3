/* Страница «3D и 2D»: один большой просмотр (<model-viewer>), сетка картинок-превью, 2D-работы.
   Модели берутся из PROJECTS (js/data/projects.js): model — .glb, poster — картинка. Сам .glb грузится по кнопке. */

L["3d"]=()=>`<div class="ab">
<section class="ab-top">${intro("3D и 2D",SEC["3d"].intro,{to:"viewer",t:"Смотреть модели в 3D",ch:["3ds Max","Photoshop"],b:"Крутить →"},[[n3,"3D-моделей"],[n2,"2D-работы"]])}${skillsPanel("3d")}</section>
<section class="pn ab-path glow rv vw" id="viewer"><div class="pn-h"><h3>Просмотр моделей</h3><p>Выбери модель ниже и нажми «Загрузить». Потом крути мышкой и приближай колесом. Свой .glb можно перетащить прямо на сцену.</p></div>
<div class="show"><div class="stage3" id="stage3">
<img class="svp" id="svp" alt="" decoding="async">
<div class="svl" id="svl"><button class="btn main" id="svload" type="button"></button><small>Модель загружается только по кнопке, пока крутить её не нужно, страница не греется.</small></div>
<div class="hudc tl">3D-ПРОСМОТР</div><div class="hudc tr" id="svn"></div>
<button class="fsx" id="sbx" aria-label="Выйти из полного экрана">${ico("x")} Выйти</button>
<div class="stbar"><button class="btn sm" id="sb1" aria-pressed="false">${ico("rotate")} Вращение</button><button class="btn sm" id="sbw" aria-pressed="false">${ico("grid")} Сетка</button><button class="btn sm" id="sb4">${ico("fit")} Целиком</button><button class="btn sm" id="sb2">${ico("expand")} На весь экран</button><span>Свет</span><input id="sb3" type="range" min=".3" max="2.5" step=".1" value="1.1"><span>Фон</span><i class="swt" data-c="a"></i><i class="swt" data-c="b"></i><i class="swt" data-c="c"></i></div></div>
<aside class="info3"><span class="chip" id="s-cat"></span><h3 id="s-t"></h3><p class="sub" id="s-d"></p><div class="chips" id="s-tags"></div><dl class="i3f"><div><dt>Формат</dt><dd>.glb</dd></div><div><dt>Размер файла</dt><dd id="s-mb"></dd></div><div><dt>Сделано в</dt><dd>3ds Max</dd></div></dl><p class="i3h">Левая кнопка мыши вращает, колесо приближает, правая двигает модель. На телефоне: один палец вращает, два приближают.</p></aside></div></section>
<section class="pn ab-path glow rv" id="mdl"><div class="pn-h"><h3>Все модели</h3><p>Превью-картинки. Нажми на любую, чтобы выбрать её в большом просмотре.</p></div><div id="thumbs"></div></section>
${band("b-2d",{title:"2D: интерфейс игры",sub:"Экраны хоррор-игры в Photoshop: старт, настройки, выбор уровня, загрузка."})}
${proc("pr-3d",SEC["3d"].procT,SEC["3d"].proc)}
${footer("3d")}</div>`;

/* библиотека model-viewer подключается один раз, когда открыли «3D и 2D» (на главной её нет) */
const MV_SRC="https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
let mvP=null;
function loadMV(){
 if(mvP)return mvP;
 mvP=new Promise((ok,fail)=>{
  if(customElements.get("model-viewer"))return ok();
  const sc=document.createElement("script");sc.type="module";sc.src=MV_SRC;
  sc.onerror=()=>{mvP=null;fail(new Error("model-viewer"))};
  document.head.appendChild(sc);
  customElements.whenDefined("model-viewer").then(ok)});
 return mvP}
const fmtMb=mb=>String(mb).replace(".",",")+" МБ";

INIT["3d"]=()=>{const list=PROJECTS.map((p,i)=>({p,i})).filter(o=>o.p.cat!=="2D"&&o.p.model),stg=$("#stage3"),poster=$("#svp"),ld=$("#svl"),lb=$("#svload");
 loadMV().catch(()=>{});     // тихо подгружаем библиотеку (она лёгкая); сами модели грузятся только по кнопке
 let sv=null,cur=0,wire=false,expo=1.1;
 const SW={a:"radial-gradient(ellipse at 50% 30%,#3b1a78,#07050d 75%)",b:"radial-gradient(ellipse at 50% 30%,#0e5a73,#04141a 75%)",c:"radial-gradient(ellipse at 50% 30%,#555,#111 75%)"};
 const setBtn=(on,t)=>{lb.disabled=!on;lb.innerHTML=t};
 /* убрать просмотр модели: освобождает видеопамять и останавливает отрисовку */
 function unload(){if(sv){sv.remove();sv=null}wire=false;$("#sbw").classList.remove("on");$("#sbw").setAttribute("aria-pressed","false");$("#sbw").innerHTML=ico("grid")+" Сетка";$("#sb1").classList.remove("on");$("#sb1").setAttribute("aria-pressed","false")}
 function sel(k){cur=k;const p=list[k].p;unload();
  $("#s-cat").textContent=p.cat;$("#s-t").textContent=p.title;$("#s-d").textContent=p.desc;$("#s-tags").innerHTML=tg(p.tags);$("#s-mb").textContent=p.mb?fmtMb(p.mb):"—";$("#svn").textContent=`${String(k+1).padStart(2,"0")} / ${String(list.length).padStart(2,"0")}`;
  poster.src=p.poster||"";poster.alt=p.title;poster.style.display=p.poster?"":"none";poster.style.opacity=1;ld.style.display="flex";
  setBtn(true,`${ico("cube")} Загрузить 3D-модель${p.mb?` · ${fmtMb(p.mb)}`:""}`);
  $$(".th3").forEach((t,i)=>t.classList.toggle("on",i===k))}
 /* создаём <model-viewer> только когда нажали кнопку; вращение по умолчанию выключено */
 async function create(src,title){
  setBtn(false,"Загружаю…");
  try{await loadMV()}catch(_){setBtn(true,"Не получилось, нажми ещё раз");toast("Не удалось подключить просмотр 3D. Проверь интернет");return}
  if(sv){sv.remove();sv=null}
  sv=document.createElement("model-viewer");sv.id="sv";
  sv.setAttribute("camera-controls","");sv.setAttribute("interaction-prompt","none");sv.setAttribute("shadow-intensity","1");sv.setAttribute("exposure",expo);
  sv.setAttribute("camera-orbit","30deg 75deg auto");sv.setAttribute("field-of-view","32deg");sv.setAttribute("min-camera-orbit","auto auto 40%");sv.setAttribute("max-camera-orbit","auto auto 400%");
  sv.setAttribute("loading","eager");sv.style.opacity=0;
  const me=sv;
  me.addEventListener("load",()=>{if(me!==sv)return;fit();if(wire)applyWire();me.style.opacity=1;poster.style.opacity=0;ld.style.display="none"});
  me.addEventListener("error",()=>{if(me!==sv)return;unload();setBtn(true,"Ошибка загрузки, нажми ещё раз");ld.style.display="flex";poster.style.opacity=1;toast("Не удалось загрузить модель")});
  stg.insertBefore(me,stg.firstChild);me.src=src}
 lb.onclick=()=>create(list[cur].p.model);
 $("#thumbs").innerHTML=`<div class="mgrid3">`+list.map((o,k)=>`<div class="th3" role="button" tabindex="0" data-k="${k}"><div class="mv">${o.p.poster?`<img src="${o.p.poster}" alt="${o.p.title}" loading="lazy" decoding="async">`:`<div class="empty">${CUBE}Модель скоро появится</div>`}</div><div class="row"><span class="tn">${String(k+1).padStart(2,"0")}</span><small>${o.p.title}</small></div></div>`).join("")+`</div>`;
 $$(".th3").forEach(b=>{const go=()=>{sel(+b.dataset.k);{const pg=stg.closest(".pg");pg&&pg.scrollTo({top:pg.scrollTop+stg.getBoundingClientRect().top-110,behavior:"smooth"})}};b.onclick=go;b.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}}});
 const need=()=>{if(sv)return true;toast("Сначала загрузи модель кнопкой");return false};
 $("#sb1").onclick=()=>{if(!need())return;sv.autoRotate=!sv.autoRotate;$("#sb1").classList.toggle("on",sv.autoRotate);$("#sb1").setAttribute("aria-pressed",sv.autoRotate)};
 const fit=()=>{if(!sv)return;sv.cameraOrbit="30deg 75deg auto";sv.fieldOfView="32deg";sv.cameraTarget="auto auto auto";sv.jumpCameraToGoal&&sv.jumpCameraToGoal()};
 $("#sb4").onclick=()=>{if(need())fit()};
 /* полный экран: есть кнопка «Выйти», подпись кнопки меняется */
 const fsOn=()=>document.fullscreenElement===stg||document.webkitFullscreenElement===stg;
 const exitFs=()=>{(document.exitFullscreen||document.webkitExitFullscreen||(()=>{})).call(document)};
 $("#sb2").onclick=()=>{if(fsOn())exitFs();else(stg.requestFullscreen||stg.webkitRequestFullscreen||(()=>{})).call(stg)};
 $("#sbx").onclick=exitFs;
 const onFs=()=>{if(!stg.isConnected){document.removeEventListener("fullscreenchange",onFs);document.removeEventListener("webkitfullscreenchange",onFs);return}const on=fsOn();stg.classList.toggle("isfs",on);$("#sb2").innerHTML=on?ico("shrink")+" Свернуть":ico("expand")+" На весь экран"};
 document.addEventListener("fullscreenchange",onFs);document.addEventListener("webkitfullscreenchange",onFs);
 /* сетка (wireframe): model-viewer этого не умеет сам, поэтому правим материалы модели */
 const symOf=n=>sv&&Object.getOwnPropertySymbols(sv).find(x=>x.description===n);
 function applyWire(){
  try{
   const sc=sv[symOf("scene")];if(!sc)return false;
   (sc.target||sc).traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m){m.wireframe=wire;m.needsUpdate=true}})});
   const nr=sv[symOf("needsRender")];if(typeof nr==="function")nr.call(sv);else sv.exposure=sv.exposure+1e-4;
   return true}catch(e){return false}}
 $("#sbw").onclick=()=>{
  if(!need())return;
  wire=!wire;
  if(!applyWire()){wire=false;toast("Сетка недоступна в этом браузере");return}
  $("#sbw").classList.toggle("on",wire);$("#sbw").setAttribute("aria-pressed",wire);$("#sbw").innerHTML=ico("grid")+(wire?" Сетка вкл":" Сетка")};
 $("#sb3").oninput=e=>{expo=Number(e.target.value);if(sv){sv.setAttribute("exposure",expo);sv.exposure=expo}};
 $$(".swt").forEach(w=>{w.style.background=SW[w.dataset.c];w.onclick=()=>stg.style.background=SW[w.dataset.c]});
 /* свой .glb можно перетащить на сцену: он открывается сразу */
 stg.ondragover=e=>e.preventDefault();stg.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f&&/\.(glb|gltf)$/i.test(f.name)){ld.style.display="none";create(URL.createObjectURL(f),f.name)}};
 if(list.length)sel(0);else{$("#thumbs").innerHTML='<p class="sub">Здесь появятся мои модели из 3ds Max. Сейчас я делаю их на лабораторных, а дальше будет курсовая с катсценой.</p>';$("#s-cat").textContent="3D";$("#s-t").textContent="Модели в работе";$("#s-d").textContent="Первые модели скоро появятся здесь.";$("#svn").textContent="";ld.style.display="none"}
 const w2=PROJECTS.filter(p=>p.cat==="2D");
 bandInit("b-2d",{k:()=>w2.map((p,i)=>({yr:p.title.split(" ")[0],y:"Photoshop · UI",t:p.title,d:p.desc,chips:p.tags,media:p.img?`<img src="${p.img}" alt="${p.title}" loading="lazy">`:`<div class="empty">${CUBE}Здесь будет работа</div>`,mact:1,btn:{l:"Открыть →",fn:()=>openImg(p)}}))});
 procInit("pr-3d",SEC["3d"].proc);spInit("3d");pageInit()};

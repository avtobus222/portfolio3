/* Выпадающее окно «Контакты»: телефон, Telegram, GitHub, почта.
   Список и подписи — в js/data/config.js (CONTACTS).
   Открывается из меню (вниз) и кнопкой «Написать» внизу страниц (вверх).
   Телефон спрятан: чтобы его показать, надо громко крикнуть в микрофон. */

const cbtn=$("#cbtn"),cpop=$("#cpop");
const CP_COPY='<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';

/* ---------- разметка строк ---------- */
const rowInner=c=>{
 if(c.k==="phone")return `<div class="cp-m cp-phone" role="group" aria-label="Телефон"><span class="cp-i"><svg viewBox="0 0 24 24">${c.ic}</svg></span><span class="cp-t"><small>${c.l}</small><b class="cp-phone-value">••• ••• •• ••</b><button class="cp-reveal" type="button" data-phone-reveal>Показать номер</button></span></div><button class="cp-c cp-phone-copy" data-v="${c.v}" aria-label="Скопировать телефон" title="Скопировать" hidden>${CP_COPY}</button>`;
 return `<a class="cp-m" href="${c.href}"${c.ext?' target="_blank" rel="noopener"':""}><span class="cp-i"><svg viewBox="0 0 24 24">${c.ic}</svg></span><span class="cp-t"><small>${c.l}</small><b>${c.v}</b></span></a><button class="cp-c" data-v="${c.v}" aria-label="Скопировать: ${c.l}" title="Скопировать">${CP_COPY}</button>`;
};
const maskPhone=v=>v.replace(/\d/g,(d,i)=>i<4?d:"•");


cpop.innerHTML=`<div class="cp-h"><b>Контакты</b><span>Ищу стажировку или практику</span></div>`+
 CONTACTS.map(c=>`<div class="cp-r">${rowInner(c)}</div>`).join("");

/* ---------- положение окна ---------- */
let anchor=cbtn;
function placeContacts(){
 const a=anchor,r=a.getBoundingClientRect(),w=Math.min(420,innerWidth-24),l=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2));
 cpop.style.width=w+"px";cpop.style.left=l+"px";
 cpop.style.setProperty("--ox",(r.left+r.width/2-l)+"px");
 const up=a!==cbtn&&r.top-12>cpop.offsetHeight;
 cpop.classList.toggle("up",up);
 if(up){cpop.style.top="auto";cpop.style.bottom=(innerHeight-r.top+12)+"px"}
 else{cpop.style.bottom="auto";cpop.style.top=Math.min(r.bottom+12,Math.max(12,innerHeight-cpop.offsetHeight-12))+"px"}}
function openContacts(a){if(typeof closeMenu==="function")closeMenu();anchor=a||cbtn;placeContacts();cpop.classList.add("open");cbtn.classList.add("open");cbtn.setAttribute("aria-expanded","true")}
function closeContacts(){cpop.classList.remove("open");cbtn.classList.remove("open");cbtn.setAttribute("aria-expanded","false")}
const contactsOpen=()=>cpop.classList.contains("open");

cbtn.onclick=e=>{e.stopPropagation();contactsOpen()?closeContacts():openContacts(cbtn)};
addEventListener("pointerdown",e=>{if(contactsOpen()&&!cpop.contains(e.target)&&!cbtn.contains(e.target)&&!(e.target.closest&&e.target.closest("[data-contacts]")))closeContacts()});
addEventListener("resize",()=>{if(contactsOpen())placeContacts()});
addEventListener("scroll",()=>{if(contactsOpen()&&anchor!==cbtn)placeContacts()},true);
cpop.addEventListener("click",e=>{
 const reveal=e.target.closest("[data-phone-reveal]");
 if(reveal){
  const row=reveal.closest(".cp-r"),phone=CONTACTS.find(c=>c.k==="phone");
  const value=row.querySelector(".cp-phone-value");
  value.innerHTML=`<a class="cp-phone-link" href="${phone.href}">${phone.v}</a>`;
  reveal.remove();
  row.querySelector(".cp-phone-copy").hidden=false;
  row.classList.add("phone-shown");
  return;
 }
 const b=e.target.closest(".cp-c");if(!b)return;
 const v=b.dataset.v,done=()=>{b.classList.add("ok");setTimeout(()=>b.classList.remove("ok"),1400);toast("Скопировано: <b>"+v+"</b>")};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(done,()=>{});
 else{const t=document.createElement("textarea");t.value=v;document.body.appendChild(t);t.select();try{document.execCommand("copy");done()}catch(_){}t.remove()}});
/* кнопки «Написать»: на главной окно открывается под меню, внизу страниц — над кнопкой */
document.addEventListener("click",e=>{
 const b=e.target.closest&&e.target.closest("[data-contacts]");if(!b)return;
 e.stopPropagation();
 if(contactsOpen())closeContacts();else openContacts(b.dataset.contacts==="up"?b:cbtn)});

/* Главная: карточки на кольце + стрелки.
   Каждая карточка — один обычный блок (без нарезки на полоски).
   Ничего не крутится само: кадры считаются только пока карточки едут
   (стрелка, свайп, колесо, клавиши), потом цикл останавливается.
   Когда ушли с главной (#hub.dim), цикл тоже не продолжается. */

ring.innerHTML = ORD.map(k => `
  <div class="cd" role="button" tabindex="0" data-k="${k}" aria-label="${SC[k].t}" style="--c:${SC[k].c}">
    <span class="art"></span>
    <span class="shine"></span>
    <svg viewBox="0 0 24 24" aria-hidden="true">${SC[k].i}</svg>
    <span class="tx">
      <h3>${SC[k].t}</h3>
      <small>${SC[k].sub}</small>
      <span class="go">Открыть</span>
    </span>
  </div>
`).join("");

/* прозрачная сфера в центре кольца (статичная) */
ring.insertAdjacentHTML("afterbegin", '<div class="orb" aria-hidden="true"><b></b></div>');

// стрелки
const arrows = document.createElement("div");
arrows.className = "car-arrows";
arrows.innerHTML = `
  <button class="car-prev" aria-label="Предыдущая">
    <svg viewBox="0 0 24 24" width="22" height="22"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
  <button class="car-next" aria-label="Следующая">
    <svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 18l6-6-6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
`;
st.appendChild(arrows);

const cards = $$(".cd");

let R = 360;
let rot = 0, tgt = 0, rotV = 0, act = -1;
let drag = false, sx = 0, sr = 0, moved = 0, lx = 0, vel = 0;
let running = false, lastT = 0;
let tIntro = performance.now();           // карточки раскладываются по кольцу один раз
const INTRO = 1100;

/* критически демпфированная пружина: плавный разгон и остановка без рывка */
function spring(w, dt) {
  const x = rot - tgt, e = Math.exp(-w * dt), t = (rotV + w * x) * dt;
  rotV = (rotV - w * t) * e;
  rot = tgt + (x + t) * e;
}

function size() {
  R = Math.min(365, Math.max(250, st.clientWidth * 0.36));
  ring.style.transform = `translateZ(${-R}px)`;
  render(performance.now());
}

function render(now) {
  const p = Math.min(1, Math.max(0, (now - tIntro) / INTRO));
  const e = 1 - Math.pow(1 - p, 3);
  cards.forEach((c, i) => {
    const a = i * step * e + rot;
    const d = ((a % 360) + 540) % 360 - 180;
    const cos = Math.cos(d * Math.PI / 180);
    const depth = (cos + 1) * 0.5;
    let o = Math.min(1, Math.max(0, (cos + 0.1) / 0.45)) * (0.4 + depth * 0.6) * Math.min(1, p * 2);
    // насколько карточка спереди (0..1), от этого плавно растут рамка, свечение и кнопка
    let f = Math.max(0, 1 - Math.abs(d) / step);
    f = f * f * (3 - 2 * f);
    if (c._f !== f) { c._f = f; c.style.setProperty("--f", f.toFixed(3)); }
    c.style.transform = `rotateY(${a}deg) translateZ(${R}px)`;
    c.style.opacity = o.toFixed(3);
    c.style.pointerEvents = cos > 0.2 ? "" : "none";
  });
  const n = ((Math.round(-rot / step) % N) + N) % N;
  if (n !== act) {
    act = n;
    cards.forEach((c, i) => c.classList.toggle("on", i === n));
    const col = SC[ORD[n]].c;
    hub.style.setProperty("--a", col);
    document.documentElement.style.setProperty("--a", col);
  }
}

function frame(now) {
  running = false;
  if (hub.classList.contains("dim")) return;     // ушли с главной: цикл не продолжаем
  const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
  lastT = now;
  spring(drag ? 16 : 6, dt);
  const moving = drag || Math.abs(tgt - rot) > 0.02 || Math.abs(rotV) > 0.05 || now - tIntro < INTRO;
  if (!moving) { rot = tgt; rotV = 0; }
  render(now);
  if (moving) kick();
}

/* запустить цикл, если он не идёт; сам остановится, когда карточки встанут */
function kick() {
  if (running || hub.classList.contains("dim")) return;
  running = true;
  lastT = performance.now();
  requestAnimationFrame(frame);
}

/* вернулись на главную: один раз перерисовать и, если надо, доехать */
new MutationObserver(() => { if (!hub.classList.contains("dim")) kick(); })
  .observe(hub, { attributes: true, attributeFilter: ["class"] });

function go(i) {
  const d = ((-i * step - tgt) % 360 + 540) % 360 - 180;
  tgt += d;
  kick();
}

size();
addEventListener("resize", size);
kick();

// стрелки
$(".car-prev", arrows).onclick = () => go(act - 1);
$(".car-next", arrows).onclick = () => go(act + 1);

// перетаскивание
st.addEventListener("pointerdown", e => {
  if (e.target.closest(".car-arrows")) return;
  drag = true;
  sx = lx = e.clientX;
  sr = rot;
  moved = 0;
  vel = 0;
  tgt = rot;
  st.classList.add("dg");
  kick();
});

addEventListener("pointermove", e => {
  if (!drag) return;
  const d = e.clientX - sx;
  moved = Math.max(moved, Math.abs(d));
  vel = e.clientX - lx;
  lx = e.clientX;
  tgt = sr + d * 0.34;
  kick();
});

function endDrag() {
  if (!drag) return;
  drag = false;
  st.classList.remove("dg");
  tgt = moved > 6 ? Math.round((tgt + vel * 1.25) / step) * step : Math.round(tgt / step) * step;
  kick();
}
addEventListener("pointerup", endDrag);
addEventListener("pointercancel", endDrag);

st.addEventListener("wheel", e => {
  e.preventDefault();
  if (Math.abs(e.deltaY) + Math.abs(e.deltaX) > 16 && !st._w) {
    st._w = 1;
    go(act + (e.deltaY + e.deltaX > 0 ? 1 : -1));
    setTimeout(() => st._w = 0, 400);
  }
}, { passive: false });

function openCard(c) {
  const r = c.getBoundingClientRect();
  show(c.dataset.k, r.left + r.width / 2, r.top + r.height / 2);
}

ring.addEventListener("click", e => {
  const c = e.target.closest(".cd");
  if (!c || moved > 6) return;
  const i = cards.indexOf(c);
  if (i === act) openCard(c);
  else go(i);
});

ring.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const c = e.target.closest(".cd");
  if (!c) return;
  e.preventDefault();
  const i = cards.indexOf(c);
  if (i === act) openCard(c);
  else go(i);
});

/* «Смотреть проекты» всегда ведёт к кейсам в «Геймдизайне», куда бы ни повернулась карусель */
$("#open").onclick = e => {
  const r = e.currentTarget.getBoundingClientRect();
  show("gd", r.left + r.width / 2, r.top + r.height / 2, "b-cases");
};

/* --x/--y для подсветки фона за курсором: только пока двигают мышь и не чаще кадра */
let fxQ = 0;
addEventListener("pointermove", e => {
  if (fxQ) return;
  fxQ = requestAnimationFrame(() => {
    fxQ = 0;
    if (hub.classList.contains("dim")) return;
    document.documentElement.style.setProperty("--x", e.clientX + "px");
    document.documentElement.style.setProperty("--y", e.clientY + "px");
  });
});

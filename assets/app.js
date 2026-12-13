{
const D = window.SV;
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => Number(n).toLocaleString("ko-KR");
const man = n => (n / 10000).toLocaleString("ko-KR", { maximumFractionDigits: 1 });
const src = (s, base, url) => `<p class="src">${esc(base)} · 출처 <a href="${esc(url)}" target="_blank" rel="noopener">${esc(s)}</a></p>`;

/* 상단 메뉴: 스크롤하면 흰 배경 */
const nav = $("#nav");
const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* 커리어 매칭 예시 띠 */
const qs1 = [["회계 25년","마을기업 장부·세무"],["영업 20년","농산물 판로 개척"],["간호사","마을 건강 돌봄"],["디자이너","로컬 브랜드·포장"],["호텔리어","체류형 숙소 운영"],["교사","방과후·체험학습"]];
const qs2 = [["IT 개발자","지역 가게 온라인 주문"],["요리사","체류객 식당·반찬"],["목수·설비","빈집 수리"],["PD·작가","마을 기록·홍보 영상"],["공무원","귀촌 행정 안내"],["인사·교육","주민 일자리 교육"]];
const chips = a => { const h = a.map(([f, t]) => `<span class="chip"><span class="from">${esc(f)}</span><span class="arr" aria-hidden="true">→</span><b>${esc(t)}</b></span>`).join(""); return h + h; };
$("#q1").innerHTML = chips(qs1);
$("#q2").innerHTML = chips(qs2);
document.querySelectorAll(".track").forEach(t => { [...t.children].slice(t.children.length / 2).forEach(c => c.setAttribute("aria-hidden", "true")); });

/* ===== 대시보드 ===== */
const P = D.population, S = D.stay, N = D.nation, L = D.living;
const kpi = (label, val, unit, note) => `<div class="kpi"><span>${esc(label)}</span><strong>${val}<small>${esc(unit)}</small></strong><em>${esc(note)}</em></div>`;
const bar = (label, pct, value, cls = "") => `<div class="bar ${cls}"><span>${esc(label)}</span><div class="t"><div class="f" data-w="${pct}"></div></div><span class="v">${value}</span></div>`;

function viewPop() {
  const max = Math.max(...P.areas.map(a => a.pop));
  const ageMax = Math.max(...P.ages.map(a => a[1]));
  const over60 = P.ages.slice(6).reduce((s, a) => s + a[1], 0);
  const oldest = P.areas.reduce((a, b) => (b.age > a.age ? b : a));
  return `
  <div class="kpis">
    ${kpi("주민등록 인구", fmt(P.total), "명", P.base + " 기준")}
    ${kpi("평균 연령", P.avgAge, "세", "읍면별 49.4–59.3세")}
    ${kpi("60세 이상 비중", (over60 / P.total * 100).toFixed(1), "%", "10세 구간 인구로 계산")}
    ${kpi("생활권", P.areas.length, "개 읍면", "가장 고령: " + oldest.name)}
  </div>
  <div class="panels">
    <div class="panel">
      <h3>나에게 맞는 로컬 거점은</h3>
      <p class="hint">읍면을 누르면 특징이 보입니다 · 오른쪽 숫자는 2022년 대비 증감</p>
      <div class="bars" id="areas">
        ${P.areas.map((a, i) => {
          const ch = (a.pop - a.pop2022) / a.pop2022 * 100;
          return `<button class="bar" type="button" data-i="${i}" aria-pressed="${i === 0}"><span>${esc(a.name)}</span><div class="t"><div class="f" data-w="${a.pop / max * 100}"></div></div><span class="v">${fmt(a.pop)}<small class="${ch >= 0 ? "up" : "dn"}">${ch >= 0 ? "+" : ""}${ch.toFixed(1)}%</small></span></button>`;
        }).join("")}
      </div>
      <div class="area-card" id="area-card"></div>
      ${src(P.source, P.base, P.url)}
    </div>
    <div class="panel">
      <h3>가장 큰 세대는 60대</h3>
      <p class="hint">연령대별 인구(명)</p>
      <div class="cols">
        ${P.ages.map(([l, v]) => `<div class="col ${v === ageMax ? "hi" : ""}" title="${esc(l)} ${fmt(v)}명"><div data-h="${v / ageMax * 100}"></div>${esc(l)}</div>`).join("")}
      </div>
      <h3 style="margin-top:30px">웰빙 인프라</h3><p class="hint">군내 의료기관 수 · 종합병원이 없어 응급·전문 진료 동선 확인이 필요합니다</p>
      <div class="bars">
        ${L.medical.map(([l, v]) => bar(l, v / 26 * 100, v === 0 ? "없음" : v + "곳", l === "의원" ? "hi" : "")).join("")}
      </div>
      ${src(L.medicalSource, "의료기관 수", L.medicalUrl)}
    </div>
  </div>`;
}

function viewStay() {
  const A = S.annual, Q = S.deep;
  return `
  <div class="kpis">
    ${kpi("체류인구", man(A.staying), "만 명", A.base)}
    ${kpi("주민 대비", A.ratio, "배", "등록인구 대비 체류인구")}
    ${kpi("성수기 월평균", man(Q.peakMonthly), "만 명", "5–10월 · 비수기의 " + Q.peakRatio + "배")}
    ${kpi("1인 월평균 카드 소비", fmt(A.card / 1000), "천 원", "체류인구 기준")}
  </div>
  <div class="panels">
    <div class="panel">
      <h3>생활인구는 어디서 오나</h3>
      <p class="hint">가평 체류인구의 출발지</p>
      <div class="bars">
        ${bar("수도권", Q.capitalShare, Q.capitalShare + "%", "hi")}
        ${bar("그 밖", 100 - Q.capitalShare, (100 - Q.capitalShare).toFixed(1) + "%")}
      </div>
      <ul class="list">${Q.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      ${src(Q.source, Q.base, Q.url)}
    </div>
    <div class="panel">
      <h3>생활인구는 어디에 쓰나</h3>
      <p class="hint">체류인구 카드 사용 업종 비중</p>
      <div class="split">${A.cardMix.map(([, v]) => `<div style="flex:${v}"></div>`).join("")}</div>
      <div class="legend">${A.cardMix.map(([l, v]) => `<span>${esc(l)}<b>${v}%</b></span>`).join("")}</div>
      <div class="bars" style="margin-top:26px">
        ${bar("생활인구", 100, man(A.living) + "만")}
        ${bar("체류인구", A.staying / A.living * 100, man(A.staying) + "만", "hi")}
        ${bar("주민", (A.living - A.staying) / A.living * 100, man(A.living - A.staying) + "만")}
      </div>
      ${src(A.source, A.base, A.url)}
    </div>
  </div>`;
}

function viewWork() {
  return `
  <div class="kpis">
    ${kpi("귀촌 이유 1위 ‘직업’", N.reasons[0][1], "%", "주택·가족보다 앞섬 · " + N.base)}
    ${kpi("듀얼 커리어 귀농인", N.dualWork, "%", "다른 일을 함께하는 비중 · " + N.base)}
    ${kpi("귀촌 가구주 30대", N.thirties, "%", "연령대 중 가장 많음")}
    ${kpi("전국 귀농 가구", fmt(N.gwinong), "가구", "전년보다 " + N.gwinongChange + "% 증가")}
  </div>
  <div class="panels">
    <div class="panel">
      <h3>사람들은 왜 로컬로 움직이나</h3>
      <p class="hint">귀촌 가구 주된 전입 사유</p>
      <div class="bars">${N.reasons.map(([l, v], i) => bar(l, v / N.reasons[0][1] * 100, v + "%", i === 0 ? "hi" : "")).join("")}</div>
      <ul class="list">
        <li>귀촌은 ‘커리어를 멈추는 선택’에서 ‘커리어를 옮기는 선택’으로 바뀌고 있습니다.</li>
        <li>귀농인 셋 중 하나는 다른 일을 함께합니다. 내 커리어가 듀얼 커리어의 출발점이 됩니다.</li>
      </ul>
      ${src(N.source, N.base, N.url)}
    </div>
    <div class="panel">
      <h3>가평의 커리어 기회 맵</h3>
      <p class="hint">공공데이터 수치 · 매칭 가능한 커리어는 스키마빌리지의 해석</p>
      <div class="need">
        ${D.needs.map(n => `<div><b>${esc(n.area)}</b><strong>${esc(n.value)}</strong><p>${esc(n.label)} → <i>${esc(n.skills)}</i></p></div>`).join("")}
      </div>
      <p class="src">수치 출처: 국가데이터처 생활인구 분석 · 행정안전부 주민등록 인구통계</p>
    </div>
  </div>`;
}

const views = { "t-work": viewWork, "t-stay": viewStay, "t-pop": viewPop };
const dash = $("#dash");
function grow() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    dash.querySelectorAll("[data-w]").forEach(e => e.style.width = e.dataset.w + "%");
    dash.querySelectorAll("[data-h]").forEach(e => e.style.height = e.dataset.h + "%");
  }));
}
function area(i) {
  const a = P.areas[i], card = $("#area-card");
  if (!card) return;
  document.querySelectorAll("#areas .bar").forEach(b => b.setAttribute("aria-pressed", b.dataset.i == i));
  card.innerHTML = `<b>${esc(a.name)}</b><p>${esc(a.note)}<br>주민 ${fmt(a.pop)}명 · 군 인구의 ${(a.pop / P.total * 100).toFixed(1)}% · 평균 ${a.age}세</p>`;
}
let seen = false;
function show(id) {
  document.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-selected", b.id === id));
  dash.innerHTML = views[id]();
  area(0);
  if (seen) grow();
}
document.querySelector(".tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(b.id); });
document.querySelector(".tabs").addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const tabs = [...document.querySelectorAll(".tabs button")];
  const i = tabs.findIndex(t => t.getAttribute("aria-selected") === "true");
  const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
  n.focus(); show(n.id);
});
dash.addEventListener("click", e => { const b = e.target.closest("#areas .bar"); if (b) area(+b.dataset.i); });
show("t-work");

$("#apis").innerHTML = D.apis.map(a => `<a class="api" href="${esc(a.url)}" target="_blank" rel="noopener"><span>${esc(a.org)} · 연동 예정</span><b>${esc(a.name)}</b><p>${esc(a.desc)}</p></a>`).join("");
$("#updated").textContent = "인사이트 최종 점검 " + D.updated + " · 수치는 assets/data.js 한 곳에서 관리합니다.";

/* 화면에 들어오면 나타나기 + 그래프 채우기 */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("on");
  io.unobserve(e.target);
}), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));
const dio = new IntersectionObserver(es => { if (es[0].isIntersecting) { seen = true; grow(); dio.disconnect(); } }, { threshold: .15 });
dio.observe(dash);

/* ===== 신청 폼: 나의 스키마(해온 일·능력) + 신청 정보 ===== */
const form = $("#form"), msg = $("#form-msg"), C = D.config;
const v = id => $(id).value.trim();
const modes = () => [...document.querySelectorAll("#f-mode input:checked")].map(x => x.value);
const cardText = $("#card-text"), cardMeta = $("#card-meta"), copyBtn = $("#f-copy");

function renderCard() {
  const c = v("#f-career"), k = v("#f-skill"), n = v("#f-next"), m = modes();
  if (!c && !k) { cardText.textContent = "위에 적으면 여기에 카드가 만들어집니다."; cardText.classList.add("empty"); cardMeta.textContent = ""; return; }
  cardText.classList.remove("empty");
  cardText.textContent = (c || "나의 커리어") + "  →  " + (n || "가평에서의 다음 일");
  cardMeta.textContent = [k ? "핵심 역량 · " + k : "", m.length ? "워크 스타일 · " + m.join(" · ") : ""].filter(Boolean).join("\n");
}
form.addEventListener("input", renderCard);
form.addEventListener("change", renderCard);
renderCard();

const cardPlain = () => `[MY SCHEMA CARD · 스키마빌리지]\n커리어: ${v("#f-career")}\n핵심 역량: ${v("#f-skill")}\n가평에서의 다음 일: ${v("#f-next") || "-"}\n워크 스타일: ${modes().join(", ") || "-"}\n허들: ${v("#f-worry") || "-"}\n작성일: ${new Date().toLocaleDateString("ko-KR")}`;
copyBtn.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(cardPlain()); copyBtn.textContent = "복사했습니다"; }
  catch { copyBtn.textContent = "복사할 수 없어요. 카드를 길게 눌러 복사해 주세요"; }
});

async function send(data) {
  const json = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
  // 1) 직접 지정한 접수 주소
  if (C.formEndpoint) { const r = await json(C.formEndpoint, data); return r.ok; }
  // 2) 이메일만 있으면 FormSubmit 으로 메일 접수 (정적 서버/GitHub Pages 에서도 동작)
  if (C.contactEmail) {
    const r = await json("https://formsubmit.co/ajax/" + encodeURIComponent(C.contactEmail), { ...data, _subject: "[스키마빌리지] 레지던시 지원 · " + data.이름, _template: "table", _captcha: "false" });
    const j = await r.json().catch(() => ({}));
    return r.ok && String(j.success) !== "false";
  }
  // 3) PHP 호스팅: 같은 폴더의 submit.php 가 서버에 저장(+메일)
  const r = await json("submit.php", data);
  const j = await r.json().catch(() => ({}));
  return r.ok && j.ok === true;
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  msg.className = "form-msg";
  const fail = (t, el) => { msg.textContent = t; if (el) $(el).focus(); };
  if (v("#f-career").length < 2) return fail("먼저 ‘나의 커리어’를 적어주세요.", "#f-career");
  if (v("#f-skill").length < 5) return fail("‘핵심 역량’을 한 문장 이상 적어주세요.", "#f-skill");
  if (!v("#f-name")) return fail("이름을 입력해 주세요.", "#f-name");
  if (!/^[0-9\-\s+]{9,}$/.test(v("#f-phone"))) return fail("휴대폰 번호를 확인해 주세요.", "#f-phone");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("#f-email"))) return fail("이메일 주소를 확인해 주세요.", "#f-email");
  if (!$("#f-agree").checked) return fail("개인정보 수집에 동의해 주세요.", "#f-agree");
  if (v("#f-hp")) return; // 자동 등록 차단

  const data = {
    이름: v("#f-name"), 휴대폰: v("#f-phone"), 이메일: v("#f-email"),
    커리어: v("#f-career"), 핵심역량: v("#f-skill"), 다음일: v("#f-next"), 워크스타일: modes().join(", "), 허들: v("#f-worry"),
    레지던시: v("#f-length"), 희망시기: v("#f-when"), 신청일시: new Date().toLocaleString("ko-KR")
  };
  const btn = $("#f-submit"); btn.disabled = true; msg.textContent = "보내는 중…";
  let ok = false;
  try { ok = await send(data); } catch { ok = false; }
  btn.disabled = false;
  copyBtn.hidden = false;
  if (ok) {
    msg.className = "form-msg ok";
    msg.textContent = "지원이 접수됐습니다. 당신의 스키마에 맞는 가평의 기회를 먼저 매칭해 연락드리겠습니다.";
    btn.hidden = true;
  } else {
    msg.textContent = "지금은 온라인 지원이 연결되지 않았습니다. 아래 버튼으로 스키마 카드를 복사해 두시고" +
      (C.contactPhone ? ` ${C.contactPhone} 로 연락 주세요.` : (C.contactEmail ? ` ${C.contactEmail} 로 보내주세요.` : " 잠시 후 다시 시도해 주세요."));
  }
});
}

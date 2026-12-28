"use strict";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
let data = window.LAB,
  lab = data.lab[0],
  pi = data.pi[0];
const pages = {
  index: ["Home", "홈"],
  people: ["People", "구성원"],
  research: ["Research", "연구"],
  publications: ["Publications", "논문"],
  gallery: ["Gallery", "갤러리"],
  teaching: ["Teaching", "강의"],
  contact: ["Contact", "연락처"],
};
const page =
  Object.keys(pages).find(
    (key) => location.pathname.endsWith("/" + key + ".html") || location.pathname.endsWith("/" + key),
  ) || "index";
let lang = "en";
try {
  if (localStorage.getItem("scicom-lang") === "ko") lang = "ko";
} catch {}
// Separate local HTML files may use separate storage areas in file mode.
const requestedLang = new URLSearchParams(location.search).get("lang");
if (requestedLang === "ko" || requestedLang === "en") lang = requestedLang;
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const safe = (url) =>
  /^(https?:\/\/|mailto:|tel:|[^:/?#]+(?:[/?#]|$)|#)/i.test((url || "").trim()) ? esc(url) : "#";
const strings = [];
function t(en, ko) {
  return (
    '<span data-t="' +
    (strings.push([en || ko, ko || en]) - 1) +
    '">' +
    esc(lang === "ko" ? ko || en : en || ko) +
    "</span>"
  );
}
const tr = (item, prefix = "") =>
  t(item[prefix ? prefix + "_en" : "en"], item[prefix ? prefix + "_ko" : "ko"]);
const icons = {
  mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.3"/><path d="m3 6 9 7 9-7"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  book: '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  link: '<path d="M9 15l6-6M10 7l3-3a5 5 0 0 1 7 7l-3 3M14 17l-3 3a5 5 0 0 1-7-7l3-3"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
};
const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name] +
  "</svg>";
const ext = (url, html, cls = "") =>
  url
    ? '<a class="' +
      cls +
      '" href="' +
      safe(url) +
      '" target="_blank" rel="noopener noreferrer">' +
      html +
      "</a>"
    : html;
const email = (address) =>
  !address || address.startsWith("-@")
    ? t("Email unavailable", "이메일 미등록")
    : '<a href="mailto:' + esc(address) + '">' + esc(address) + "</a>";
const phone = () => '<a href="tel:' + esc(lab.phone) + '">' + esc(lab.phone) + "</a>";
const campus = () => tr(lab, "campus") + " <i></i> " + tr(lab, "branch");
const wordmark = '<a class="brand" href="index.html">SciCoM Lab</a>';
const header =
  '<header><div class="wrap bar">' +
  wordmark +
  '<nav id="nav">' +
  Object.entries(pages)
    .map(
      ([id, label]) =>
        '<a href="' +
        id +
        '.html" ' +
        (page === id ? 'aria-current="page"' : "") +
        ">" +
        t(...label) +
        "</a>",
    )
    .join("") +
  '</nav><div class="lang">' +
  icon("globe") +
  '<button lang="en" data-lang="en">EN</button><span></span><button lang="ko" data-lang="ko">한국어</button></div><button id="menu" aria-label="Menu / 메뉴" aria-controls="nav" aria-expanded="false">' +
  icon("menu") +
  "</button></div></header>";
const maps = () =>
  ext(lab.naver, t("Naver Map", "네이버 지도")) + " · " + ext(lab.google, t("Google Maps", "구글 지도"));
const headerStrings = strings.length;
const makeFooter = () =>
  '<footer><div class="wrap foot"><div><a href="index.html"><img width="174" src="media/SciCoM_logo_white.png" alt="SciCoM Lab"></a><div class="campus">' +
  campus() +
  "</div>" +
  (page === "index"
    ? '<a class="team-link" href="people.html">' + t("Meet the team", "구성원 보기") + "</a>"
    : "") +
  "</div><div><b>" +
  t("Contact Information", "연락처") +
  "</b>" +
  (page === "index" ? tr(lab, "invitation") + " " : "") +
  email(lab.email) +
  (page === "index" ? "<br>" : " · ") +
  phone() +
  "<br>" +
  tr(lab, "hours") +
  "</div><div><b>" +
  t("Address", "주소") +
  "</b>" +
  tr(lab, "address") +
  "<br>" +
  maps() +
  "</div></div></footer>";
const footer = makeFooter();
function home() {
  const types = { Award: "수상", Paper: "논문", Grant: "연구비", Event: "행사", People: "구성원" };
  const items = data.news
    .map((n, i) => {
      const d = new Date(n.date + "T12:00:00");
      const date = t(
        d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        n.date.replaceAll("-", ". ") + ".",
      );
      const text =
        '<time datetime="' +
        esc(n.date) +
        '">' +
        date +
        '</time><span class="tag ' +
        esc(n.type) +
        '">' +
        t(n.type, types[n.type]) +
        '</span><span class="story">' +
        tr(n) +
        "</span>" +
        (n.url ? icon("link") : "");
      return (
        "<li " +
        (i >= 5 ? "hidden" : "") +
        ">" +
        (n.url ? ext(n.url, text, "newsrow") : '<div class="newsrow">' + text + "</div>") +
        "</li>"
      );
    })
    .join("");
  return (
    '<section class="hero"><img class="campus-photo" fetchpriority="high" src="' +
    safe(lab.location) +
    '" alt="Yonsei University Mirae Campus"><div class="wrap"><div class="heroCopy"><div class="campus">' +
    campus() +
    "</div><h1>" +
    tr(lab) +
    "</h1><p>" +
    tr(lab, "intro") +
    '</p><div class="actions"><a class="btn primary" href="research.html">' +
    t("Explore Research", "연구 분야 보기") +
    '</a><a class="btn" href="contact.html">' +
    icon("mail") +
    t("Contact Us", "문의하기") +
    "</a></div></div></div></section>" +
    '<section class="wrap news" id="news"><div class="heading"><h2>' +
    t("Recent News", "최근 소식") +
    "</h2>" +
    (data.news.length > 5
      ? '<button id="more" aria-expanded="false">' +
        t("View all news", "전체 소식") +
        icon("plus") +
        "</button>"
      : "") +
    "</div><ul>" +
    items +
    "</ul></section>"
  );
}
const profiles = () => ext(lab.scholar, "Google Scholar") + " · " + ext(lab.gate, "ResearchGate");
const linkedPhoto = (p) =>
  p.photo ? '<img loading="lazy" src="' + safe(p.photo) + '" alt="' + esc(p.en) + '">' : "";
function team() {
  function members(group) {
    return (
      '<div class="members">' +
      data.people
        .filter((p) => p.group === group)
        .map(
          (p) =>
            "<article>" +
            linkedPhoto(p) +
            "<h3>" +
            tr(p) +
            "</h3>" +
            (p.period ? "<small>" + esc(p.period) + "</small>" : "") +
            (p.role_en ? "<b>" + tr(p, "role") + "</b>" : "") +
            "<p>" +
            tr(p, "area") +
            "</p><div>" +
            email(p.email) +
            "</div>" +
            (p.room
              ? "<small>" + t(p.room + " Changjo Hall", "창조관 " + p.room + "호") + "</small>"
              : "") +
            "</article>",
        )
        .join("") +
      "</div>"
    );
  }
  return (
    '<section id="principalinvestigator"><h2>' +
    t("Principal Investigator", "지도교수") +
    '</h2><div class="pi">' +
    linkedPhoto(pi) +
    "<div><h3>" +
    tr(pi) +
    "</h3><b>" +
    tr(pi, "role") +
    "</b><p>" +
    ext(pi.department, tr(pi, "department")) +
    "<br>" +
    ext(pi.college, tr(pi, "college")) +
    "<br>" +
    ext(pi.campus, campus()) +
    '</p><div class="bio">' +
    tr(pi, "career") +
    "</div><p>" +
    email(lab.email) +
    " · " +
    phone() +
    " · " +
    tr(pi, "room") +
    "</p>" +
    profiles() +
    '</div></div></section><section id="graduate"><h2>' +
    t("Participating Researchers", "참여 연구원") +
    "</h2>" +
    members("member") +
    '</section><details id="alumni"><summary><h2>' +
    t("Alumni", "졸업생 및 이전 구성원") +
    "</h2>" +
    icon("down") +
    "</summary>" +
    members("alumni") +
    "</details>"
  );
}
function research() {
  return (
    '<div id="statemet" class="statement"><h2>' +
    tr(lab) +
    "</h2><p>" +
    tr(data.statement[0]) +
    " " +
    email(lab.email) +
    '</p></div><div class="topics" id="nano"><aside><h3>' +
    t("Research Statement", "연구 분야") +
    "</h3>" +
    data.research.map((r) => '<a href="#' + esc(r.id) + '">' + tr(r) + "</a>").join("") +
    "</aside><div>" +
    data.research
      .map(
        (r) =>
          '<article id="' +
          esc(r.id) +
          '"><h2>' +
          tr(r) +
          "</h2>" +
          (r.model ? "<b>" + esc(r.model) + "</b>" : "") +
          "<figure>" +
          (r.video
            ? '<video src="' +
              safe(r.video) +
              '" controls muted loop playsinline preload="metadata" aria-label="' +
              esc(r.en) +
              '"></video>'
            : "") +
          "<figcaption>" +
          (r.source
            ? ext(r.source, t("Figure from 한국선급 (KRS)", "그림 출처 한국선급(KRS)")) + " · "
            : "") +
          ext(r.original, t("Original GIF", "원본 GIF")) +
          "</figcaption></figure><p>" +
          tr(r, "description") +
          "</p></article>",
      )
      .join("") +
    "</div></div>"
  );
}
const years = (items) => [...new Set(items.map((x) => x.year))].sort((a, b) => b - a);
const yearSelect = (items) =>
  '<select id="year" aria-label="Year / 연도"><option value="">All years</option>' +
  years(items)
    .map((y) => "<option>" + esc(y) + "</option>")
    .join("") +
  "</select>";
const publicationTypes = { Journal: "학술지", Conference: "학술대회" };

function paperRow(paper, index) {
  const { type, authors, url, originalLang, venue } = paper;
  const venueKo = venue
    .replace("Submitted", "투고")
    .replace("Accepted", "게재 승인")
    .replace("Ph.D. thesis", "박사학위 논문");
  const title = ext(url, tr(paper) + (url ? " " + icon("link") : ""));
  return `<article data-paper="${index}">
    <span class="tag ${esc(type)}">${t(type, publicationTypes[type])}</span>
    <div>
      <h3>${title}</h3>
      <div class="original" lang="${originalLang === "ko" ? "ko" : "en"}">${esc(paper[originalLang])}</div>
      <p>${esc(authors)}</p>
      <div class="venue">${t(venue, venueKo)}</div>
    </div>
  </article>`;
}

function publications() {
  const papers = data.publications;
  let html =
    '<div class="filters"><label class="search">' +
    icon("search") +
    '<input id="q" aria-label="Search / 검색" type="search"></label><select id="kind" aria-label="Type / 구분"><option value="">All types</option><option value="Journal">Journal</option><option value="Conference">Conference</option></select>' +
    yearSelect(papers) +
    ext(lab.papers, "Google Scholar", "btn") +
    '</div><p id="noresults" hidden>' +
    t(
      "No results. Try another title, author or year.",
      "검색 결과가 없습니다. 제목, 저자 또는 연도를 바꿔 보세요.",
    ) +
    "</p>";
  // Preserve the editor's order within each year, independent of publication type.
  const grouped = new Map(years(papers).map((year) => [year, []]));
  papers.forEach((paper, index) => grouped.get(paper.year).push(paperRow(paper, index)));
  for (const [year, rows] of grouped) {
    html += `<section class="pubyear" id="${esc(year)}">
      <h2>${esc(year)}</h2>
      <div>${rows.join("")}</div>
    </section>`;
  }
  return html;
}
function initPapers() {
  const index = data.publications.map((p) =>
    [...Object.values(p), publicationTypes[p.type]].join(" ").toLowerCase(),
  );
  function filter() {
    const words = $("#q").value.toLowerCase().trim().split(/\s+/);
    const y = $("#year").value,
      k = $("#kind").value;
    all("[data-paper]").forEach((a) => {
      const i = a.dataset.paper,
        p = data.publications[i];
      a.hidden = Boolean(
        (y && p.year !== y) || (k && p.type !== k) || !words.every((word) => index[i].includes(word)),
      );
    });
    all(".pubyear").forEach((el) => (el.hidden = !el.querySelector("article:not([hidden])")));
    $("#noresults").hidden = Boolean($(".pubyear:not([hidden])"));
  }
  all(".filters input,.filters select").forEach((el) => (el.oninput = filter));
}
function gallery() {
  return (
    '<div class="filters">' +
    yearSelect(data.gallery) +
    '<span id="count"></span></div><div id="imagegallery1" class="photos">' +
    data.gallery
      .map(
        (g, i) =>
          '<button data-photo="' +
          i +
          '"><img loading="lazy" src="' +
          safe(g.thumbnail || g.photo) +
          '" alt=""><span>' +
          tr(g) +
          "</span></button>",
      )
      .join("") +
    '</div><dialog aria-label="Gallery / 사진"><div class="viewer"><button id="close" aria-label="Close / 닫기">' +
    icon("close") +
    '</button><button id="prev" aria-label="Previous / 이전">' +
    icon("prev") +
    '</button><img id="full" alt=""><button id="next" aria-label="Next / 다음">' +
    icon("next") +
    '</button><div id="caption"></div></div></dialog>'
  );
}
function initGallery() {
  const modal = $("dialog"),
    photos = all("[data-photo]");
  let active, visible;
  function filter() {
    const year = $("#year").value;
    photos.forEach((b, i) => (b.hidden = Boolean(year && data.gallery[i].year !== year)));
    visible = photos.filter((b) => !b.hidden);
    $("#count").innerHTML = t(visible.length + " photos", "사진 " + visible.length + "장");
  }
  filter();
  $("#year").oninput = filter;
  function show(index) {
    active = (index + visible.length) % visible.length;
    const g = data.gallery[visible[active].dataset.photo];
    $("#full").src = g.photo;
    $("#caption").innerHTML =
      "<small>" +
      (active + 1) +
      " / " +
      visible.length +
      "</small> " +
      tr(g) +
      " " +
      ext(g.original || g.photo, t("Original", "원본 보기"));
    if (!modal.open) modal.showModal();
  }
  photos.forEach((b) => (b.onclick = () => show(visible.indexOf(b))));
  $("#prev").onclick = () => show(active - 1);
  $("#next").onclick = () => show(active + 1);
  $("#close").onclick = () => modal.close();
  modal.onclick = (e) => {
    if (e.target === modal) modal.close();
  };
  modal.onkeydown = (e) => {
    if (e.key === "ArrowLeft") show(active - 1);
    if (e.key === "ArrowRight") show(active + 1);
  };
  let start;
  modal.ontouchstart = (e) => (start = e.touches[0].clientX);
  modal.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 60) show(active - Math.sign(dx));
  };
}
function teaching() {
  return years(data.teaching)
    .map(
      (y) =>
        '<section class="courses" id="' +
        esc(y) +
        '"><h2>' +
        esc(y) +
        "</h2>" +
        ["Spring", "Fall"]
          .map((term) => {
            const courses = data.teaching.filter((c) => c.year === y && c.term === term);
            return courses.length
              ? "<div><h3>" +
                  (term === "Fall" ? t("Fall", "2학기") : t("Spring", "1학기")) +
                  "</h3><ol>" +
                  courses.map((c) => "<li>" + ext(c.url, tr(c)) + "</li>").join("") +
                  "</ol></div>"
              : "";
          })
          .join("") +
        "</section>",
    )
    .join("");
}
function contact() {
  return (
    '<section class="contact"><div><h3>' +
    t("Address", "주소") +
    "</h3><p>" +
    tr(lab, "address") +
    "</p>" +
    maps() +
    "<h3>" +
    t("Phone & Email", "전화 및 이메일") +
    "</h3>" +
    phone() +
    "<br>" +
    email(lab.email) +
    "<h3>" +
    t("Office Hours", "업무 시간") +
    "</h3><p>" +
    tr(lab, "hours") +
    "</p><h3>" +
    t("Profiles & Links", "프로필 및 관련 링크") +
    "</h3>" +
    profiles() +
    "<br>" +
    ext(lab.facebook, "Facebook") +
    " · " +
    ext(lab.linkedin, "LinkedIn") +
    '</div><div><img src="' +
    safe(lab.location) +
    '" alt="Yonsei University Mirae Campus"><details id="map"><summary>' +
    t("Show campus map", "캠퍼스 지도 보기") +
    icon("down") +
    '</summary><div id="map-frame"></div></details></div></section>'
  );
}

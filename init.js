const views = { index: home, people: team, research, publications, gallery, teaching, contact };
const renderMain = () =>
  page === "index"
    ? home()
    : '<div class="wrap inner"><h1>' + t(...pages[page]) + "</h1>" + views[page]() + "</div>";
document.body.innerHTML = header + "<main>" + renderMain() + "</main>" + footer;
function language(code) {
  lang = code;
  document.documentElement.lang = code;
  if (location.protocol === "file:") {
    all('a[href*=".html"]').forEach((a) => {
      if (a.protocol === "file:") a.search = "?lang=" + code;
    });
  }
  if (location.search.includes("lang=") && requestedLang !== code) {
    try {
      history.replaceState(null, "", location.pathname + location.hash);
    } catch {}
  }
  try {
    localStorage.setItem("scicom-lang", lang);
  } catch {}
  all("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  all("[data-t]").forEach((el) => {
    const s = strings[el.dataset.t][+(lang === "ko")];
    if (el.textContent !== s) el.textContent = s;
  });
  document.title = pages[page][+(lang === "ko")] + " · SciCoM Lab | " + lab["campus_" + lang];
  if ($("#year")) $("#year").options[0].text = lang === "ko" ? "전체 연도" : "All years";
  if ($("#kind"))
    [...$("#kind").options].forEach(
      (o, i) =>
        (o.text = (
          lang === "ko" ? ["전체 구분", "학술지", "학술대회"] : ["All types", "Journal", "Conference"]
        )[i]),
    );
  if ($("#q"))
    $("#q").placeholder = lang === "ko" ? "제목, 저자, 학술지 검색" : "Search titles, authors or venues";
}
language(lang);
all("[data-lang]").forEach((b) => (b.onclick = () => language(b.dataset.lang)));
const menuButton = $("#menu");
const navigation = $("#nav");
const menuHeader = $("header");
const menuIsOpen = () => navigation.classList.contains("open");
function menu(open) {
  if (menuIsOpen() === open) return;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.innerHTML = icon(open ? "close" : "menu");
  navigation.classList.toggle("open", open);
}
menuButton.addEventListener("click", (e) => {
  menu(!menuIsOpen());
  if (menuIsOpen() && e.detail === 0) navigation.querySelector("a").focus();
});
navigation.addEventListener("click", () => menu(false));
matchMedia("(max-width: 990px)").addEventListener("change", () => menu(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuIsOpen()) {
    menu(false);
    menuButton.focus();
  }
});
document.addEventListener("click", (e) => {
  // The original click path survives replacing the menu icon during this click.
  if (menuIsOpen() && !e.composedPath().includes(menuHeader)) menu(false);
});
let observer;
function bindMain(initial) {
  observer?.disconnect();
  if ($("#more"))
    $("#more").onclick = function () {
      const show = this.getAttribute("aria-expanded") === "false";
      this.setAttribute("aria-expanded", show);
      this.innerHTML = (show ? t("Show less", "접기") : t("View all news", "전체 소식")) + icon("plus");
      all(".news li")
        .slice(5)
        .forEach((li) => (li.hidden = !show));
    };
  if (page === "publications") initPapers();
  if (page === "gallery") initGallery();
  if (initial && location.hash) {
    const hash = decodeURIComponent(location.hash.slice(1));
    // Old conference links used a "c" suffix on their year anchors.
    const id = page === "publications" ? hash.replace(/^(\d{4})c$/, "$1") : hash;
    const target = document.getElementById(
      {
        published: "kind",
        refereed: "kind",
        "medical digital twin": "cryoflow",
        undergraduate: "graduate",
        "alumni-list": "alumni",
        "2019-2022": "2022",
      }[id] || id,
    );
    if (target) {
      if (target.tagName === "DETAILS") target.open = true;
      target.scrollIntoView();
    }
  }
  if ($("#map"))
    $("#map").ontoggle = () => {
      if ($("#map").open && !$("iframe"))
        $("#map-frame").innerHTML =
          '<iframe title="Changjo Hall" src="' + safe(lab.embed) + '" allowfullscreen></iframe>';
    };
  if (page === "research" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    observer = new IntersectionObserver((entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          target.play().catch(() => {});
          observer.unobserve(target);
        }
      }),
    );
    all("video").forEach((v) => observer.observe(v));
  }
}
bindMain(true);

// Refresh only a changed view. Leave the header and its listeners in place.
function refreshSite(next) {
  const sections = {
    index: ["news"],
    people: ["people", "pi"],
    research: ["research", "statement"],
    publications: ["publications"],
    gallery: ["gallery"],
    teaching: ["teaching"],
    contact: [],
  };
  if (!["lab", ...sections[page]].some((key) => JSON.stringify(data[key]) !== JSON.stringify(next[key])))
    return;

  const filters = all(".filters input,.filters select").map((el) => [el.id, el.value]);
  const active = document.activeElement;
  const selection = active?.id === "q" && [active.selectionStart, active.selectionEnd];
  const expanded = $("#more")?.getAttribute("aria-expanded") === "true";
  const opened = all("details[open]").map((el) => el.id);
  const scroll = window.scrollY;
  const previous = data;
  const translations = strings.splice(headerStrings);
  let mainHTML, footerHTML;
  try {
    data = next;
    lab = data.lab[0];
    pi = data.pi[0];
    footerHTML = makeFooter();
    mainHTML = renderMain();
  } catch (error) {
    data = previous;
    lab = data.lab[0];
    pi = data.pi[0];
    strings.length = headerStrings;
    strings.push(...translations);
    throw error;
  }
  $("main").innerHTML = mainHTML;
  $("footer").outerHTML = footerHTML;
  bindMain(false);
  language(lang);
  for (const [id, value] of filters) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.value = value;
    if (el.selectedIndex === -1) el.value = "";
  }
  $(".filters input,.filters select")?.dispatchEvent(new Event("input"));
  for (const id of opened) {
    const el = document.getElementById(id);
    if (el) el.open = true;
  }
  if (expanded) $("#more")?.click();
  if (active?.id && !active.isConnected) {
    const replacement = document.getElementById(active.id);
    replacement?.focus({ preventScroll: true });
    if (selection) replacement?.setSelectionRange(...selection);
  }
  window.scrollTo({ top: scroll, behavior: "instant" });
}

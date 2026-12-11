const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// Videos marked data-auto load and play (muted, looping) only while on screen, so the page itself loads light.
const playIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
}), {rootMargin: "120px 0px"});
$$("video[data-auto]").forEach(v => playIO.observe(v));

// Fade content in as it scrolls into view
const revealIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
}), {rootMargin: "0px 0px -6% 0px"});
$$(".reveal").forEach(el => revealIO.observe(el));

// The scroll line along the top, and the section being read in the nav
const links = $$(".side-nav a"), sections = links.map(a => $(a.getAttribute("href")));
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.width = (max > 0 ? scrollY / max * 100 : 0).toFixed(2) + "%";
  const y = innerHeight * .35;
  let cur = null;
  for (const s of sections) if (s.getBoundingClientRect().top <= y) cur = s;
  links.forEach(a => a.classList.toggle("active", !!cur && a.getAttribute("href") == "#" + cur.id));
}
addEventListener("scroll", onScroll, {passive: true});
addEventListener("resize", onScroll);
onScroll();

// The demo: a big play button, then the native controls (with sound)
const demo = $("#demoVideo"), demoPlay = $("#demoPlay");
demoPlay.addEventListener("click", () => {
  demoPlay.classList.add("hide"); demo.controls = true;
  demo.play().catch(() => { demo.muted = true; demo.play().catch(() => {}); });   // a browser that refuses sound: muted
});
demo.addEventListener("ended", () => { demo.controls = false; demoPlay.classList.remove("hide"); });

// Click a video to watch it large, with the same caption as under it on the page: the figure's figcaption, or the
// .caption paragraph right after the card (the method blocks); none if the video has no caption
const lb = $("#lightbox"), lbv = $("#lbVideo");
function captionOf(card) {
  const cap = card.closest("figure")?.querySelector("figcaption");
  if (cap) return cap.innerHTML;
  const next = card.nextElementSibling;
  return next && next.matches(".caption") ? next.innerHTML : "";
}
function openLB(card) {
  const v = card.querySelector("video");
  lbv.src = card.querySelector("source").getAttribute("src"); lbv.muted = true;
  $("#lbCap").innerHTML = captionOf(card);
  lb.hidden = false; document.body.style.overflow = "hidden";
  lbv.currentTime = v.currentTime || 0; lbv.play().catch(() => {});
}
function closeLB() { lb.hidden = true; lbv.pause(); lbv.removeAttribute("src"); lbv.load(); document.body.style.overflow = ""; }
$$(".card").forEach(c => c.addEventListener("click", () => openLB(c)));
$("#lbClose").addEventListener("click", closeLB);
lb.addEventListener("click", e => { if (e.target == lb) closeLB(); });
addEventListener("keydown", e => { if (e.key == "Escape" && !lb.hidden) closeLB(); });

// BibTeX: copy to the clipboard
$("#copyBib").addEventListener("click", async e => {
  try { await navigator.clipboard.writeText($("#bibText").textContent); e.target.textContent = "Copied"; }
  catch { e.target.textContent = "Select and copy"; }
  setTimeout(() => e.target.textContent = "Copy", 1600);
});

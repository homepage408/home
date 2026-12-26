const akar = document.documentElement;
const ambil = (id) => document.getElementById(id);
const gerakBoleh = !matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Tema terang dan gelap ---------- */
const tombolTema = ambil("tema");
function terapkanTema(tema) {
  akar.dataset.tema = tema;
  tombolTema.setAttribute("aria-label", tema === "gelap" ? "Pakai tema terang" : "Pakai tema gelap");
  document.querySelector('meta[name="theme-color"]').content = tema === "gelap" ? "#0e0d0b" : "#fbf8f2";
}
terapkanTema(akar.dataset.tema || "terang");
tombolTema.hidden = false;
tombolTema.addEventListener("click", () => {
  const tema = akar.dataset.tema === "gelap" ? "terang" : "gelap";
  terapkanTema(tema);
  try { localStorage.setItem("tema", tema); } catch {} // mode privat bisa menolak
});

/* ---------- Menu ---------- */
const menu = ambil("menu");
const tombolMenu = ambil("buka-menu");
function aturMenu(buka) {
  menu.classList.toggle("terbuka", buka);
  akar.classList.toggle("menu-terbuka", buka);
  tombolMenu.setAttribute("aria-expanded", buka);
  tombolMenu.setAttribute("aria-label", buka ? "Tutup menu" : "Buka menu");
}
tombolMenu.hidden = false;
tombolMenu.addEventListener("click", () => aturMenu(!menu.classList.contains("terbuka")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) aturMenu(false); });
document.addEventListener("click", (e) => {
  if (!e.target.closest(".menu, .rel-kanan")) aturMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("terbuka")) { aturMenu(false); tombolMenu.focus(); }
});

/* ---------- Foto proyek: terbuka sekali saat terlihat ---------- */
// Yang diamati kartunya, karena fotonya sendiri masih terpotong habis di awal
const pengamat = new IntersectionObserver((daftar) => {
  for (const { target, isIntersecting } of daftar) {
    if (!isIntersecting) continue;
    target.querySelector(".gambar").classList.add("terlihat");
    pengamat.unobserve(target);
  }
}, { threshold: 0.15 });
document.querySelectorAll(".kisi article").forEach((k) => pengamat.observe(k));

/* ---------- Gerak yang mengikuti gulir ---------- */
const cerita = ambil("menyala");
const foto = ambil("foto-lebar");
const kaki = ambil("kontak");
let kata = [];
let menunggu = false;
if (gerakBoleh) {
  cerita.innerHTML = cerita.textContent.split(" ").map((k) => `<span>${k}</span>`).join(" ");
  kata = [...cerita.children];
}
const batasi = (n) => Math.min(1, Math.max(0, n));

function perbarui() {
  menunggu = false;
  const tinggi = innerHeight;
  const atasKaki = kaki.getBoundingClientRect().top;
  akar.classList.toggle("kiri-di-kaki", atasKaki < tinggi - 30);
  akar.classList.toggle("kanan-di-kaki", atasKaki < 80);
  if (!gerakBoleh) return;

  if (scrollY < tinggi * 1.5) akar.style.setProperty("--gulir", scrollY);

  const c = cerita.getBoundingClientRect();
  const maju = batasi((tinggi * 0.85 - c.top) / (c.height + tinggi * 0.3));
  kata.forEach((k, i) => k.classList.toggle("nyala", i < maju * kata.length));

  const f = foto.getBoundingClientRect();
  foto.style.setProperty("--tutup", (1 - batasi((tinggi - f.top) / (tinggi * 0.8))).toFixed(3));
}
function jadwalkan() {
  if (!menunggu) { menunggu = true; requestAnimationFrame(perbarui); }
}
addEventListener("scroll", jadwalkan, { passive: true });
addEventListener("resize", jadwalkan);
perbarui();

/* ---------- Salin alamat email ---------- */
if (navigator.clipboard) {
  const tombolSalin = ambil("salin");
  tombolSalin.hidden = false;
  tombolSalin.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("setiawanteguh1304@gmail.com");
      ambil("kabar").textContent = "Sudah disalin.";
    } catch {
      ambil("kabar").textContent = "Belum bisa disalin. Blok alamat di atas, lalu salin manual.";
    }
  });
}

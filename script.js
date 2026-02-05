console.log("JS başladı");

// ================= ELEMENTLER =================
const input = document.getElementById("hedefInput");
const ekleBtn = document.getElementById("ekleBtn");
const liste = document.getElementById("liste");
const tamamlananListe = document.getElementById("tamamlananListe");
const toplamSpan = document.getElementById("toplam");
const tamamlananSpan = document.getElementById("tamamlanan");
const temaBtn = document.getElementById("temaBtn");
const body = document.body;

// ================= VERİLER =================
let hedefler = JSON.parse(localStorage.getItem("hedefler")) || [];
let tamamlanan = JSON.parse(localStorage.getItem("tamamlanan")) || [];

// ================= GÜN KONTROLÜ =================
const bugun = new Date().toLocaleDateString();
const kayitliGun = localStorage.getItem("gun");

if (kayitliGun && kayitliGun !== bugun) {
  localStorage.removeItem("hedefler");
  localStorage.removeItem("tamamlanan");
}
localStorage.setItem("gun", bugun);

// ================= KAYDET =================
function kaydet() {
  localStorage.setItem("hedefler", JSON.stringify(hedefler));
  localStorage.setItem("tamamlanan", JSON.stringify(tamamlanan));
}

// ================= RENDER =================
function render() {
  liste.innerHTML = "";
  tamamlananListe.innerHTML = "";

  hedefler.forEach((hedef, index) => {
    const li = document.createElement("li");
    li.textContent = hedef;

    // Mobil / PC swipe (basit)
    let startX = 0;

    li.addEventListener("touchstart", e => startX = e.touches[0].clientX);
    li.addEventListener("touchend", e => handleSwipe(e.changedTouches[0].clientX - startX));
    li.addEventListener("mousedown", e => startX = e.clientX);
    li.addEventListener("mouseup", e => handleSwipe(e.clientX - startX));

    function handleSwipe(diff) {
      // Sağ → Tamamlandı
      if (diff > 80) {
        tamamlanan.push(hedef);
        hedefler.splice(index, 1);
        kaydet();
        render();
      }
      // Sol → Sil
      if (diff < -80) {
        hedefler.splice(index, 1);
        kaydet();
        render();
      }
    }

    liste.appendChild(li);
  });

  tamamlanan.forEach(h => {
    const li = document.createElement("li");
    li.textContent = h;
    li.classList.add("tamamlandi");
    tamamlananListe.appendChild(li);
  });

  toplamSpan.textContent = hedefler.length + tamamlanan.length;
  tamamlananSpan.textContent = tamamlanan.length;
}

// ================= EKLE =================
ekleBtn.onclick = () => {
  if (input.value.trim() === "") return;
  hedefler.push(input.value.trim());
  input.value = "";
  kaydet();
  render();
};

// ================= TEMA =================
temaBtn.onclick = () => {
  body.classList.toggle("dark");
  localStorage.setItem(
    "tema",
    body.classList.contains("dark") ? "dark" : "light"
  );
};

if (localStorage.getItem("tema") === "dark") {
  body.classList.add("dark");
}

// ================= SERVICE WORKER =================
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js')
    .then(() => console.log('Service Worker aktif ✅'))
    .catch(err => console.log('Service Worker hatası ❌', err));
}

// ================= BİLDİRİM (TEK SEFER) =================
function bildirimGoster(msg) {
  if (Notification.permission === 'granted') {
    new Notification(msg);
  } else if (Notification.permission === 'default') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') new Notification(msg);
    });
  }
}

// Test butonu veya otomatik kullanım için
// bildirimGoster("Hedeflerinizi kontrol edin!");
render();

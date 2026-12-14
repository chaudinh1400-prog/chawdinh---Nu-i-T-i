/* ================= CẤU HÌNH — CHỈ CẦN SỬA Ở ĐÂY ================= */
const CONFIG = {
  bank: { name: "TECHCOMBANK", account: "19076456180016", holder: "DINH BAO CHAU", note: "NUOI TOI" },

  // Ảnh QR ở phần "Trạm tiếp tế yêu thương"
  qrMain: "qr-techcombank.png",

  // Danh sách món: thêm đường dẫn ảnh QR vào trường "qr" (vd: "qr/mi-goi.jpg")
  dishes: [
    { emoji: "🍜", name: "Mì gói",   price: 15000, qr: "qrmi-goi.png" },
    { emoji: "🍚", name: "Cơm sườn", price: 35000, qr: "qrcơm-sườn.png" },
    { emoji: "🥣", name: "Tô phở",   price: 50000, qr: "qrphở.png" },
    { emoji: "🧋", name: "Trà sữa",  price: 30000, qr: "qrtrà-sữa.png" },
  ],

  wall: [
    ["🍚", "Ăn no rồi nhớ học bài nha!"],
    ["🧋", "Tài trợ tinh thần bằng một chiếc trà sữa tưởng tượng."],
    ["🫶", "Chúc dự án sớm thoát cảnh mì gói cuối tháng."],
  ],

  feeds: {
    feed:  { amount: 18, msg: "Đã nhận được một suất ăn tinh thần! 🍜" },
    snack: { amount: 9,  msg: "Bánh tưởng tượng ngon quá, cảm ơn nha! 🍪" },
  },

  moods: [
    ["🥺", "Đói đến mức nhìn chữ cũng thấy thành đồ ăn", "Bụng đang phát tín hiệu SOS. Xin hãy gửi chút năng lượng tích cực!"],
    ["😐", "Đã có dấu hiệu hồi sinh", "Một chút động viên đã được tiếp nhận. Nhưng bụng vẫn còn hơi réo."],
    ["😋", "Tinh thần đã khá hơn!", "Trong trí tưởng tượng, mình vừa ăn một tô phở siêu to."],
    ["🤩", "NO BỤNG – SÁNG MẮT – YÊU ĐỜI", "Cảm ơn bạn! Năng lượng tích cực đang tràn về."],
    ["👑", "ĐẠI GIA BỤNG NO XIN CHÀO", "Bạn vừa mở khóa trạng thái no bụng cấp huyền thoại!"],
  ],
};

/* ======================= HÀM TIỆN ÍCH ======================= */
const $ = (id) => document.getElementById(id);
const fmtMoney = (n) => n.toLocaleString("vi-VN") + " VND";
const fmtAccount = (s) => s.replace(/(\d{4})(?=\d)/g, "$1 ");
const noAccent = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toUpperCase();

const bankRow = (label, text, copy) => `
  <div class="bank-row">
    <div><span>${label}</span><strong>${text}</strong></div>
    <button class="copy" data-copy="${copy}">SAO CHÉP</button>
  </div>`;

const bankRows = ({ name, account, holder }, extra = "") => extra +
  bankRow("Ngân hàng", name, name) +
  bankRow("Số tài khoản", fmtAccount(account), account) +
  bankRow("Chủ tài khoản", holder, holder);

function showImage(box, src, alt) {
  const fallback = "<small>Chưa có ảnh QR.<br>Hãy thêm đường dẫn ảnh vào <b>script.js</b>.</small>";
  if (!src) return void (box.innerHTML = fallback);
  const img = new Image();
  img.alt = alt;
  img.onerror = () => (box.innerHTML = fallback);
  img.src = src;
  box.replaceChildren(img);
}

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2300);
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const box = Object.assign(document.createElement("textarea"), { value });
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    if (!ok) return toast("Không sao chép được, bạn hãy sao chép thủ công nhé!");
  }
  toast("Đã sao chép: " + value);
}

function confetti() {
  const icons = ["✨", "⭐", "🍜", "💖", "🍚"];
  for (let i = 0; i < 24; i++) {
    const bit = document.createElement("div");
    bit.className = "confetti";
    bit.textContent = icons[Math.floor(Math.random() * icons.length)];
    bit.style.cssText = `left:${Math.random() * 100}vw;animation-delay:${Math.random() * 0.45}s;font-size:${14 + Math.random() * 14}px`;
    document.body.appendChild(bit);
    setTimeout(() => bit.remove(), 2200);
  }
}

/* ======================= ĐỘ ĐÓI ======================= */
let hunger = 23;
function renderMood() {
  const [face, title, text] = CONFIG.moods[Math.min(4, Math.floor(hunger / 25))];
  $("face").textContent = face;
  $("statusTitle").textContent = title;
  $("statusText").textContent = text;
  $("hungerBar").style.width = hunger + "%";
  $("hungerValue").textContent = hunger + "%";
}

/* ======================= POPUP QR MÓN ======================= */
function openDish(d) {
  const { bank } = CONFIG;
  $("mTitle").textContent = `${d.emoji} ${d.name}`;
  $("mAmount").textContent = fmtMoney(d.price);
  showImage($("mQr"), d.qr, "Mã QR chuyển khoản " + d.name);
  const note = `${bank.note} ${noAccent(d.name)}`;
  $("mBank").innerHTML =
    bankRow("Số tiền", fmtMoney(d.price), d.price) +
    bankRow("Số tài khoản", fmtAccount(bank.account), bank.account) +
    bankRow("Nội dung chuyển khoản", note, note);
  $("overlay").classList.add("open");
}
const closeDish = () => $("overlay").classList.remove("open");

/* ======================= VẼ GIAO DIỆN ======================= */
function render() {
  const { bank } = CONFIG;
  $("menuList").innerHTML = CONFIG.dishes.map((d, i) => `
    <button type="button" class="card dish" data-dish="${i}">
      <div class="emoji">${d.emoji}</div>
      <h4>${d.name}</h4>
      <div class="price">${fmtMoney(d.price)}</div>
      <span class="hint">Bấm để nuôi 👉</span>
    </button>`).join("");

  $("bankList").innerHTML = bankRows(bank) + bankRow("Nội dung chuyển khoản", bank.note, bank.note);
  $("bankNote").innerHTML = `💛 Nội dung chuyển khoản: <strong>${bank.note}</strong>. Hãy kiểm tra tên người nhận <strong>${bank.holder}</strong> và số tài khoản trước khi xác nhận giao dịch.`;
  showImage($("mainQr"), CONFIG.qrMain, "Mã QR chuyển khoản " + bank.name);

  $("wall").innerHTML = CONFIG.wall.map(([e, t]) =>
    `<article class="card"><div class="emoji">${e}</div><p>“${t}”</p></article>`).join("");

  renderMood();
}

/* ======================= SỰ KIỆN (1 chỗ duy nhất) ======================= */
document.addEventListener("click", (e) => {
  const el = (sel) => e.target.closest(sel);
  if (el("[data-copy]")) return copyText(el("[data-copy]").dataset.copy);
  if (el("[data-dish]")) return openDish(CONFIG.dishes[el("[data-dish]").dataset.dish]);
  if (el("[data-feed]")) {
    const f = CONFIG.feeds[el("[data-feed]").dataset.feed];
    hunger = Math.min(100, hunger + f.amount);
    renderMood(); confetti(); return toast(f.msg);
  }
  if (el("[data-done]")) { closeDish(); confetti(); return toast("Cảm ơn bạn nhiều lắm! ❤️"); }
  if (el("[data-close]") || e.target === $("overlay")) closeDish();
});
document.addEventListener("keydown", (e) => e.key === "Escape" && closeDish());

render();

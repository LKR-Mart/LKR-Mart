const WHATSAPP_NUMBER = "918252948358";

const PRODUCTS = [
  {
    id: 1, name: "Aashirvaad Chakki Atta", unit: "5 kg", price: 235, mrp: 270,
    category: "Atta & Rice", hot: true, eta: "20 min",
    img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&q=80",
    desc: "100% pure whole wheat chakki atta for soft rotis. Packed fresh for Lakhisarai households."
  },
  {
    id: 2, name: "Sudha Gold Fresh Milk", unit: "500 ml", price: 33, mrp: 34,
    category: "Dairy", hot: true, eta: "15 min",
    img: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&q=80",
    desc: "Full cream fresh milk delivered chilled in the morning and evening."
  },
  {
    id: 3, name: "Fortune Mustard Oil", unit: "1 L", price: 158, mrp: 185,
    category: "Oil & Masala", hot: true, eta: "25 min",
    img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&q=80",
    desc: "Kachi ghani pure mustard oil with strong aroma for authentic Bihari cooking."
  },
  {
    id: 4, name: "Fresh Farm Tomatoes", unit: "1 kg", price: 38, mrp: 50,
    category: "Vegetables", hot: true, eta: "20 min",
    img: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=500&q=80",
    desc: "Hand-picked juicy red tomatoes sourced daily from local mandis."
  },
  {
    id: 5, name: "Basmati Rice Classic", unit: "1 kg", price: 96, mrp: 120,
    category: "Atta & Rice", hot: false, eta: "30 min",
    img: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=500&q=80",
    desc: "Long grain aromatic basmati rice, ideal for daily meals and biryani."
  },
  {
    id: 6, name: "Fresh Bananas", unit: "12 pcs", price: 48, mrp: 60,
    category: "Fruits", hot: false, eta: "25 min",
    img: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&q=80",
    desc: "Naturally sweet ripe bananas, packed carefully to avoid bruising."
  },
  {
    id: 7, name: "Tata Salt Vacuum", unit: "1 kg", price: 28, mrp: 30,
    category: "Oil & Masala", hot: false, eta: "25 min",
    img: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500&q=80",
    desc: "Iodised vacuum evaporated salt for everyday cooking."
  },
  {
    id: 8, name: "Aloo (Fresh Potatoes)", unit: "2 kg", price: 54, mrp: 70,
    category: "Vegetables", hot: true, eta: "20 min",
    img: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&q=80",
    desc: "Clean, firm local potatoes perfect for sabzi, paratha and bhujia."
  }
];

const CATEGORIES = ["All", "Atta & Rice", "Dairy", "Oil & Masala", "Vegetables", "Fruits"];

let state = {
  tab: "home",
  category: "All",
  search: "",
  cart: JSON.parse(localStorage.getItem("lkr_cart") || "{}"),
  favs: JSON.parse(localStorage.getItem("lkr_favs") || "[]"),
  orders: JSON.parse(localStorage.getItem("lkr_orders") || "[]"),
  coords: JSON.parse(localStorage.getItem("lkr_coords") || "null"),
  theme: localStorage.getItem("lkr_theme") || "light",
  activeProductId: null
};

function save() {
  localStorage.setItem("lkr_cart", JSON.stringify(state.cart));
  localStorage.setItem("lkr_favs", JSON.stringify(state.favs));
  localStorage.setItem("lkr_orders", JSON.stringify(state.orders));
  localStorage.setItem("lkr_theme", state.theme);
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.add("hidden"), 2200);
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  const toggle = document.getElementById("themeToggle");
  if (toggle) toggle.checked = state.theme === "dark";
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  save();
  applyTheme();
  showToast(state.theme === "dark" ? "Dark Mode ON" : "Light Mode ON");
}

function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${tab}`).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  renderAll();
}

function setCategory(cat) {
  state.category = cat;
  renderAll();
}

function updateQty(id, delta) {
  const next = (state.cart[id] || 0) + delta;
  if (next <= 0) delete state.cart[id];
  else state.cart[id] = next;
  save();
  renderAll();
  if (state.activeProductId === id) renderDetailAction(id);
}

function toggleFav(id) {
  if (state.favs.includes(id)) {
    state.favs = state.favs.filter(x => x !== id);
    showToast("Removed from Favourites");
  } else {
    state.favs.push(id);
    showToast("Added to Favourites ❤️");
  }
  save();
  renderAll();
  if (state.activeProductId === id) {
    document.getElementById("detailFavBtn").textContent = state.favs.includes(id) ? "❤️" : "♡";
  }
}

function productCardHTML(p) {
  const qty = state.cart[p.id] || 0;
  const fav = state.favs.includes(p.id);
  return `
    <div class="product-card">
      <div class="img-wrap" onclick="openDetail(${p.id})">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        <button class="fav-btn" onclick="event.stopPropagation(); toggleFav(${p.id})">${fav ? "❤️" : "♡"}</button>
      </div>
      <div class="p-body">
        <div class="p-name" onclick="openDetail(${p.id})">${p.name}</div>
        <div class="p-unit">${p.unit} • ⚡ ${p.eta}</div>
        <div class="p-bottom">
          <div><span class="price">₹${p.price}</span><span class="mrp">₹${p.mrp}</span></div>
          ${qty === 0
            ? `<button class="add-btn" onclick="updateQty(${p.id}, 1)">ADD</button>`
            : `<div class="stepper">
                 <button onclick="updateQty(${p.id}, -1)">−</button>
                 <span>${qty}</span>
                 <button onclick="updateQty(${p.id}, 1)">+</button>
               </div>`
          }
        </div>
      </div>
    </div>
  `;
}

function openDetail(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  state.activeProductId = id;
  document.getElementById("detailImg").src = p.img;
  document.getElementById("detailName").textContent = p.name;
  document.getElementById("detailUnit").textContent = `Pack Size: ${p.unit} • Category: ${p.category}`;
  document.getElementById("detailPrice").textContent = `₹${p.price}`;
  document.getElementById("detailMrp").textContent = `₹${p.mrp}`;
  document.getElementById("detailDesc").textContent = p.desc;
  document.getElementById("detailTag").textContent = `⚡ Delivery in ${p.eta}`;
  const favBtn = document.getElementById("detailFavBtn");
  favBtn.textContent = state.favs.includes(id) ? "❤️" : "♡";
  favBtn.onclick = () => toggleFav(id);
  renderDetailAction(id);
  document.getElementById("detailModal").classList.remove("hidden");
}

function renderDetailAction(id) {
  const qty = state.cart[id] || 0;
  const box = document.getElementById("detailAction");
  box.innerHTML = qty === 0
    ? `<button class="primary-btn" onclick="updateQty(${id}, 1)">Add to Cart</button>`
    : `<div class="stepper" style="justify-content:center; padding:10px; font-size:16px;">
         <button onclick="updateQty(${id}, -1)">−</button>
         <span style="margin:0 16px;">${qty} in Cart</span>
         <button onclick="updateQty(${id}, 1)">+</button>
       </div>`;
}

function hideDetail() {
  state.activeProductId = null;
  document.getElementById("detailModal").classList.add("hidden");
}

function closeDetail(e) {
  if (e.target.id === "detailModal") hideDetail();
}

function getCartSnapshot() {
  const items = Object.entries(state.cart).map(([id, qty]) => {
    const p = PRODUCTS.find(x => x.id === Number(id));
    return p ? { ...p, qty, lineTotal: p.price * qty } : null;
  }).filter(Boolean);

  const sub = items.reduce((s, x) => s + x.lineTotal, 0);
  const fee = sub >= 299 ? 0 : 15;
  return { items, sub, fee, total: sub + fee };
}

function renderCart() {
  const { items, sub, fee, total } = getCartSnapshot();
  const count = items.reduce((s, x) => s + x.qty, 0);
  const badge = document.getElementById("cartBadge");
  badge.textContent = count;
  badge.classList.toggle("hidden", count === 0);

  const container = document.getElementById("cartItems");
  const summary = document.getElementById("cartSummary");

  if (!items.length) {
    container.innerHTML = `<div class="empty">🛒 Aapka cart khali hai. Home se items add karein.</div>`;
    summary.classList.add("hidden");
    return;
  }

  document.getElementById("subTotal").textContent = `₹${sub}`;
  document.getElementById("deliveryFee").textContent = fee === 0 ? "FREE" : `₹${fee}`;
  document.getElementById("grandTotal").textContent = `₹${total}`;
  summary.classList.remove("hidden");

  container.innerHTML = items.map(x => `
    <div class="cart-row">
      <img src="${x.img}" alt="${x.name}" />
      <div class="cart-info">
        <div class="p-name">${x.name}</div>
        <div class="p-unit">${x.unit} • ₹${x.price} each = <strong>₹${x.lineTotal}</strong></div>
      </div>
      <div class="stepper">
        <button onclick="updateQty(${x.id}, -1)">−</button>
        <span>${x.qty}</span>
        <button onclick="updateQty(${x.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

function buildWhatsAppOrderText(orderId, items, sub, fee, total, pay, addr) {
  const itemBlocks = items.map((p, i) => [
    `${i + 1}. ${p.name} (${p.unit})`,
    `   Rate: ₹${p.price} x ${p.qty} = ₹${p.lineTotal}`,
    `   Photo: ${p.img}`
  ].join("\n")).join("\n\n");

  const mapLine = state.coords
    ? `Google Maps: https://maps.google.com/?q=${state.coords.lat},${state.coords.lon}`
    : "Google Maps: Location not shared";

  return [
    `🛒 *LKR MART — NEW ORDER*`,
    `Order ID: #${orderId}`,
    `--------------------------------`,
    itemBlocks,
    `--------------------------------`,
    `Items Total: ₹${sub}`,
    `Delivery Charge: ${fee === 0 ? "FREE" : `₹${fee}`}`,
    `*Grand Total: ₹${total}*`,
    `Payment Mode: ${pay}`,
    `Address: ${addr}`,
    mapLine
  ].join("\n");
}

function openWhatsAppWithText(text) {
  const cleanNumber = String(WHATSAPP_NUMBER).replace(/\D/g, "");
  const url = `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodeURIComponent(text)}`;
  window.location.href = url;
}

function placeOrder() {
  const { items, sub, fee, total } = getCartSnapshot();
  if (!items.length) return showToast("Cart khali hai.");

  const addr = document.getElementById("addressInput").value.trim() || "Lakhisarai 811311";
  const pay = document.querySelector('input[name="payMode"]:checked').value;
  const orderId = "LKR" + Date.now().toString().slice(-5);
  const mapLink = state.coords ? `https://maps.google.com/?q=${state.coords.lat},${state.coords.lon}` : "";

  state.orders.unshift({
    id: orderId,
    date: new Date().toLocaleDateString("en-IN"),
    total: `₹${total}`,
    pay,
    addr,
    mapLink,
    items: items.map(x => ({ name: x.name, unit: x.unit, price: x.price, qty: x.qty, lineTotal: x.lineTotal, img: x.img }))
  });
  state.cart = {};
  save();
  showToast("Order saved! WhatsApp par bhej rahe hain...");

  const msg = buildWhatsAppOrderText(orderId, items, sub, fee, total, pay, addr);
  openWhatsAppWithText(msg);
  switchTab("profile");
}

function orderOnWhatsApp() {
  const { items, sub, fee, total } = getCartSnapshot();
  if (!items.length) return showToast("Cart khali hai.");

  const addr = document.getElementById("addressInput").value.trim() || "Lakhisarai 811311";
  const pay = document.querySelector('input[name="payMode"]:checked').value;
  const orderId = "LKR" + Date.now().toString().slice(-5);
  const msg = buildWhatsAppOrderText(orderId, items, sub, fee, total, pay, addr);
  openWhatsAppWithText(msg);
}

function renderAll() {
  const q = state.search.toLowerCase();
  const filtered = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
  );

  const chipHTML = CATEGORIES.map(c =>
    `<button class="chip ${state.category === c ? "active" : ""}" onclick="setCategory('${c}')">${c}</button>`
  ).join("");
  document.getElementById("homeCategories").innerHTML = chipHTML;
  document.getElementById("categoryChips").innerHTML = chipHTML;

  const homeList = state.category === "All"
    ? filtered
    : filtered.filter(p => p.category === state.category);
  document.getElementById("homeProducts").innerHTML = homeList.map(productCardHTML).join("") || `<div class="empty">Koi item nahi mila</div>`;
  document.getElementById("categoryProducts").innerHTML = homeList.map(productCardHTML).join("") || `<div class="empty">Koi item nahi mila</div>`;
  document.getElementById("hotProducts").innerHTML = filtered.filter(p => p.hot).map(productCardHTML).join("");

  const favList = PRODUCTS.filter(p => state.favs.includes(p.id));
  document.getElementById("favProducts").innerHTML = favList.length
    ? favList.map(productCardHTML).join("")
    : `<div class="empty">Abhi koi favourite item nahi hai.</div>`;

  document.getElementById("orderHistory").innerHTML = state.orders.length
    ? state.orders.map(o => `
        <div class="card-box">
          <strong>Order #${o.id}</strong> • ${o.total}
          <p class="muted">${o.date} | ${o.pay} | ${o.addr}</p>
          ${Array.isArray(o.items) && o.items.length ? `
            <div style="margin-top:8px; display:grid; gap:6px;">
              ${o.items.map(it => `
                <div style="display:flex; align-items:center; gap:8px; font-size:12.5px;">
                  <img src="${it.img}" alt="${it.name}" style="width:36px; height:36px; border-radius:6px; object-fit:cover;" />
                  <div style="flex:1;">${it.name} (${it.unit}) x ${it.qty}</div>
                  <strong>₹${it.lineTotal}</strong>
                </div>
              `).join("")}
            </div>
          ` : ""}
          ${o.mapLink ? `<p style="margin-top:6px;"><a href="${o.mapLink}" target="_blank" rel="noopener">📍 Open Location</a></p>` : ""}
        </div>`).join("")
    : `<div class="empty">Abhi koi order nahi hai.</div>`;

  renderCart();
}

function requestLocation(silent = false) {
  const locText = document.getElementById("userLocation");
  const addrInput = document.getElementById("addressInput");

  if (!navigator.geolocation) {
    if (!silent) showToast("Aapka browser location support nahi karta.");
    return;
  }

  if (locText) locText.textContent = "📍 Location dhoondh rahe hain...";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      state.coords = { lat, lon };
      localStorage.setItem("lkr_coords", JSON.stringify(state.coords));

      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        const data = await res.json();
        const addr = data.address || {};
        const area = addr.suburb || addr.neighbourhood || addr.city || addr.town || addr.village || "Lakhisarai";
        const pin = addr.postcode || "811311";

        const fullLoc = `📍 ${area} • ${pin}`;
        if (locText) locText.textContent = fullLoc;
        localStorage.setItem("lkr_location", fullLoc);

        if (addrInput && !addrInput.value && data.display_name) {
          addrInput.value = data.display_name;
        }
        if (!silent) showToast("Location mil gayi! ✅");
      } catch (err) {
        const fallbackLoc = `📍 ${lat.toFixed(3)}, ${lon.toFixed(3)}`;
        if (locText) locText.textContent = fallbackLoc;
        localStorage.setItem("lkr_location", fallbackLoc);
        if (!silent) showToast("Location save ho gayi!");
      }
    },
    (error) => {
      if (locText) locText.textContent = "📍 Lakhisarai • 811311 (Tap to allow)";
      if (!silent) {
        if (error.code === 1) {
          showToast("Location deny hai. Chrome settings se Allow karein.");
        } else {
          showToast("GPS ON karke dobara try karein.");
        }
      }
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

const savedLoc = localStorage.getItem("lkr_location");
if (savedLoc && document.getElementById("userLocation")) {
  document.getElementById("userLocation").textContent = savedLoc;
}

document.getElementById("searchInput").addEventListener("input", e => {
  state.search = e.target.value;
  renderAll();
});

// PWA Service Worker & Install Prompt
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
let deferredPrompt;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById("installBtn").classList.remove("hidden");
});
document.getElementById("installBtn").addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById("installBtn").classList.add("hidden");
});

applyTheme();
renderAll();

// App khulte hi location permission maange
window.addEventListener("DOMContentLoaded", () => {
  requestLocation(true);
});

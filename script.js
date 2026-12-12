const PRODUCTS = [
  { id: 1, name: "Chocolate Truffle Cake", type: "Cakes", price: 550, icon: "🎂" },
  { id: 2, name: "Strawberry Pastry", type: "Cakes", price: 90, icon: "🍰" },
  { id: 3, name: "Butter Croissant", type: "Breads", price: 80, icon: "🥐" },
  { id: 4, name: "Sourdough Loaf", type: "Breads", price: 180, icon: "🍞" },
  { id: 5, name: "Choco Chip Cookies", type: "Cookies", price: 150, icon: "🍪" },
  { id: 6, name: "Glazed Donut", type: "Treats", price: 70, icon: "🍩" },
  { id: 7, name: "Blueberry Muffin", type: "Treats", price: 85, icon: "🧁" },
  { id: 8, name: "Soft Pretzel", type: "Breads", price: 95, icon: "🥨" },
];
const TYPES = ["All", "Cakes", "Breads", "Cookies", "Treats"];
const FLAVOURS = { Vanilla: 500, Chocolate: 600, "Red Velvet": 700 };

const $ = (id) => document.getElementById(id);
let cart = [], type = "All";
try {
  const saved = JSON.parse(localStorage.getItem("bakery-cart"));
  if (Array.isArray(saved)) cart = saved;
} catch {}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

let timer;
function toast(text) {
  $("toast").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").textContent = ""), 3000);
}

function saveCart() {
  try { localStorage.setItem("bakery-cart", JSON.stringify(cart)); } catch {}
  $("count").textContent = cart.reduce((n, i) => n + i.qty, 0);
  $("total").textContent = cart.reduce((n, i) => n + i.qty * i.price, 0);
  $("items").replaceChildren(...cart.map((item) =>
    el("div", { className: "row" },
      el("span", {}, `${item.name} (₹${item.price})`),
      el("button", { textContent: "−", onclick: () => change(item, -1) }),
      el("span", {}, String(item.qty)),
      el("button", { textContent: "+", onclick: () => change(item, 1) }))));
  if (!cart.length) $("items").textContent = "Your cart is empty.";
}

function change(item, amount) {
  item.qty += amount;
  cart = cart.filter((i) => i.qty > 0);
  saveCart();
}

function add({ id, name, price }) {
  const found = cart.find((i) => i.id === id);
  if (found) found.qty++;
  else cart.push({ id, name, price, qty: 1 });
  saveCart();
  toast(`${name} added to cart`);
}

function showProducts() {
  const text = $("search").value.toLowerCase();
  const list = PRODUCTS.filter((p) => (type === "All" || p.type === type) && p.name.toLowerCase().includes(text));
  $("products").replaceChildren(...list.map((p) =>
    el("div", { className: "card" },
      el("div", { className: "icon", textContent: p.icon }),
      el("h3", { textContent: p.name }),
      el("p", { textContent: `₹${p.price}` }),
      el("button", { textContent: "Add to cart", onclick: () => add(p) }))));
  if (!list.length) $("products").textContent = "No items match your search.";
}

TYPES.forEach((t) => {
  const button = el("button", { textContent: t, className: t === type ? "active" : "" });
  button.onclick = () => {
    type = t;
    [...$("filters").children].forEach((b) => b.classList.toggle("active", b === button));
    showProducts();
  };
  $("filters").append(button);
});

Object.keys(FLAVOURS).forEach((f) => $("flavour").append(el("option", { textContent: f })));
const cakePrice = () => FLAVOURS[$("flavour").value] * Number($("kg").value);
function showCake() {
  $("kgText").textContent = $("kg").value;
  $("cakePrice").textContent = `₹${cakePrice()}`;
}

$("search").oninput = showProducts;
$("flavour").onchange = $("kg").oninput = showCake;
$("addCake").onclick = () => {
  const name = `${$("flavour").value} Cake, ${$("kg").value} kg`;
  add({ id: name, name, price: cakePrice() });
};
$("theme").onclick = () => $("site").classList.toggle("dark");
$("openCart").onclick = () => $("cart").classList.add("open");
$("closeCart").onclick = () => $("cart").classList.remove("open");
$("form").onsubmit = (e) => {
  e.preventDefault();
  if (!cart.length) return toast("Add something to your cart first");
  toast(`Thanks, ${$("name").value}! Demo order confirmed.`);
  cart = [];
  saveCart();
  e.target.reset();
};

showProducts();
showCake();
saveCart();
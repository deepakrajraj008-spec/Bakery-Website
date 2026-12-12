import { useEffect, useState } from "react";
import "./style.css";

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

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("bakery-cart"));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cart, setCart] = useState(loadCart);
  const [type, setType] = useState("All");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [message, setMessage] = useState("");
  const [flavour, setFlavour] = useState("Vanilla");
  const [kg, setKg] = useState(1);
  const [order, setOrder] = useState({ name: "", phone: "", address: "" });

  useEffect(() => {
    try { localStorage.setItem("bakery-cart", JSON.stringify(cart)); } catch {}
  }, [cart]);

  useEffect(() => {
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const add = ({ id, name, price }) => {
    setCart((c) =>
      c.some((i) => i.id === id)
        ? c.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i))
        : [...c, { id, name, price, qty: 1 }]);
    setMessage(`${name} added to cart`);
  };
  const change = (id, amount) =>
    setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: i.qty + amount } : i)).filter((i) => i.qty > 0));

  const count = cart.reduce((n, i) => n + i.qty, 0);
  const total = cart.reduce((n, i) => n + i.qty * i.price, 0);
  const list = PRODUCTS.filter(
    (p) => (type === "All" || p.type === type) && p.name.toLowerCase().includes(search.toLowerCase()));
  const cakePrice = FLAVOURS[flavour] * kg;
  const edit = (e) => setOrder({ ...order, [e.target.name]: e.target.value });

  const confirm = () => {
    if (!cart.length) return setMessage("Add something to your cart first");
    if (!order.name.trim() || !/^\d{10}$/.test(order.phone) || !order.address.trim())
      return setMessage("Enter your name, 10-digit phone and address");
    setMessage(`Thanks, ${order.name}! Demo order confirmed.`);
    setCart([]);
    setOrder({ name: "", phone: "", address: "" });
  };

  return (
    <div className={dark ? "site dark" : "site"}>
      <nav>
        <b>🥖 Golden Crust</b>
        <a href="#menu">Menu</a><a href="#custom">Custom Cake</a><a href="#order">Order</a>
        <button onClick={() => setDark(!dark)}>🌓</button>
        <button onClick={() => setOpen(true)}>🛒 {count}</button>
      </nav>

      <header className="hero">
        <span className="float" style={{ left: "8%", top: "20%" }}>🥐</span>
        <span className="float" style={{ right: "10%", top: "55%", animationDelay: "-2s" }}>🧁</span>
        <h1>Baked fresh every morning</h1>
        <p>Cakes, breads and cookies made with real butter.</p>
        <a href="#menu"><button>See the menu</button></a>
      </header>

      <section id="menu">
        <h2>Our Menu</h2>
        <div className="tools">
          {TYPES.map((t) => (
            <button key={t} className={t === type ? "active" : ""} onClick={() => setType(t)}>{t}</button>
          ))}
        </div>
        <div className="tools">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items" />
        </div>
        <div className="grid">
          {list.map((p) => (
            <div className="card" key={p.id}>
              <div className="icon">{p.icon}</div>
              <h3>{p.name}</h3>
              <p>₹{p.price}</p>
              <button onClick={() => add(p)}>Add to cart</button>
            </div>
          ))}
          {!list.length && <p>No items match your search.</p>}
        </div>
      </section>

      <section id="custom">
        <h2>Design Your Cake</h2>
        <div className="box">
          <select value={flavour} onChange={(e) => setFlavour(e.target.value)}>
            {Object.keys(FLAVOURS).map((f) => <option key={f}>{f}</option>)}
          </select>
          <label>
            Weight: <b>{kg}</b> kg{" "}
            <input type="range" min="0.5" max="5" step="0.5" value={kg} onChange={(e) => setKg(Number(e.target.value))} />
          </label>
          <div className="price">₹{cakePrice}</div>
          <button onClick={() => {
            const name = `${flavour} Cake, ${kg} kg`;
            add({ id: name, name, price: cakePrice });
          }}>Add to cart</button>
        </div>
      </section>

      <section id="order">
        <h2>Place Your Order</h2>
        <div className="box">
          <input name="name" value={order.name} onChange={edit} placeholder="Your name" />
          <input name="phone" type="tel" value={order.phone} onChange={edit} placeholder="10-digit phone" />
          <textarea name="address" value={order.address} onChange={edit} placeholder="Delivery address" />
          <button onClick={confirm}>Confirm order</button>
        </div>
      </section>

      <footer>Open daily, 8 am to 9 pm</footer>

      <aside className={open ? "cart open" : "cart"}>
        <h2>Your Cart</h2>
        {!cart.length && <p>Your cart is empty.</p>}
        {cart.map((i) => (
          <div className="row" key={i.id}>
            <span>{i.name} (₹{i.price})</span>
            <button onClick={() => change(i.id, -1)}>−</button>
            <span>{i.qty}</span>
            <button onClick={() => change(i.id, 1)}>+</button>
          </div>
        ))}
        <h3>Total: ₹{total}</h3>
        <button onClick={() => setOpen(false)}>Close</button>
      </aside>
      {message && <div className="toast">{message}</div>}
    </div>
  );
}
import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingBag, Search, Clock3, CheckCircle2, ChefHat, LayoutDashboard, Utensils, ClipboardList, LogOut, Plus, Minus, Trash2, X, ArrowRight, Leaf, Coffee, Pizza, Sandwich, Soup, RefreshCw } from "lucide-react";
import api from "./api";

const money = (n) => `₹${Number(n || 0).toFixed(0)}`;
const imgFallback = "https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=800&q=80";
const categories = ["All", "Snacks", "Meals", "Drinks", "Desserts"];
const sampleFoods = [
  { _id:"demo1", name:"Classic Vada Pav", category:"Snacks", price:20, description:"Mumbai's favourite spicy potato patty in a soft pav.", image:"https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=700&q=80", available:true },
  { _id:"demo2", name:"Veg Cheese Sandwich", category:"Snacks", price:55, description:"Toasted sandwich with fresh vegetables and cheese.", image:"https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&q=80", available:true },
  { _id:"demo3", name:"Masala Dosa", category:"Meals", price:65, description:"Crispy dosa served with chutney and sambar.", image:"https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80", available:true },
  { _id:"demo4", name:"Veg Fried Rice", category:"Meals", price:80, description:"Wok-tossed rice with vegetables and mild spices.", image:"https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700&q=80", available:true },
  { _id:"demo5", name:"Cold Coffee", category:"Drinks", price:45, description:"Chilled creamy coffee for your break.", image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80", available:true },
  { _id:"demo6", name:"Masala Tea", category:"Drinks", price:10, description:"Freshly brewed Indian tea with aromatic spices.", image:"https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700&q=80", available:true },
  { _id:"demo7", name:"Chocolate Brownie", category:"Desserts", price:40, description:"Rich chocolate brownie, soft in the centre.", image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700&q=80", available:true },
  { _id:"demo8", name:"Samosa (2 pcs)", category:"Snacks", price:25, description:"Crispy pastry filled with spiced potato.", image:"https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&q=80", available:true }
];

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("canteen_user") || "null"));
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("canteen_cart") || "[]"));
  const [toast, setToast] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  useEffect(() => localStorage.setItem("canteen_cart", JSON.stringify(cart)), [cart]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(""), 2600); return () => clearTimeout(t); } }, [toast]);
  const logout = () => { localStorage.removeItem("canteen_token"); localStorage.removeItem("canteen_user"); setUser(null); setCart([]); nav("/"); };
  const login = (data) => { localStorage.setItem("canteen_token", data.token); localStorage.setItem("canteen_user", JSON.stringify(data.user)); setUser(data.user); nav(data.user.role === "ADMIN" ? "/admin" : "/"); };
  const add = (food) => { setCart(old => { const found = old.find(x => x._id === food._id); return found ? old.map(x => x._id === food._id ? {...x, quantity:x.quantity+1} : x) : [...old, {...food, quantity:1}]; }); setToast(`${food.name} added to cart`); };
  const changeQty = (id, delta) => setCart(old => old.map(x => x._id === id ? {...x, quantity:x.quantity+delta} : x).filter(x => x.quantity > 0));
  const count = cart.reduce((s,x)=>s+x.quantity,0);
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark"><Utensils size={19}/></span><span>campus<span className="brand-accent">bite</span><small>YOUR CAMPUS. YOUR CRAVINGS.</small></span></Link>
      <nav className="main-nav">
        {user?.role !== "ADMIN" && <><Link className={loc.pathname==="/"?"active":""} to="/">Menu</Link>{user && <Link className={loc.pathname==="/orders"?"active":""} to="/orders">My orders</Link>}</>}
        {user?.role === "ADMIN" && <Link className="active" to="/admin">Admin dashboard</Link>}
      </nav>
      <div className="top-actions">
        {user?.role !== "ADMIN" && <Link to="/cart" className="cart-button"><ShoppingBag size={18}/><span>Cart</span>{count>0&&<b>{count}</b>}</Link>}
        {user ? <div className="user-chip"><span className="avatar">{user.name?.[0]?.toUpperCase()}</span><span className="user-name">{user.name?.split(" ")[0]}</span><button className="icon-button" title="Log out" onClick={logout}><LogOut size={17}/></button></div> : <Link className="button button-dark button-small" to="/login">Log in <ArrowRight size={15}/></Link>}
      </div>
    </header>
    <main className="main-content">
      <Routes>
        <Route path="/" element={<MenuPage user={user} add={add} />} />
        <Route path="/login" element={user?<Navigate to={user.role==="ADMIN"?"/admin":"/"}/>:<AuthPage login={login} />} />
        <Route path="/register" element={user?<Navigate to="/"/>:<AuthPage login={login} register/>} />
        <Route path="/cart" element={<Protected user={user}><CartPage cart={cart} changeQty={changeQty} clear={()=>setCart([])} toast={setToast}/></Protected>} />
        <Route path="/orders" element={<Protected user={user}><OrdersPage toast={setToast}/></Protected>} />
        <Route path="/admin" element={user?.role==="ADMIN"?<AdminPage toast={setToast}/>:<Navigate to="/login"/>} />
        <Route path="*" element={<Navigate to="/"/>}/>
      </Routes>
    </main>
    <footer className="footer"><span>© 2025 CampusBite</span><span>Made for better campus breaks <span className="heart">♥</span></span><span>Fresh food. Less waiting.</span></footer>
    {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>;
}
function Protected({user,children}) { return user?<>{children}</>:<Navigate to="/login"/>; }

function MenuPage({user,add}) {
  const [foods,setFoods]=useState(sampleFoods), [category,setCategory]=useState("All"), [search,setSearch]=useState(""), [loading,setLoading]=useState(false);
  useEffect(()=>{api.get("/foods").then(r=>setFoods(r.data)).catch(()=>{});},[]);
  const shown=foods.filter(f=>(category==="All"||f.category===category)&&`${f.name} ${f.description}`.toLowerCase().includes(search.toLowerCase()));
  return <div>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> THE CAMPUS FOOD EXPERIENCE</div><h1>Your break.<br/><em>Your favourite bite.</em></h1><p>Skip the queue, not the good food. Order ahead and pick up fresh from your campus canteen.</p><a href="#menu" className="button button-dark">Explore menu <ArrowRight size={17}/></a><div className="hero-meta"><span><Clock3 size={15}/> Quick pickup</span><span><CheckCircle2 size={15}/> Easy ordering</span></div></div>
      <div className="hero-image-wrap"><img src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1100&q=85" alt="Freshly prepared food"/><div className="floating-note"><span className="note-icon"><Clock3 size={18}/></span><span><b>More break time</b><small>Order before you arrive</small></span></div><div className="hero-sticker">GOOD<br/>FOOD<br/><b>GOOD</b><br/>MOOD ✳</div></div>
    </section>
    <section className="menu-section" id="menu">
      <div className="section-heading"><div><div className="eyebrow">MADE FRESH FOR YOU</div><h2>What are you craving?</h2><p>Explore the menu and find your next favourite.</p></div><div className="search-box"><Search size={18}/><input placeholder="Search dishes..." value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button onClick={()=>setSearch("")}><X size={15}/></button>}</div></div>
      <div className="category-row">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`category-pill ${category===c?"selected":""}`}>{c}</button>)}</div>
      <div className="food-grid">{shown.map(food=><FoodCard key={food._id} food={food} add={add}/>)}{shown.length===0&&<div className="empty-state">No dishes found. Try another search.</div>}</div>
    </section>
    <section className="promo-strip"><div className="promo-icon"><Leaf size={24}/></div><div><b>Your time is precious.</b><span>Order online, skip the line, enjoy every minute of your break.</span></div><span className="promo-tag">CAMPUS MADE EASY</span></section>
  </div>;
}
function FoodCard({food,add}) {
  return <article className={`food-card ${!food.available?"unavailable":""}`}><div className="food-image"><img src={food.image||imgFallback} onError={e=>e.currentTarget.src=imgFallback} alt={food.name}/><span className="food-category">{food.category}</span>{!food.available&&<span className="sold-out">Unavailable</span>}</div><div className="food-info"><div className="food-title-row"><h3>{food.name}</h3><b>{money(food.price)}</b></div><p>{food.description}</p><button className="add-button" disabled={!food.available} onClick={()=>add(food)}><Plus size={16}/> Add to cart</button></div></article>;
}

function AuthPage({login,register=false}) {
  const [name,setName]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setError("");setBusy(true);try{const r=await api.post(register?"/auth/register":"/auth/login",register?{name,email,password}:{email,password});login(r.data);}catch(err){setError(err.response?.data?.message||"Cannot connect to server. Check that the backend is running.");}finally{setBusy(false);}};
  return <div className="auth-layout"><div className="auth-art"><div className="eyebrow">WELCOME TO CAMPUSBITE</div><h2>Good food<br/><em>on your time.</em></h2><p>Your campus canteen, made simpler. Order ahead and make the most of your break.</p><img src="https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=80" alt="Healthy food bowl"/></div><form className="auth-card" onSubmit={submit}><div className="eyebrow">{register?"CREATE YOUR ACCOUNT":"YOUR CAMPUS AWAITS"}</div><h2>{register?"Join CampusBite":"Welcome back"}</h2><p>{register?"Create an account to start ordering.":"Log in to order your campus favourites."}</p>{register&&<label>Full name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}<label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" minLength="6" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/></label>{error&&<div className="form-error">{error}</div>}<button className="button button-dark full-button" disabled={busy}>{busy?"Please wait...":register?"Create account":"Log in"} <ArrowRight size={16}/></button><div className="auth-switch">{register?"Already have an account?":"New to CampusBite?"} <Link to={register?"/login":"/register"}>{register?"Log in":"Create an account"}</Link></div><div className="demo-hint">Demo admin: admin@canteen.com / Admin@123</div></form></div>;
}

function CartPage({cart,changeQty,clear,toast}) {
  const [placing,setPlacing]=useState(false); const [note,setNote]=useState(""); const nav=useNavigate();
  const subtotal=cart.reduce((s,x)=>s+x.price*x.quantity,0);
  const place=async()=>{if(!cart.length)return;setPlacing(true);try{const r=await api.post("/orders",{items:cart.map(x=>({foodId:x._id,quantity:x.quantity})),note});clear();toast(`Order ${r.data.order.orderNumber} placed successfully`);nav("/orders");}catch(e){toast(e.response?.data?.message||"Could not place order. Please try again.");}finally{setPlacing(false);}};
  return <div className="page-wrap"><div className="page-title"><div className="eyebrow">ALMOST THERE</div><h1>Your cart<span>.</span></h1><p>Check your order before sending it to the kitchen.</p></div>{!cart.length?<div className="empty-panel"><ShoppingBag size={38}/><h2>Your cart is taking a break</h2><p>Add something delicious from the menu.</p><Link to="/" className="button button-dark">Browse menu <ArrowRight size={16}/></Link></div>:<div className="cart-layout"><div className="cart-items">{cart.map(item=><div className="cart-item" key={item._id}><img src={item.image||imgFallback} alt={item.name}/><div className="cart-item-info"><b>{item.name}</b><span>{money(item.price)} each</span><div className="qty-control"><button onClick={()=>changeQty(item._id,-1)}><Minus size={14}/></button><b>{item.quantity}</b><button onClick={()=>changeQty(item._id,1)}><Plus size={14}/></button></div></div><strong>{money(item.price*item.quantity)}</strong></div>)}</div><aside className="summary-card"><h3>Order summary</h3><div className="summary-line"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="summary-line"><span>Pickup fee</span><b>Free</b></div><div className="summary-total"><span>Total</span><b>{money(subtotal)}</b></div><label className="note-label">Note for the canteen <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Any special instructions? (optional)" rows="3"/></label><button className="button button-dark full-button" disabled={placing} onClick={place}>{placing?"Placing order...":"Place order"} <ArrowRight size={16}/></button><small className="secure-note"><CheckCircle2 size={14}/> Pay at pickup · No online payment required</small></aside></div>}</div>;
}

function OrdersPage({toast}) {
  const [orders,setOrders]=useState([]),[loading,setLoading]=useState(true);
  const load=()=>api.get("/orders/mine").then(r=>setOrders(r.data)).catch(()=>toast("Unable to load orders")).finally(()=>setLoading(false));
  useEffect(()=>{load();const t=setInterval(load,12000);return()=>clearInterval(t);},[]);
  const cancel=async id=>{try{await api.patch(`/orders/${id}/cancel`);toast("Order cancelled");load();}catch(e){toast(e.response?.data?.message||"Unable to cancel order");}};
  return <div className="page-wrap"><div className="page-title title-with-action"><div><div className="eyebrow">YOUR FOOD JOURNEY</div><h1>My orders<span>.</span></h1><p>Follow your order from the kitchen to the counter.</p></div><button className="button button-light" onClick={load}><RefreshCw size={16}/> Refresh</button></div>{loading?<div className="empty-panel">Loading your orders...</div>:orders.length===0?<div className="empty-panel"><ClipboardList size={38}/><h2>No orders yet</h2><p>Your next favourite meal is just a few clicks away.</p><Link to="/" className="button button-dark">Explore menu</Link></div>:<div className="orders-list">{orders.map(o=><OrderCard key={o._id} order={o} cancel={cancel}/>)}</div>}</div>;
}
function OrderCard({order,cancel}) {
  const steps=["PENDING","ACCEPTED","PREPARING","READY","COMPLETED"], idx=steps.indexOf(order.status);
  return <article className="order-card"><div className="order-top"><div><span className="eyebrow">ORDER NUMBER</span><h3>{order.orderNumber}</h3><small>{new Date(order.createdAt).toLocaleString()}</small></div><span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span></div><div className="order-products">{order.items.map((i,n)=><span key={n}>{i.name} × {i.quantity}</span>)}</div>{order.status!=="REJECTED"&&order.status!=="CANCELLED"&&<div className="progress-track">{steps.map((s,i)=><div key={s} className={`progress-step ${i<=idx?"done":""}`}><span/><small>{s}</small></div>)}</div>}<div className="order-bottom"><div><b>{money(order.totalAmount)}</b><small>{order.status==="READY"?"Your food is ready. Please collect it at the counter.":order.status==="COMPLETED"?"Collected. Enjoy your meal!":order.status==="REJECTED"?"This order was rejected by the canteen.":order.status==="CANCELLED"?"This order was cancelled.":`Estimated wait: ${Math.max(3,(order.queueAhead||0)*3+3)} minutes · ${order.queueAhead||0} orders ahead`}</small></div>{order.status==="PENDING"&&<button className="text-button danger" onClick={()=>cancel(order._id)}>Cancel order</button>}</div></article>;
}

function AdminPage({toast}) {
  const [tab,setTab]=useState("orders"),[orders,setOrders]=useState([]),[foods,setFoods]=useState([]),[stats,setStats]=useState({}),[loading,setLoading]=useState(true),[editing,setEditing]=useState(null);
  const [form,setForm]=useState({name:"",category:"Snacks",price:"",description:"",image:"",available:true});
  const load=async()=>{try{const [o,f,s]=await Promise.all([api.get("/orders"),api.get("/foods?all=true"),api.get("/orders/stats/summary")]);setOrders(o.data);setFoods(f.data);setStats(s.data);}catch(e){toast("Could not load admin data. Please sign in again if needed.");}finally{setLoading(false);}};
  useEffect(()=>{load();const t=setInterval(load,10000);return()=>clearInterval(t);},[]);
  const updateStatus=async(id,status)=>{try{await api.patch(`/orders/${id}/status`,{status});toast(`Order updated to ${status}`);load();}catch(e){toast(e.response?.data?.message||"Status update failed");}};
  const resetForm=()=>{setEditing(null);setForm({name:"",category:"Snacks",price:"",description:"",image:"",available:true});};
  const saveFood=async e=>{e.preventDefault();try{if(editing)await api.put(`/foods/${editing}`,{...form,price:Number(form.price)});else await api.post("/foods",{...form,price:Number(form.price)});toast(editing?"Food item updated":"Food item added");resetForm();load();}catch(e){toast(e.response?.data?.message||"Could not save food item");}};
  const editFood=f=>{setEditing(f._id);setForm({name:f.name,category:f.category,price:f.price,description:f.description||"",image:f.image||"",available:f.available});setTab("menu");};
  const deleteFood=async id=>{if(!confirm("Delete this food item?"))return;try{await api.delete(`/foods/${id}`);toast("Food item deleted");load();}catch(e){toast(e.response?.data?.message||"Delete failed");}};
  const toggleFood=async f=>{try{await api.put(`/foods/${f._id}`,{...f,available:!f.available});load();}catch(e){toast("Could not update availability");}};
  const active=orders.filter(o=>["PENDING","ACCEPTED","PREPARING","READY"].includes(o.status));
  return <div className="admin-layout"><aside className="admin-sidebar"><div className="admin-brand"><span className="brand-mark"><Utensils size={18}/></span><b>Kitchen<span className="brand-accent">desk</span></b></div><span className="sidebar-label">WORKSPACE</span><button className={tab==="orders"?"side-link chosen":"side-link"} onClick={()=>setTab("orders")}><LayoutDashboard size={17}/> Overview & orders</button><button className={tab==="menu"?"side-link chosen":"side-link"} onClick={()=>setTab("menu")}><Utensils size={17}/> Food management</button><div className="sidebar-bottom"><span className="admin-avatar">A</span><span><b>Canteen Admin</b><small>Administrator</small></span></div></aside><section className="admin-main"><div className="admin-header"><div><div className="eyebrow">CANTEEN CONTROL CENTRE</div><h1>{tab==="orders"?"Good day, Admin.":"Food management."}</h1><p>{tab==="orders"?"Here’s what’s happening at your canteen today.":"Keep your menu fresh and up to date."}</p></div><button className="button button-light" onClick={load}><RefreshCw size={16}/> Refresh</button></div>{loading?<div className="empty-panel">Loading dashboard...</div>:tab==="orders"?<><div className="stats-grid"><Stat label="Today's orders" value={stats.todayOrders||0} icon={<ClipboardList/>}/><Stat label="Active orders" value={active.length} icon={<Clock3/>}/><Stat label="Completed" value={stats.completed||0} icon={<CheckCircle2/>}/><Stat label="Today's sales" value={money(stats.todaySales)} icon={<ShoppingBag/>}/></div><div className="admin-section-head"><div><h2>Live orders</h2><p>Review orders and keep the queue moving.</p></div><span className="live-indicator">● LIVE UPDATES</span></div><div className="admin-orders">{orders.map(o=><div className="admin-order" key={o._id}><div className="admin-order-id"><b>{o.orderNumber}</b><small>{o.user?.name||"Student"} · {new Date(o.createdAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</small></div><div className="admin-order-items">{o.items.map((i,n)=><span key={n}>{i.name} × {i.quantity}</span>)}</div><b className="admin-order-total">{money(o.totalAmount)}</b><span className={`status status-${o.status.toLowerCase()}`}>{o.status}</span><div className="order-actions">{o.status==="PENDING"?<><button className="mini-button green" onClick={()=>updateStatus(o._id,"ACCEPTED")}>Accept</button><button className="mini-button red" onClick={()=>updateStatus(o._id,"REJECTED")}>Reject</button></>:o.status==="ACCEPTED"?<button className="mini-button dark" onClick={()=>updateStatus(o._id,"PREPARING")}>Start preparing</button>:o.status==="PREPARING"?<button className="mini-button green" onClick={()=>updateStatus(o._id,"READY")}>Mark ready</button>:o.status==="READY"?<button className="mini-button dark" onClick={()=>updateStatus(o._id,"COMPLETED")}>Complete</button>:<span className="muted">—</span>}</div></div>)}{orders.length===0&&<div className="empty-state">No orders have been placed yet.</div>}</div></>:<div className="menu-admin-layout"><form className="food-form" onSubmit={saveFood}><h2>{editing?"Edit food item":"Add a food item"}</h2><label>Food name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Paneer Roll"/></label><div className="form-two"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label>Price (₹)<input type="number" min="1" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label></div><label>Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label>Image URL<input value={form.image} onChange={e=>setForm({...form,image:e.target.value})} placeholder="https://..."/></label><label className="check-label"><input type="checkbox" checked={form.available} onChange={e=>setForm({...form,available:e.target.checked})}/> Available for ordering</label><button className="button button-dark full-button">{editing?"Save changes":"Add to menu"} <Plus size={16}/></button>{editing&&<button type="button" className="button button-light full-button" onClick={resetForm}>Cancel edit</button>}</form><div className="food-admin-list"><div className="admin-section-head"><div><h2>Menu items</h2><p>{foods.length} items in your canteen menu</p></div></div>{foods.map(f=><div className="food-admin-row" key={f._id}><img src={f.image||imgFallback} alt={f.name}/><div><b>{f.name}</b><small>{f.category} · {money(f.price)}</small><span className={f.available?"available-text":"unavailable-text"}>{f.available?"Available":"Unavailable"}</span></div><div className="food-admin-actions"><button className="icon-button" title="Edit" onClick={()=>editFood(f)}>✎</button><button className="icon-button" title="Toggle availability" onClick={()=>toggleFood(f)}><RefreshCw size={15}/></button><button className="icon-button danger" title="Delete" onClick={()=>deleteFood(f._id)}><Trash2 size={15}/></button></div></div>)}</div></div>}</section></div>;
}
function Stat({label,value,icon}) {return <div className="stat-card"><span className="stat-icon">{icon}</span><span>{label}</span><b>{value}</b></div>;}
export default App;

/* ==================== STORAGE ==================== */
const DB = {
  get(k, d=[]) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};

const ADMIN = { email: 'fsadik997@gmail.com', password: 'Bogura@4321', name: 'Administrator', role: 'admin' };

const ROLES = {
  admin:    { label: 'Admin',        icon: 'fa-user-shield' },
  manager:  { label: 'Store Manager',icon: 'fa-warehouse' },
  sales:    { label: 'Sales Staff',  icon: 'fa-cash-register' },
  supplier: { label: 'Supplier',     icon: 'fa-truck-fast' },
  customer: { label: 'Customer',     icon: 'fa-bag-shopping' }
};

/* ==================== SEED ==================== */
function seed() {
  if (!DB.get('si_users', null)) {
    DB.set('si_users', [{ id: 'u_admin', name: 'Administrator', email: ADMIN.email, password: ADMIN.password, role: 'admin', createdAt: new Date().toISOString() }]);
  }
  if (!DB.get('si_products', null)) {
    DB.set('si_products', [
      { id: 'P001', name: 'Wireless Mouse', category: 'Electronics', stock: 145, price: 25, supplier: 'TechCorp' },
      { id: 'P002', name: 'Mechanical Keyboard', category: 'Electronics', stock: 23, price: 89, supplier: 'TechCorp' },
      { id: 'P003', name: 'USB-C Cable', category: 'Accessories', stock: 0, price: 12, supplier: 'CableWorld' },
      { id: 'P004', name: '27" Monitor', category: 'Electronics', stock: 67, price: 299, supplier: 'ScreenTech' },
      { id: 'P005', name: 'HD Webcam', category: 'Electronics', stock: 12, price: 65, supplier: 'TechCorp' },
      { id: 'P006', name: 'Desk Lamp', category: 'Furniture', stock: 89, price: 45, supplier: 'LightHouse' },
      { id: 'P007', name: 'Office Chair', category: 'Furniture', stock: 34, price: 189, supplier: 'ComfortCo' },
      { id: 'P008', name: 'Notebook Set', category: 'Stationery', stock: 8, price: 15, supplier: 'PaperPlus' }
    ]);
  }
  if (!DB.get('si_orders', null)) {
    DB.set('si_orders', [
      { id: 'ORD-1001', customer: 'Walk-in Customer', items: 3, total: 156, status: 'pending', date: '2024-01-15' },
      { id: 'ORD-1002', customer: 'Sarah Lee', items: 1, total: 89, status: 'shipped', date: '2024-01-15' },
      { id: 'ORD-1003', customer: 'Mike Chen', items: 5, total: 342, status: 'delivered', date: '2024-01-14' },
      { id: 'ORD-1004', customer: 'Emma Wilson', items: 2, total: 74, status: 'pending', date: '2024-01-14' }
    ]);
  }
  if (!DB.get('si_suppliers', null)) {
    DB.set('si_suppliers', [
      { id: 'S001', name: 'TechCorp', email: 'sales@techcorp.com', phone: '+1 555-0101', products: 24, status: 'active' },
      { id: 'S002', name: 'CableWorld', email: 'info@cableworld.com', phone: '+1 555-0102', products: 12, status: 'active' },
      { id: 'S003', name: 'ScreenTech', email: 'orders@screentech.com', phone: '+1 555-0103', products: 8, status: 'active' }
    ]);
  }
}

/* ==================== HELPERS ==================== */
function uid(prefix = 'ID') { return prefix + '-' + Math.random().toString(36).substr(2, 6).toUpperCase(); }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function toast(msg, type = '') {
  const t = document.getElementById('toast');
  t.className = 'toast show ' + type;
  t.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i> ${esc(msg)}`;
  setTimeout(() => t.className = 'toast', 3000);
}
function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
function strongPass(p) { return p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /[0-9]/.test(p) && /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p); }
function alertBox(id, msg, type='error') {
  const el = document.getElementById(id);
  el.className = 'alert show ' + type;
  el.textContent = msg;
  if (type === 'success') setTimeout(() => el.className = 'alert', 2500);
}

/* ==================== AUTH ==================== */
let selectedRole = null;

// Role selection on login screen
document.querySelectorAll('.role-card-lg').forEach(card => {
  card.addEventListener('click', () => {
    selectedRole = card.dataset.role;
    showLoginForm();
  });
});

function showLoginForm() {
  document.getElementById('loginStep1').style.display = 'none';
  document.getElementById('loginStep2').style.display = 'block';
  document.getElementById('loginAlert').className = 'alert';
  document.getElementById('loginRoleInput').value = selectedRole;

  const info = ROLES[selectedRole];
  const iconEl = document.getElementById('selectedRoleIcon');
  iconEl.className = 'role-icon ' + selectedRole;
  iconEl.innerHTML = `<i class="fa-solid ${info.icon}"></i>`;
  document.getElementById('selectedRoleName').textContent = info.label;

  // Admin can't register
  document.getElementById('registerLink').style.display = selectedRole === 'admin' ? 'none' : 'block';
}

function backToRoles() {
  document.getElementById('loginStep1').style.display = 'block';
  document.getElementById('loginStep2').style.display = 'none';
  document.getElementById('loginAlert').className = 'alert';
  selectedRole = null;
}

function showLogin() {
  document.getElementById('loginScreen').style.display = 'grid';
  document.getElementById('registerScreen').style.display = 'none';
  if (selectedRole) {
    showLoginForm();
  } else {
    backToRoles();
  }
}

function showRegister() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('registerScreen').style.display = 'grid';
  // Pre-select role if came from login
  if (selectedRole && selectedRole !== 'admin') {
    document.querySelectorAll('#regRolePick .role-chip').forEach(c => {
      c.classList.toggle('selected', c.dataset.role === selectedRole);
    });
    regRole = selectedRole;
  }
}

let regRole = null;
document.querySelectorAll('#regRolePick .role-chip').forEach(c => {
  c.addEventListener('click', () => {
    document.querySelectorAll('#regRolePick .role-chip').forEach(x => x.classList.remove('selected'));
    c.classList.add('selected');
    regRole = c.dataset.role;
  });
});

function handleLogin(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const email = fd.get('email').trim().toLowerCase();
  const password = fd.get('password');
  const role = fd.get('role');

  const users = DB.get('si_users');
  const user = users.find(u => u.email.toLowerCase() === email && u.password === password);

  if (!user) return alertBox('loginAlert', 'Invalid email or password.', 'error');
  if (user.role !== role) return alertBox('loginAlert', `This account is not registered as ${ROLES[role].label}.`, 'error');

  startSession(user);
  ev.target.reset();
}

function handleRegister(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const name = fd.get('name').trim();
  const email = fd.get('email').trim().toLowerCase();
  const password = fd.get('password');
  const confirm = fd.get('confirm');

  if (!regRole) return alertBox('regAlert', 'Please select a role first.', 'error');
  if (name.length < 3) return alertBox('regAlert', 'Name must be at least 3 characters.', 'error');
  if (!validEmail(email)) return alertBox('regAlert', 'Please enter a valid email address.', 'error');
  if (!strongPass(password)) return alertBox('regAlert', 'Password too weak. Use 8+ chars with uppercase, lowercase, number & symbol.', 'error');
  if (password !== confirm) return alertBox('regAlert', 'Passwords do not match.', 'error');
  if (email === ADMIN.email.toLowerCase()) return alertBox('regAlert', 'This email is reserved.', 'error');

  const users = DB.get('si_users');
  if (users.some(u => u.email.toLowerCase() === email)) return alertBox('regAlert', 'Email already registered. Please login.', 'error');

  const newUser = { id: uid('U'), name, email, password, role: regRole, createdAt: new Date().toISOString() };
  users.push(newUser);
  DB.set('si_users', users);

  alertBox('regAlert', 'Account created successfully! Logging you in...', 'success');
  setTimeout(() => {
    startSession(newUser);
    ev.target.reset();
    regRole = null;
    selectedRole = null;
    document.querySelectorAll('#regRolePick .role-chip').forEach(x=>x.classList.remove('selected'));
  }, 900);
}

function startSession(user) {
  DB.set('si_session', { userId: user.id, role: user.role, name: user.name });
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('registerScreen').style.display = 'none';
  document.getElementById('app').classList.add('active');
  buildSidebar(user.role);
  setSidebarUser(user);
  navigate('dashboard');
}

function setSidebarUser(user) {
  document.getElementById('sbAvatar').textContent = (user.name || 'U')[0].toUpperCase();
  document.getElementById('sbName').textContent = user.name;
  document.getElementById('sbRole').textContent = user.role;
}

function logout() {
  if (!confirm('Are you sure you want to logout?')) return;
  DB.set('si_session', null);
  localStorage.removeItem('si_session');
  document.getElementById('app').classList.remove('active');
  document.getElementById('content').innerHTML = '';
  selectedRole = null;
  backToRoles();
  document.getElementById('loginScreen').style.display = 'grid';
}

function currentUser() {
  const s = DB.get('si_session', null);
  if (!s) return null;
  const users = DB.get('si_users');
  return users.find(u => u.id === s.userId) || null;
}

/* ==================== MENUS ==================== */
const MENUS = {
  admin: [
    { sec: 'Main' },
    { id: 'dashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
    { id: 'users', icon: 'fa-users', label: 'Users' },
    { id: 'products', icon: 'fa-box', label: 'Products' },
    { id: 'orders', icon: 'fa-cart-shopping', label: 'Orders' },
    { id: 'suppliers', icon: 'fa-truck-fast', label: 'Suppliers' },
    { sec: 'System' },
    { id: 'reports', icon: 'fa-chart-pie', label: 'Reports' }
  ],
  manager: [
    { sec: 'Inventory' },
    { id: 'dashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
    { id: 'products', icon: 'fa-box', label: 'Inventory' },
    { id: 'lowstock', icon: 'fa-triangle-exclamation', label: 'Low Stock' },
    { id: 'orders', icon: 'fa-clipboard-list', label: 'Orders' },
    { sec: 'Network' },
    { id: 'suppliers', icon: 'fa-truck-fast', label: 'Suppliers' }
  ],
  sales: [
    { sec: 'Sales' },
    { id: 'dashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
    { id: 'pos', icon: 'fa-cash-register', label: 'Point of Sale' },
    { id: 'orders', icon: 'fa-receipt', label: 'Orders' },
    { id: 'products', icon: 'fa-box', label: 'Products' }
  ],
  supplier: [
    { sec: 'Supply' },
    { id: 'dashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
    { id: 'products', icon: 'fa-boxes-stacked', label: 'My Products' },
    { id: 'orders', icon: 'fa-file-invoice', label: 'Purchase Orders' }
  ],
  customer: [
    { sec: 'Shop' },
    { id: 'dashboard', icon: 'fa-house', label: 'Home' },
    { id: 'shop', icon: 'fa-store', label: 'Browse Store' },
    { id: 'cart', icon: 'fa-cart-shopping', label: 'My Cart' },
    { sec: 'Account' },
    { id: 'myorders', icon: 'fa-box', label: 'My Orders' }
  ]
};

function buildSidebar(role) {
  const menu = document.getElementById('sbMenu');
  menu.innerHTML = MENUS[role].map(item => {
    if (item.sec) return `<div class="sb-section">${item.sec}</div>`;
    return `<div class="sb-item" data-view="${item.id}" onclick="navigate('${item.id}')"><i class="fa-solid ${item.icon}"></i><span>${item.label}</span></div>`;
  }).join('');
}

/* ==================== NAVIGATION ==================== */
let currentView = 'dashboard';
const TITLES = { dashboard: 'Dashboard', users: 'User Management', products: 'Products', orders: 'Orders', suppliers: 'Suppliers', reports: 'Reports', lowstock: 'Low Stock Alerts', pos: 'Point of Sale', shop: 'Browse Store', cart: 'My Cart', myorders: 'My Orders' };

function navigate(view) {
  currentView = view;
  document.querySelectorAll('.sb-item').forEach(el => el.classList.toggle('active', el.dataset.view === view));
  const u = currentUser();
  document.getElementById('pageTitle').textContent = TITLES[view] || 'Dashboard';
  document.getElementById('pageSub').textContent = `Welcome back, ${u.name.split(' ')[0]}!`;
  if (window._chart) { try { window._chart.destroy(); } catch {} window._chart = null; }
  renderView(view);
}

function renderView(view) {
  const c = document.getElementById('content');
  const role = currentUser().role;
  if (view === 'dashboard') return role === 'admin' ? adminDash() : role === 'manager' ? managerDash() : role === 'sales' ? salesDash() : role === 'supplier' ? supplierDash() : customerDash();
  if (view === 'users') return renderUsers();
  if (view === 'products') return renderProducts();
  if (view === 'orders' || view === 'myorders') return renderOrders();
  if (view === 'suppliers') return renderSuppliers();
  if (view === 'lowstock') return renderLowStock();
  if (view === 'pos') return renderPOS();
  if (view === 'shop') return renderShop();
  if (view === 'cart') return renderCart();
  if (view === 'reports') return renderReports();
}

/* ==================== DASHBOARDS ==================== */
function adminDash() {
  const users = DB.get('si_users'), products = DB.get('si_products'), orders = DB.get('si_orders');
  document.getElementById('content').innerHTML = `
    <div class="stats">
      ${stat('fa-users','blue','Total Users', users.length, 'up', '+active')}
      ${stat('fa-box','purple','Total Products', products.length, 'up', '+catalog')}
      ${stat('fa-cart-shopping','green','Total Orders', orders.length, 'up', '+all')}
      ${stat('fa-dollar-sign','orange','Revenue', '$' + orders.reduce((s,o)=>s+o.total,0), 'up', '+this month')}
    </div>
    <div class="grid-2">
      <div class="panel"><div class="panel-head"><div><h3>Revenue Overview</h3><p>Last 7 days</p></div></div><div class="panel-body chart"><canvas id="ch1"></canvas></div></div>
      <div class="panel"><div class="panel-head"><h3>Stock Distribution</h3></div><div class="panel-body chart"><canvas id="ch2"></canvas></div></div>
    </div>
    <div class="panel"><div class="panel-head"><div><h3>Recent Orders</h3></div><span class="badge-link" onclick="navigate('orders')">View All →</span></div><div class="panel-body" style="padding:0">${ordersTable(orders.slice(0,4))}</div></div>`;
  drawChart('ch1','line',[1200,1900,1600,2400,2100,2800,3000],['Mon','Tue','Wed','Thu','Fri','Sat','Sun']);
  drawChart('ch2','doughnut',[42,25,20,13],['Electronics','Furniture','Accessories','Stationery']);
}

function managerDash() {
  const products = DB.get('si_products');
  const low = products.filter(p=>p.stock>0&&p.stock<30).length;
  const out = products.filter(p=>p.stock===0).length;
  document.getElementById('content').innerHTML = `
    <div class="stats">
      ${stat('fa-boxes-stacked','blue','Total Stock', products.reduce((s,p)=>s+p.stock,0))}
      ${stat('fa-triangle-exclamation','orange','Low Stock', low)}
      ${stat('fa-ban','red','Out of Stock', out)}
      ${stat('fa-layer-group','purple','Categories', [...new Set(products.map(p=>p.category))].length)}
    </div>
    <div class="grid-2">
      <div class="panel"><div class="panel-head"><div><h3>Stock by Category</h3></div></div><div class="panel-body chart"><canvas id="ch1"></canvas></div></div>
      <div class="panel"><div class="panel-head"><h3>Status</h3></div><div class="panel-body chart"><canvas id="ch2"></canvas></div></div>
    </div>
    <div class="panel"><div class="panel-head"><div><h3>⚠ Low Stock Items</h3></div><span class="badge-link" onclick="navigate('lowstock')">View All →</span></div><div class="panel-body" style="padding:0">${productsTable(products.filter(p=>p.stock<30))}</div></div>`;
  drawChart('ch1','bar',[320,180,95,42],['Electronics','Furniture','Accessories','Stationery']);
  drawChart('ch2','doughnut',[products.length-low-out,low,out],['Healthy','Low','Out']);
}

function salesDash() {
  const orders = DB.get('si_orders');
  document.getElementById('content').innerHTML = `
    <div class="stats">
      ${stat('fa-dollar-sign','green',"Today's Sales",'$'+orders.reduce((s,o)=>s+o.total,0))}
      ${stat('fa-receipt','blue','Orders Today', orders.length)}
      ${stat('fa-users','purple','Customers', [...new Set(orders.map(o=>o.customer))].length)}
      ${stat('fa-chart-line','orange','Avg Order','$'+Math.round(orders.reduce((s,o)=>s+o.total,0)/(orders.length||1)))}
    </div>
    <div class="grid-2">
      <div class="panel"><div class="panel-head"><div><h3>Hourly Sales</h3></div></div><div class="panel-body chart"><canvas id="ch1"></canvas></div></div>
      <div class="panel"><div class="panel-head"><h3>Payment Methods</h3></div><div class="panel-body chart"><canvas id="ch2"></canvas></div></div>
    </div>
    <div class="panel"><div class="panel-head"><div><h3>Recent Transactions</h3></div><button class="btn btn-primary btn-sm" onclick="navigate('pos')"><i class="fa-solid fa-cash-register"></i> New Sale</button></div><div class="panel-body" style="padding:0">${ordersTable(orders.slice(0,4))}</div></div>`;
  drawChart('ch1','bar',[120,280,340,290,410,220],['9AM','11AM','1PM','3PM','5PM','7PM']);
  drawChart('ch2','doughnut',[45,20,25,10],['Card','Cash','Online','Mobile']);
}

function supplierDash() {
  const products = DB.get('si_products'), orders = DB.get('si_orders');
  document.getElementById('content').innerHTML = `
    <div class="stats">
      ${stat('fa-boxes-stacked','blue','My Products', products.length)}
      ${stat('fa-file-invoice','orange','Orders', orders.length)}
      ${stat('fa-truck','green','Delivered', orders.filter(o=>o.status==='delivered').length)}
      ${stat('fa-dollar-sign','purple','Revenue','$'+orders.reduce((s,o)=>s+o.total,0))}
    </div>
    <div class="grid-2">
      <div class="panel"><div class="panel-head"><div><h3>Supply Trend</h3></div></div><div class="panel-body chart"><canvas id="ch1"></canvas></div></div>
      <div class="panel"><div class="panel-head"><h3>Order Status</h3></div><div class="panel-body chart"><canvas id="ch2"></canvas></div></div>
    </div>
    <div class="panel"><div class="panel-head"><div><h3>Purchase Orders</h3></div><span class="badge-link" onclick="navigate('orders')">View All →</span></div><div class="panel-body" style="padding:0">${ordersTable(orders)}</div></div>`;
  drawChart('ch1','line',[2400,3100,2800,4200,3900,5100],['Jan','Feb','Mar','Apr','May','Jun']);
  drawChart('ch2','doughnut',[62,18,14,6],['Delivered','Shipped','Pending','Cancelled']);
}

function customerDash() {
  const products = DB.get('si_products');
  document.getElementById('content').innerHTML = `
    <div class="stats">
      ${stat('fa-box','blue','Available Products', products.length)}
      ${stat('fa-cart-shopping','green','Items in Cart', (DB.get('si_cart',[])||[]).length)}
      ${stat('fa-heart','pink','My Wishlist', 0)}
      ${stat('fa-star','orange','Reward Points', 1240)}
    </div>
    <div class="panel"><div class="panel-head"><div><h3>Featured Products</h3><p>Recommended for you</p></div><span class="badge-link" onclick="navigate('shop')">Shop All →</span></div>
    <div class="panel-body"><div class="product-grid">${products.slice(0,4).map(p=>productCard(p)).join('')}</div></div></div>`;
}

/* ==================== USERS ==================== */
function renderUsers() {
  const users = DB.get('si_users');
  document.getElementById('content').innerHTML = `
    <div class="panel"><div class="panel-head"><div><h3>User Management</h3><p>${users.length} users registered</p></div>
    <button class="btn btn-primary btn-sm" onclick="userModal()"><i class="fa-solid fa-plus"></i> Add User</button></div>
    <div class="panel-body" style="padding:0"><div class="table-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
      <tbody>${users.map(u => `<tr>
        <td><b>${esc(u.name)}</b></td>
        <td>${esc(u.email)}</td>
        <td><span class="status ${u.role==='admin'?'vip':'active'}">${u.role}</span></td>
        <td>${new Date(u.createdAt).toLocaleDateString()}</td>
        <td><div class="action-btns">
          <button class="tbl-btn" onclick="userModal('${u.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="tbl-btn danger" onclick="deleteUser('${u.id}')" ${u.role==='admin'?'disabled':''}><i class="fa-solid fa-trash"></i></button>
        </div></td>
      </tr>`).join('')}</tbody>
    </table></div></div></div>`;
}

function userModal(id=null) {
  const users = DB.get('si_users');
  const u = id ? users.find(x => x.id === id) : null;
  openModal(u ? 'Edit User' : 'Add New User', `
    <form onsubmit="saveUser(event,'${id||''}')">
      <div class="field"><label>Full Name</label><input name="name" value="${u?esc(u.name):''}" required></div>
      <div class="field"><label>Email</label><input type="email" name="email" value="${u?esc(u.email):''}" required ${u?'disabled':''}></div>
      <div class="field"><label>Role</label><select name="role" ${u&&u.role==='admin'?'disabled':''}>
        <option value="manager" ${u&&u.role==='manager'?'selected':''}>Store Manager</option>
        <option value="sales" ${u&&u.role==='sales'?'selected':''}>Sales Staff</option>
        <option value="supplier" ${u&&u.role==='supplier'?'selected':''}>Supplier</option>
        <option value="customer" ${u&&u.role==='customer'?'selected':''}>Customer</option>
        ${u&&u.role==='admin'?'<option value="admin" selected>Admin</option>':''}
      </select></div>
      <div class="field"><label>${u?'New Password (leave blank to keep)':'Password'}</label><input type="password" name="password" ${u?'':'required'} placeholder="${u?'Leave blank to keep current':''}"></div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary"><i class="fa-solid fa-check"></i> Save</button>
      </div>
    </form>`);
}

function saveUser(ev, id) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const users = DB.get('si_users');
  if (id) {
    const u = users.find(x => x.id === id);
    if (!u) return;
    u.name = fd.get('name').trim();
    if (u.role !== 'admin') u.role = fd.get('role');
    if (fd.get('password')) {
      if (!strongPass(fd.get('password'))) return toast('Password too weak!', 'error');
      u.password = fd.get('password');
    }
    DB.set('si_users', users);
    toast('User updated!', 'success');
  } else {
    const email = fd.get('email').trim().toLowerCase();
    if (!validEmail(email)) return toast('Invalid email!', 'error');
    if (users.some(x => x.email.toLowerCase() === email)) return toast('Email already exists!', 'error');
    if (!strongPass(fd.get('password'))) return toast('Weak password!', 'error');
    users.push({ id: uid('U'), name: fd.get('name').trim(), email, password: fd.get('password'), role: fd.get('role'), createdAt: new Date().toISOString() });
    DB.set('si_users', users);
    toast('User added!', 'success');
  }
  closeModal(); renderUsers();
}

function deleteUser(id) {
  if (!confirm('Delete this user?')) return;
  DB.set('si_users', DB.get('si_users').filter(u => u.id !== id));
  toast('User deleted!', 'success');
  renderUsers();
}

/* ==================== PRODUCTS ==================== */
function renderProducts() {
  const products = DB.get('si_products');
  document.getElementById('content').innerHTML = `
    <div class="panel"><div class="panel-head"><div><h3>Product Catalog</h3><p>${products.length} products</p></div>
    <button class="btn btn-primary btn-sm" onclick="productModal()"><i class="fa-solid fa-plus"></i> Add Product</button></div>
    <div class="panel-body" style="padding:0">${productsTable(products)}</div></div>`;
}

function productsTable(products) {
  if (!products.length) return `<div class="empty"><i class="fa-solid fa-box-open"></i><h3>No products</h3><p>Click Add Product to create one</p></div>`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Stock</th><th>Price</th><th>Supplier</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${products.map(p => {
      const st = p.stock === 0 ? 'out-of-stock' : p.stock < 30 ? 'low-stock' : 'in-stock';
      const lbl = p.stock === 0 ? 'Out of Stock' : p.stock < 30 ? 'Low Stock' : 'In Stock';
      return `<tr>
        <td><b>${esc(p.id)}</b></td>
        <td>${esc(p.name)}</td>
        <td>${esc(p.category)}</td>
        <td><b>${p.stock}</b></td>
        <td>$${p.price}</td>
        <td>${esc(p.supplier)}</td>
        <td><span class="status ${st}">${lbl}</span></td>
        <td><div class="action-btns">
          <button class="tbl-btn" onclick="productModal('${p.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="tbl-btn danger" onclick="deleteProduct('${p.id}')"><i class="fa-solid fa-trash"></i></button>
        </div></td>
      </tr>`;
    }).join('')}</tbody>
  </table></div>`;
}

function productModal(id=null) {
  const products = DB.get('si_products');
  const p = id ? products.find(x => x.id === id) : null;
  const suppliers = DB.get('si_suppliers');
  openModal(p ? 'Edit Product' : 'Add Product', `
    <form onsubmit="saveProduct(event,'${id||''}')">
      <div class="field"><label>Product Name</label><input name="name" value="${p?esc(p.name):''}" required></div>
      <div class="form-row">
        <div class="field"><label>Category</label><input name="category" value="${p?esc(p.category):''}" placeholder="Electronics" required></div>
        <div class="field"><label>Price ($)</label><input type="number" step="0.01" min="0" name="price" value="${p?p.price:''}" required></div>
      </div>
      <div class="form-row">
        <div class="field"><label>Stock Quantity</label><input type="number" min="0" name="stock" value="${p?p.stock:''}" required></div>
        <div class="field"><label>Supplier</label><select name="supplier" required>
          ${suppliers.map(s => `<option value="${esc(s.name)}" ${p&&p.supplier===s.name?'selected':''}>${esc(s.name)}</option>`).join('')}
          <option value="Other" ${p&&!suppliers.some(s=>s.name===p.supplier)?'selected':''}>Other</option>
        </select></div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary"><i class="fa-solid fa-check"></i> Save</button>
      </div>
    </form>`);
}

function saveProduct(ev, id) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const products = DB.get('si_products');
  const data = {
    name: fd.get('name').trim(),
    category: fd.get('category').trim(),
    price: parseFloat(fd.get('price')),
    stock: parseInt(fd.get('stock')),
    supplier: fd.get('supplier')
  };
  if (id) {
    Object.assign(products.find(x => x.id === id), data);
    toast('Product updated!', 'success');
  } else {
    products.push({ id: uid('P'), ...data });
    toast('Product added!', 'success');
  }
  DB.set('si_products', products);
  closeModal(); renderView(currentView);
}

function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  DB.set('si_products', DB.get('si_products').filter(p => p.id !== id));
  toast('Product deleted!', 'success');
  renderView(currentView);
}

/* ==================== ORDERS ==================== */
function renderOrders() {
  const orders = DB.get('si_orders');
  const u = currentUser();
  const myOrders = u.role === 'customer' ? orders.filter(o => o.customer === u.name) : orders;
  document.getElementById('content').innerHTML = `
    <div class="panel"><div class="panel-head"><div><h3>Orders</h3><p>${myOrders.length} orders</p></div>
    ${['admin','sales'].includes(u.role) ? `<button class="btn btn-primary btn-sm" onclick="orderModal()"><i class="fa-solid fa-plus"></i> New Order</button>` : ''}</div>
    <div class="panel-body" style="padding:0">${ordersTable(myOrders)}</div></div>`;
}

function ordersTable(orders) {
  if (!orders.length) return `<div class="empty"><i class="fa-solid fa-receipt"></i><h3>No orders yet</h3><p>Orders will appear here</p></div>`;
  const u = currentUser();
  return `<div class="table-wrap"><table>
    <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
    <tbody>${orders.map(o => `<tr>
      <td><b>${esc(o.id)}</b></td>
      <td>${esc(o.customer)}</td>
      <td>${o.items}</td>
      <td><b>$${o.total}</b></td>
      <td><span class="status ${o.status}">${o.status}</span></td>
      <td>${o.date}</td>
      <td><div class="action-btns">
        ${['admin','manager','sales'].includes(u.role) ? `
          <button class="tbl-btn" onclick="orderModal('${o.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="tbl-btn danger" onclick="deleteOrder('${o.id}')"><i class="fa-solid fa-trash"></i></button>
        ` : ''}
        <button class="tbl-btn" onclick="toast('Order ${esc(o.id)}')"><i class="fa-solid fa-eye"></i></button>
      </div></td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function orderModal(id=null) {
  const orders = DB.get('si_orders');
  const o = id ? orders.find(x => x.id === id) : null;
  openModal(o ? 'Edit Order' : 'New Order', `
    <form onsubmit="saveOrder(event,'${id||''}')">
      <div class="field"><label>Customer Name</label><input name="customer" value="${o?esc(o.customer):''}" required></div>
      <div class="form-row">
        <div class="field"><label>Items</label><input type="number" min="1" name="items" value="${o?o.items:1}" required></div>
        <div class="field"><label>Total ($)</label><input type="number" step="0.01" min="0" name="total" value="${o?o.total:''}" required></div>
      </div>
      <div class="field"><label>Status</label><select name="status">
        <option value="pending" ${o&&o.status==='pending'?'selected':''}>Pending</option>
        <option value="processing" ${o&&o.status==='processing'?'selected':''}>Processing</option>
        <option value="shipped" ${o&&o.status==='shipped'?'selected':''}>Shipped</option>
        <option value="delivered" ${o&&o.status==='delivered'?'selected':''}>Delivered</option>
        <option value="cancelled" ${o&&o.status==='cancelled'?'selected':''}>Cancelled</option>
      </select></div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary"><i class="fa-solid fa-check"></i> Save</button>
      </div>
    </form>`);
}

function saveOrder(ev, id) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const orders = DB.get('si_orders');
  const data = { customer: fd.get('customer').trim(), items: parseInt(fd.get('items')), total: parseFloat(fd.get('total')), status: fd.get('status'), date: new Date().toISOString().slice(0,10) };
  if (id) {
    Object.assign(orders.find(x => x.id === id), data);
    toast('Order updated!', 'success');
  } else {
    orders.unshift({ id: uid('ORD'), ...data });
    toast('Order created!', 'success');
  }
  DB.set('si_orders', orders);
  closeModal(); renderView(currentView);
}

function deleteOrder(id) {
  if (!confirm('Delete this order?')) return;
  DB.set('si_orders', DB.get('si_orders').filter(o => o.id !== id));
  toast('Order deleted!', 'success');
  renderView(currentView);
}

/* ==================== SUPPLIERS ==================== */
function renderSuppliers() {
  const sups = DB.get('si_suppliers');
  document.getElementById('content').innerHTML = `
    <div class="panel"><div class="panel-head"><div><h3>Suppliers</h3><p>${sups.length} active</p></div>
    <button class="btn btn-primary btn-sm" onclick="supplierModal()"><i class="fa-solid fa-plus"></i> Add Supplier</button></div>
    <div class="panel-body" style="padding:0"><div class="table-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Products</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>${sups.map(s => `<tr>
        <td><b>${esc(s.name)}</b></td>
        <td>${esc(s.email)}</td>
        <td>${esc(s.phone)}</td>
        <td>${s.products}</td>
        <td><span class="status ${s.status}">${s.status}</span></td>
        <td><div class="action-btns">
          <button class="tbl-btn" onclick="supplierModal('${s.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="tbl-btn danger" onclick="deleteSupplier('${s.id}')"><i class="fa-solid fa-trash"></i></button>
        </div></td>
      </tr>`).join('')}</tbody>
    </table></div></div></div>`;
}

function supplierModal(id=null) {
  const sups = DB.get('si_suppliers');
  const s = id ? sups.find(x => x.id === id) : null;
  openModal(s ? 'Edit Supplier' : 'Add Supplier', `
    <form onsubmit="saveSupplier(event,'${id||''}')">
      <div class="field"><label>Supplier Name</label><input name="name" value="${s?esc(s.name):''}" required></div>
      <div class="field"><label>Email</label><input type="email" name="email" value="${s?esc(s.email):''}" required></div>
      <div class="form-row">
        <div class="field"><label>Phone</label><input name="phone" value="${s?esc(s.phone):''}" required></div>
        <div class="field"><label>Products</label><input type="number" min="0" name="products" value="${s?s.products:0}" required></div>
      </div>
      <div class="field"><label>Status</label><select name="status">
        <option value="active" ${s&&s.status==='active'?'selected':''}>Active</option>
        <option value="inactive" ${s&&s.status==='inactive'?'selected':''}>Inactive</option>
      </select></div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary"><i class="fa-solid fa-check"></i> Save</button>
      </div>
    </form>`);
}

function saveSupplier(ev, id) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const sups = DB.get('si_suppliers');
  const data = { name: fd.get('name').trim(), email: fd.get('email').trim(), phone: fd.get('phone').trim(), products: parseInt(fd.get('products')), status: fd.get('status') };
  if (id) { Object.assign(sups.find(x => x.id === id), data); toast('Supplier updated!', 'success'); }
  else { sups.push({ id: uid('S'), ...data }); toast('Supplier added!', 'success'); }
  DB.set('si_suppliers', sups);
  closeModal(); renderSuppliers();
}

function deleteSupplier(id) {
  if (!confirm('Delete this supplier?')) return;
  DB.set('si_suppliers', DB.get('si_suppliers').filter(s => s.id !== id));
  toast('Supplier deleted!', 'success');
  renderSuppliers();
}

/* ==================== LOW STOCK ==================== */
function renderLowStock() {
  const low = DB.get('si_products').filter(p => p.stock < 30);
  document.getElementById('content').innerHTML = `<div class="panel"><div class="panel-head"><div><h3>⚠ Low Stock Alerts</h3><p>${low.length} items need attention</p></div></div><div class="panel-body" style="padding:0">${productsTable(low)}</div></div>`;
}

/* ==================== POS / SHOP / CART ==================== */
function renderPOS() {
  const products = DB.get('si_products');
  document.getElementById('content').innerHTML = `<div class="panel"><div class="panel-head"><div><h3>Point of Sale</h3><p>Click a product to add to cart</p></div><button class="btn btn-primary btn-sm" onclick="navigate('cart')"><i class="fa-solid fa-cart-shopping"></i> View Cart</button></div><div class="panel-body"><div class="product-grid">${products.map(p=>productCard(p,true)).join('')}</div></div></div>`;
}

function renderShop() {
  const products = DB.get('si_products');
  document.getElementById('content').innerHTML = `<div class="panel"><div class="panel-head"><div><h3>Browse Store</h3><p>${products.length} products available</p></div><button class="btn btn-primary btn-sm" onclick="navigate('cart')"><i class="fa-solid fa-cart-shopping"></i> Cart (${(DB.get('si_cart',[])||[]).length})</button></div><div class="panel-body"><div class="product-grid">${products.map(p=>productCard(p,true)).join('')}</div></div></div>`;
}

function productCard(p, withCart=false) {
  return `<div class="product-card"><div class="product-img"><i class="fa-solid fa-box"></i></div><div class="product-info"><h4>${esc(p.name)}</h4><p>${esc(p.category)} • ${p.stock} in stock</p><div class="price">$${p.price}</div>${withCart?`<button class="add-btn" onclick="addToCart('${p.id}')"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>`:''}</div></div>`;
}

function addToCart(pid) {
  const products = DB.get('si_products');
  const p = products.find(x => x.id === pid);
  if (!p || p.stock <= 0) return toast('Out of stock!', 'error');
  const cart = DB.get('si_cart', []) || [];
  const existing = cart.find(c => c.id === pid);
  if (existing) existing.qty++;
  else cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
  DB.set('si_cart', cart);
  toast(`${p.name} added to cart`, 'success');
}

function renderCart() {
  const cart = DB.get('si_cart', []) || [];
  if (!cart.length) {
    document.getElementById('content').innerHTML = `<div class="empty"><i class="fa-solid fa-cart-shopping"></i><h3>Your cart is empty</h3><p>Browse products to add items</p><button class="btn btn-primary btn-sm mt-20" onclick="navigate('shop')"><i class="fa-solid fa-store"></i> Browse Store</button></div>`;
    return;
  }
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  document.getElementById('content').innerHTML = `<div class="panel"><div class="panel-head"><div><h3>Shopping Cart</h3><p>${cart.length} items</p></div></div><div class="panel-body" style="padding:0"><div class="table-wrap"><table>
    <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th>Actions</th></tr></thead>
    <tbody>${cart.map(c => `<tr>
      <td><b>${esc(c.name)}</b></td>
      <td>$${c.price}</td>
      <td>${c.qty}</td>
      <td><b>$${(c.price*c.qty).toFixed(2)}</b></td>
      <td><button class="tbl-btn danger" onclick="removeCart('${c.id}')"><i class="fa-solid fa-trash"></i></button></td>
    </tr>`).join('')}</tbody>
  </table></div></div>
  <div class="panel-body" style="border-top:1px solid var(--border);text-align:right">
    <div style="font-size:20px;font-weight:800;margin-bottom:14px">Total: <span style="color:var(--primary-dark)">$${total.toFixed(2)}</span></div>
    <button class="btn btn-primary btn-sm" onclick="checkout()"><i class="fa-solid fa-check"></i> Checkout</button>
    <button class="btn btn-outline btn-sm" onclick="DB.set('si_cart',[]);renderCart()"><i class="fa-solid fa-trash"></i> Clear Cart</button>
  </div></div>`;
}

function removeCart(id) {
  DB.set('si_cart', (DB.get('si_cart', []) || []).filter(c => c.id !== id));
  renderCart();
}

function checkout() {
  const cart = DB.get('si_cart', []) || [];
  if (!cart.length) return;
  const u = currentUser();
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const orders = DB.get('si_orders');
  orders.unshift({ id: uid('ORD'), customer: u.name, items: cart.length, total: parseFloat(total.toFixed(2)), status: 'pending', date: new Date().toISOString().slice(0,10) });
  DB.set('si_orders', orders);
  DB.set('si_cart', []);
  toast('Order placed successfully!', 'success');
  setTimeout(() => navigate('myorders'), 600);
}

/* ==================== REPORTS ==================== */
function renderReports() {
  document.getElementById('content').innerHTML = `
    <div class="stats">
      ${stat('fa-dollar-sign','green','Total Revenue','$12,847','up','+18%')}
      ${stat('fa-cart-shopping','blue','Total Orders', DB.get('si_orders').length,'up','+8%')}
      ${stat('fa-box','purple','Products', DB.get('si_products').length,'up','+catalog')}
      ${stat('fa-users','orange','Customers', DB.get('si_users').filter(u=>u.role==='customer').length)}
    </div>
    <div class="grid-2">
      <div class="panel"><div class="panel-head"><h3>Revenue Trend</h3></div><div class="panel-body chart"><canvas id="ch1"></canvas></div></div>
      <div class="panel"><div class="panel-head"><h3>Category Breakdown</h3></div><div class="panel-body chart"><canvas id="ch2"></canvas></div></div>
    </div>`;
  drawChart('ch1','line',[1200,1900,1600,2400,2100,2800,3000],['Mon','Tue','Wed','Thu','Fri','Sat','Sun']);
  drawChart('ch2','doughnut',[45,25,20,10],['Electronics','Furniture','Accessories','Stationery']);
}

/* ==================== CHART ==================== */
function drawChart(id, type, data, labels) {
  const ctx = document.getElementById(id);
  if (!ctx || !window.Chart) return;
  window._chart = new Chart(ctx, {
    type,
    data: {
      labels,
      datasets: [{
        data,
        borderColor: '#6366f1',
        backgroundColor: type === 'line'
          ? (c => { const g = c.chart.ctx.createLinearGradient(0,0,0,300); g.addColorStop(0,'rgba(99,102,241,.3)'); g.addColorStop(1,'rgba(99,102,241,0)'); return g; })
          : type === 'bar' ? ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ec4899'] : ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ec4899'],
        fill: type === 'line',
        tension: .4,
        borderWidth: type === 'line' ? 3 : 0,
        borderRadius: type === 'bar' ? 8 : 0,
        pointRadius: 4,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#6366f1',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: type === 'doughnut' ? '70%' : undefined,
      plugins: { legend: { display: type === 'doughnut', position: 'bottom', labels: { padding: 12, usePointStyle: true, boxWidth: 8, font: { size: 11 } } } },
      scales: type === 'doughnut' ? {} : {
        y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } }
      }
    }
  });
}

/* ==================== STAT CARD ==================== */
function stat(icon, color, label, value, trend, trendText) {
  return `<div class="stat"><div class="top"><div class="icon ${color}"><i class="fa-solid ${icon}"></i></div>
    ${trend ? `<div class="trend ${trend}"><i class="fa-solid fa-arrow-${trend==='up'?'up':'down'}"></i>${trendText||''}</div>` : ''}
    </div><h3>${value}</h3><p>${label}</p></div>`;
}

/* ==================== MODAL ==================== */
function openModal(title, body) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = body;
  document.getElementById('modal').classList.add('active');
}
function closeModal() { document.getElementById('modal').classList.remove('active'); }

/* ==================== MISC ==================== */
function showNotif() { toast('No new notifications', 'success'); }
function showProfile() {
  const u = currentUser();
  openModal('My Profile', `<div style="text-align:center;padding:10px 0">
    <div style="width:70px;height:70px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;display:inline-grid;place-items:center;font-size:28px;font-weight:700;margin-bottom:12px">${(u.name[0]||'U').toUpperCase()}</div>
    <h3 style="font-size:18px;margin-bottom:4px">${esc(u.name)}</h3>
    <p style="color:var(--gray);font-size:13px;margin-bottom:16px">${esc(u.email)}</p>
    <span class="status vip">${u.role}</span>
  </div>`);
}

/* ==================== INIT ==================== */
(function init() {
  seed();
  const session = DB.get('si_session', null);
  if (session && session.userId) {
    const u = currentUser();
    if (u) {
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('app').classList.add('active');
      buildSidebar(u.role);
      setSidebarUser(u);
      navigate('dashboard');
      return;
    }
  }
  document.getElementById('loginScreen').style.display = 'grid';
})();
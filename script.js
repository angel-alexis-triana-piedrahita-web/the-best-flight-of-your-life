// Estado principal
let items = loadItems();
let editingId = null;

/* =========================
   Persistencia
========================= */
function loadItems(){
  return JSON.parse(localStorage.getItem("trips")) ?? [];
}

function saveItems(data){
  localStorage.setItem("trips", JSON.stringify(data));
}

/* =========================
   CRUD
========================= */
function createItem(data){
  return {
    id: Date.now(),
    name: data.name,
    description: data.description ?? "",
    date: data.date,
    active: true,
    priority: data.priority,
    category: data.category,
    createdAt: new Date().toISOString(),
    updatedAt: null
  };
}

function addItem(item){
  items = [...items, item];
  saveItems(items);
  renderItems(items);
}

function updateItem(id, updates){
  items = items.map(item =>
    item.id === id
      ? { ...item, ...updates, updatedAt: new Date().toISOString() }
      : item
  );
  saveItems(items);
  renderItems(items);
}

function deleteItem(id){
  items = items.filter(item => item.id !== id);
  saveItems(items);
  renderItems(items);
}

function toggleItemActive(id){
  items = items.map(item =>
    item.id === id ? { ...item, active: !item.active } : item
  );
  saveItems(items);
  renderItems(items);
}

function editItem(id){
  const item = items.find(item => item.id === id);
  if(!item) return;

  document.getElementById("name").value = item.name;
  document.getElementById("date").value = item.date;
  document.getElementById("priority").value = item.priority;
  document.getElementById("category").value = item.category;

  editingId = id;
}

/* =========================
   Filtros y búsqueda
========================= */
function searchItems(list, text = ""){
  return list.filter(item =>
    item.name.toLowerCase().includes(text.toLowerCase())
  );
}

function filterByStatus(list, status = "all"){
  if(status === "all") return list;
  return list.filter(item =>
    status === "active" ? item.active : !item.active
  );
}

function filterByCategory(list, category = "all"){
  if(category === "all") return list;
  return list.filter(item => item.category === category);
}

function filterByPriority(list, priority = "all"){
  if(priority === "all") return list;
  return list.filter(item => item.priority === priority);
}

function applyFilters(list, filters){
  return searchItems(
    filterByPriority(
      filterByCategory(
        filterByStatus(list, filters.status),
        filters.category
      ),
      filters.priority
    ),
    filters.search
  );
}

/* =========================
   Estadísticas
========================= */
function getStats(list){
  return list.reduce((acc,item)=>{
    acc.total++;
    item.active ? acc.active++ : acc.inactive++;
    acc.categories[item.category] =
      (acc.categories[item.category] ?? 0) + 1;
    return acc;
  },{ total:0, active:0, inactive:0, categories:{} });
}

/* =========================
   Render
========================= */
function renderStats(){
  const s = getStats(items);

  const categories = Object.entries(s.categories)
    .map(([cat,count]) => `${cat}: ${count}`)
    .join(" | ");

  document.getElementById("stats").innerHTML = `
    Total: ${s.total} |
    Active: ${s.active} |
    Inactive: ${s.inactive}<br>
    ${categories}
  `;
}

function renderItems(list){
  const ul = document.getElementById("list");
  ul.innerHTML = list.map(item => `
    <li class="${item.priority} ${!item.active ? "inactive" : ""}">
      ${item.name} - ${item.date} - ${item.category}
      <button onclick="toggleItemActive(${item.id})">Toggle</button>
      <button onclick="editItem(${item.id})">Edit</button>
      <button onclick="deleteItem(${item.id})">Delete</button>
    </li>
  `).join("");

  renderStats();
}

/* =========================
   Eventos
========================= */
document.getElementById("travel-form").addEventListener("submit", e => {
  e.preventDefault();

  const data = {
    name: document.getElementById("name").value,
    date: document.getElementById("date").value,
    priority: document.getElementById("priority").value,
    category: document.getElementById("category").value
  };

  if(editingId){
    updateItem(editingId, data);
    editingId = null;
  } else {
    addItem(createItem(data));
  }

  e.target.reset();
});

function handleFilters(){
  const filters = {
    status: document.getElementById("status-filter").value,
    priority: document.getElementById("priority-filter").value,
    category: document.getElementById("category-filter").value,
    search: document.getElementById("search").value
  };

  renderItems(applyFilters(items, filters));
}

["status-filter","priority-filter","category-filter","search"]
  .forEach(id =>
    document.getElementById(id).addEventListener("input", handleFilters)
  );

// Inicial
renderItems(items);
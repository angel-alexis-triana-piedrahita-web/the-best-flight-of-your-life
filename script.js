let items = loadItems();

function loadItems(){
  return JSON.parse(localStorage.getItem("trips")) ?? [];
}

function saveItems(data){
  localStorage.setItem("trips", JSON.stringify(data));
}

function createItem(data){
  return {
    id: Date.now(),
    name: data.name,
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

function searchItems(list, text=""){
  return list.filter(item =>
    item.name.toLowerCase().includes(text.toLowerCase())
  );
}

function getStats(list){
  return list.reduce((acc,item)=>{
    acc.total++;
    item.active ? acc.active++ : acc.inactive++;
    acc.categories[item.category] = (acc.categories[item.category] ?? 0)+1;
    return acc;
  },{total:0,active:0,inactive:0,categories:{}});
}

function renderStats(){
  const s = getStats(items);
  document.getElementById("stats").innerHTML =
    `Total: ${s.total} | Active: ${s.active} | Inactive: ${s.inactive}`;
}

function renderItems(list){
  const ul = document.getElementById("list");
  ul.innerHTML = list.map(item=>`
    <li class="${item.priority} ${!item.active?'inactive':''}">
      ${item.name} - ${item.date} - ${item.category}
      <button onclick="toggleItemActive(${item.id})">Toggle</button>
      <button onclick="deleteItem(${item.id})">Delete</button>
    </li>
  `).join("");
  renderStats();
}

document.getElementById("travel-form").addEventListener("submit", e => {
  e.preventDefault();

  const data = {
    name: document.getElementById("name").value,
    date: document.getElementById("date").value,
    priority: document.getElementById("priority").value,
    category: document.getElementById("category").value
  };

  addItem(createItem(data));
  e.target.reset();
});

document.getElementById("search").addEventListener("input",e=>{
  const filtered = searchItems(items, e.target.value);
  renderItems(filtered);
});

renderItems(items);

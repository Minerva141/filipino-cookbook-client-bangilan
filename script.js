// ====== CONFIGURATION ======
// NOTE: This demo lets the tester type in any token and forwards it as-is.
// The client never decides who is an admin — the API itself checks the
// token on every request and enforces access. That is the correct model:
// role checks belong on the server, never in client-side code.
const API_BASE = 'http://localhost/filipino-cookbook-api-fontanos/public/api';

// The API does not expose a GET /api/origins endpoint, so this list is
// based on the fixed origin_id values confirmed during Part 4 testing.
const ORIGINS = [
  { origin_id: 1, origin_name: 'Bacolod' },
  { origin_id: 2, origin_name: 'Bicol Region' },
  { origin_id: 3, origin_name: 'Ilocos Region' },
  { origin_id: 4, origin_name: 'Philippines' }
];

const tokenInput = document.getElementById('tokenInput');
const applyTokenBtn = document.getElementById('applyTokenBtn');
const tokenStatus = document.getElementById('tokenStatus');

function getToken() {
  let raw = tokenInput.value.trim();
  if (!raw) return '';
  // Accept the token whether or not the user typed "Bearer " themselves
  raw = raw.replace(/^Bearer\s+/i, '');
  return 'Bearer ' + raw;
}

applyTokenBtn.addEventListener('click', () => {
  tokenStatus.textContent = 'Token applied. Reloading data with this token...';
  loadData();
});

const statusEl = document.getElementById('status');
const gridEl = document.getElementById('foodGrid');
const tabsEl = document.getElementById('categoryTabs');
const searchInput = document.getElementById('searchInput');
const addFoodBtn = document.getElementById('addFoodBtn');

let allFoods = [];
let categories = [];
let ingredientsList = [];
let activeCategory = 'all';

// ====== API HELPERS ======
async function apiGet(path) {
  const res = await fetch(API_BASE + path, {
    headers: {
      'Authorization': getToken(),
      'Accept': 'application/json'
    }
  });
  if (!res.ok) {
    throw new Error('Request failed: ' + res.status);
  }
  return res.json();
}

async function apiPost(path, body) {
  const res = await fetch(API_BASE + path, {
    method: 'POST',
    headers: {
      'Authorization': getToken(),
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

// ====== LOAD DATA ======
async function loadData() {
  try {
    statusEl.textContent = 'Loading recipes...';
    const [foods, cats, ingredients] = await Promise.all([
      apiGet('/foods'),
      apiGet('/categories'),
      apiGet('/ingredients')
    ]);
    allFoods = foods;
    categories = cats;
    ingredientsList = ingredients;
    buildCategoryTabs();
    populateAddFoodForm();
    renderGrid(allFoods);
    statusEl.textContent = '';
    tokenStatus.textContent = 'Token accepted — data loaded successfully. The API itself enforces what this token is allowed to do (e.g. POST will be blocked with 403 if this is a read-only token).';
  } catch (err) {
    statusEl.textContent = 'Could not load recipes. Make sure the API server is running. (' + err.message + ')';
  }
}

// ====== CATEGORY TABS ======
function buildCategoryTabs() {
  activeCategory = 'all';
  tabsEl.innerHTML = '<button class="tab active" data-category="all">All</button>';

  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'tab';
    btn.dataset.category = cat.category_name;
    btn.textContent = cat.category_name;
    btn.addEventListener('click', () => {
      activeCategory = cat.category_name;
      setActiveTab(btn);
      applyFilters();
    });
    tabsEl.appendChild(btn);
  });

  tabsEl.querySelector('[data-category="all"]').addEventListener('click', (e) => {
    activeCategory = 'all';
    setActiveTab(e.target);
    applyFilters();
  });
}

function setActiveTab(activeBtn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  activeBtn.classList.add('active');
}

// ====== FILTERING ======
function applyFilters() {
  const term = searchInput.value.trim().toLowerCase();
  let filtered = allFoods;

  if (activeCategory !== 'all') {
    filtered = filtered.filter(f => f.category_name === activeCategory);
  }
  if (term) {
    filtered = filtered.filter(f => f.food_name.toLowerCase().includes(term));
  }

  renderGrid(filtered);
}

searchInput.addEventListener('input', applyFilters);

// ====== RENDER GRID ======
function renderGrid(foods) {
  gridEl.innerHTML = '';
  if (foods.length === 0) {
    statusEl.textContent = 'No dishes match your search.';
    return;
  }
  statusEl.textContent = '';

  foods.forEach(food => {
    const card = document.createElement('div');
    card.className = 'food-card';
    card.innerHTML = `
      <span class="category-label">${food.category_name}</span>
      <h3>${food.food_name}</h3>
      <p class="origin">${food.origin_name}</p>
    `;
    card.addEventListener('click', () => openModal(food));
    gridEl.appendChild(card);
  });
}

// ====== MODAL (view recipe) ======
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');

function openModal(food) {
  document.getElementById('modalCategory').textContent = food.category_name;
  document.getElementById('modalName').textContent = food.food_name;
  document.getElementById('modalOrigin').textContent = food.origin_name;
  document.getElementById('modalInstructions').textContent = food.instructions;

  const ingredientsEl = document.getElementById('modalIngredients');
  ingredientsEl.innerHTML = '';
  (food.ingredients || []).forEach(ing => {
    const span = document.createElement('span');
    span.textContent = ing;
    ingredientsEl.appendChild(span);
  });

  modalOverlay.classList.add('open');
}

function closeModal() {
  modalOverlay.classList.remove('open');
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeAddFoodModal();
  }
});

// ====== ADD FOOD MODAL ======
const addFoodOverlay = document.getElementById('addFoodOverlay');
const addFoodClose = document.getElementById('addFoodClose');
const addFoodForm = document.getElementById('addFoodForm');
const addFoodStatus = document.getElementById('addFoodStatus');
const categorySelect = document.getElementById('categorySelect');
const originSelect = document.getElementById('originSelect');
const ingredientChecklist = document.getElementById('ingredientChecklist');

function populateAddFoodForm() {
  categorySelect.innerHTML = categories
    .map(c => `<option value="${c.category_id}">${c.category_name}</option>`)
    .join('');

  originSelect.innerHTML = ORIGINS
    .map(o => `<option value="${o.origin_id}">${o.origin_name}</option>`)
    .join('');

  ingredientChecklist.innerHTML = ingredientsList
    .map(i => `
      <label>
        <input type="checkbox" value="${i.ingredient_id}">
        ${i.ingredient_name}
      </label>
    `)
    .join('');
}

addFoodBtn.addEventListener('click', () => {
  addFoodStatus.textContent = '';
  addFoodStatus.className = '';
  addFoodForm.reset();
  addFoodOverlay.classList.add('open');
});

addFoodClose.addEventListener('click', closeAddFoodModal);
addFoodOverlay.addEventListener('click', (e) => {
  if (e.target === addFoodOverlay) closeAddFoodModal();
});

function closeAddFoodModal() {
  addFoodOverlay.classList.remove('open');
}

addFoodForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const checkedIngredients = Array.from(
    ingredientChecklist.querySelectorAll('input[type="checkbox"]:checked')
  ).map(cb => parseInt(cb.value, 10));

  const payload = {
    food_name: document.getElementById('foodNameInput').value,
    category_id: parseInt(categorySelect.value, 10),
    origin_id: parseInt(originSelect.value, 10),
    instructions: document.getElementById('instructionsInput').value,
    ingredient_ids: checkedIngredients
  };

  addFoodStatus.textContent = 'Submitting...';
  addFoodStatus.className = '';

  const { status, data } = await apiPost('/foods', payload);

  if (status === 201) {
    addFoodStatus.textContent = 'Success: ' + (data.message || 'Food added.');
    addFoodStatus.className = 'status-success';
    await loadData();
    setTimeout(closeAddFoodModal, 4000);
  } else {
    addFoodStatus.textContent = 'Error ' + status + ': ' + (data.message || 'Request failed.');
    addFoodStatus.className = 'status-error';
  }
});

// ====== RATE LIMIT TEST ======
const rateLimitBtn = document.getElementById('rateLimitBtn');
const rateLimitStatus = document.getElementById('rateLimitStatus');

rateLimitBtn.addEventListener('click', async () => {
  rateLimitBtn.disabled = true;
  const totalRequests = 65;
  let successCount = 0;
  let blockedCount = 0;

  for (let i = 1; i <= totalRequests; i++) {
    rateLimitStatus.textContent = `Sending request ${i} of ${totalRequests}...`;
    try {
      const res = await fetch(API_BASE + '/foods', {
        headers: {
          'Authorization': getToken(),
          'Accept': 'application/json'
        }
      });
      if (res.status === 429) {
        blockedCount++;
      } else if (res.ok) {
        successCount++;
      }
    } catch (err) {
      // Network error, skip counting
    }
  }

  rateLimitStatus.textContent =
    `Sent ${totalRequests} requests: ${successCount} succeeded (200), ` +
    `${blockedCount} blocked (429 Too Many Requests).` +
    (blockedCount > 0
      ? ' Rate limiting is working as expected.'
      : ' No requests were blocked — the limit may not have been reached, or the session did not persist cookies.');

  rateLimitBtn.disabled = false;
});

// ====== INIT ======
loadData();
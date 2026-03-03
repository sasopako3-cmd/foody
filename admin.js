// ============================================
//  FOODY – Admin Dashboard Logic (PRO)
// ============================================

const defaultMenu = [
    { id: 1, cat: 'Sandwich Froid', name: 'Sandwich Oeuf', desc: 'Avec Salade + Frites', ingredients: ['Oeuf', 'Frites', 'Salade'], price: 12, images: ['https://img.olaclick.com/users/free/store/snack-tanger/products/shandwish-ouef.jpg'] },
    { id: 2, cat: 'Sandwich Froid', name: 'Sandwich Cacher', desc: 'Avec Salade + Frites', ingredients: ['Cacher', 'Frites', 'Salade'], price: 12, images: ['https://img.olaclick.com/users/free/store/snack-tanger/products/shandwish-cacher.jpg'] },
    { id: 12, cat: 'Sandwich Chaud', name: 'Sandwich Kefta', desc: 'Viande hachée grillée', ingredients: ['Kefta', 'Frites', 'Oignons'], price: 22, images: ['https://img.olaclick.com/users/free/store/snack-tanger/products/shandwish-kefta.jpg'] },
];

const defaultCatEmojis = { 'Sandwich Froid': '🥪', 'Sandwich Chaud': '🔥', 'Tacos': '🌮', 'Burgers': '🍔', 'Panini': '🥖', 'Plats': '🍽️' };

let menu = JSON.parse(localStorage.getItem('foody_menu')) || defaultMenu;
let catEmojis = JSON.parse(localStorage.getItem('foody_cat_emojis')) || defaultCatEmojis;
let wifiData = JSON.parse(localStorage.getItem('foody_wifi')) || { ssid: 'Foody_Guest', pass: 'foody2026' };
let promoId = localStorage.getItem('foody_promo_id') || null;

document.addEventListener('DOMContentLoaded', () => { refreshUI(); initForms(); });

function refreshUI() {
    renderMenuTable();
    renderCatTable();
    populateCatDropdown();
    initWifiForm();
    updateStats();
}

function renderMenuTable() {
    const tbody = document.querySelector('#menuTable tbody');
    if (!tbody) return;
    tbody.innerHTML = menu.map(item => {
        const images = item.images || (item.img ? [item.img] : []);
        const firstImg = images.length > 0 ? images[0] : '';
        return `
        <tr>
            <td>
                <div style="width:50px; height:50px; background:#eee; border-radius:8px; overflow:hidden; border:1px solid #ddd">
                    ${firstImg ? `<img src="${firstImg}" style="width:100%; height:100%; object-fit:cover" onerror="this.src='https://via.placeholder.com/50?text=Error'">` : '<div style="display:flex;align-items:center;justify-content:center;height:100%;font-size:20px">🍴</div>'}
                </div>
                ${images.length > 1 ? `<small style="display:block;text-align:center;font-size:10px;color:var(--primary)">+${images.length - 1} images</small>` : ''}
            </td>
            <td><strong>${item.name}</strong><br><small style="color:#888">${item.desc}</small></td>
            <td>${item.cat}</td>
            <td>MAD ${item.price.toFixed(2)}</td>
            <td><span class="promo-star action-btn ${promoId == item.id ? 'promo-active' : ''}" onclick="togglePromo(${item.id})">⭐</span></td>
            <td><button class="action-btn" onclick="deleteItem(${item.id})">🗑️</button></td>
        </tr>`;
    }).join('');
}

function initForms() {
    document.getElementById('foodForm').onsubmit = async (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('itemFile');
        const urlInput = document.getElementById('itemImg').value;

        let images = urlInput.split(/[\n,]/).map(s => s.trim()).filter(s => s.length > 0);

        if (fileInput.files.length > 0) {
            for (let file of fileInput.files) {
                const base64 = await toBase64(file);
                images.push(base64);
            }
        }

        const ingredients = document.getElementById('itemIngredients').value.split(',').map(s => s.trim()).filter(s => s.length > 0);

        const newItem = {
            id: Date.now(),
            name: document.getElementById('itemName').value,
            cat: document.getElementById('itemCat').value,
            desc: document.getElementById('itemDesc').value,
            ingredients: ingredients,
            price: parseFloat(document.getElementById('itemPrice').value),
            images: images,
            img: images[0] || ''
        };
        menu.push(newItem);
        saveAndRefresh();
        e.target.reset();
        showToast('Produit ajouté avec succès !');
    };

    document.getElementById('catForm').onsubmit = (e) => {
        e.preventDefault();
        catEmojis[document.getElementById('catName').value] = document.getElementById('catEmoji').value;
        saveAndRefresh();
        e.target.reset();
        showToast('Catégorie ajoutée !');
    };

    document.getElementById('wifiForm').onsubmit = (e) => {
        e.preventDefault();
        wifiData.ssid = document.getElementById('wifiSSID').value;
        wifiData.pass = document.getElementById('wifiPassInput').value;
        saveAndRefresh();
        showToast('WiFi mis à jour !');
    };
}

const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
});

function deleteItem(id) { if (confirm('Supprimer cet article ?')) { menu = menu.filter(m => m.id != id); if (promoId == id) promoId = null; saveAndRefresh(); } }
function togglePromo(id) { promoId = (promoId == id ? null : id); saveAndRefresh(); }
function saveAndRefresh() {
    localStorage.setItem('foody_menu', JSON.stringify(menu));
    localStorage.setItem('foody_cat_emojis', JSON.stringify(catEmojis));
    localStorage.setItem('foody_wifi', JSON.stringify(wifiData));
    if (promoId) localStorage.setItem('foody_promo_id', promoId); else localStorage.removeItem('foody_promo_id');
    refreshUI();
}
function resetDefaults() { if (confirm('Voulez-vous réinitialiser toutes les données ?')) { localStorage.clear(); location.reload(); } }
function showToast(msg) { const t = document.getElementById('adminToast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3000); }
function showSection(id, btn) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    btn.classList.add('active');
}
function populateCatDropdown() { document.getElementById('itemCat').innerHTML = Object.keys(catEmojis).map(c => `<option value="${c}">${c}</option>`).join(''); }
function renderCatTable() { document.querySelector('#catTable tbody').innerHTML = Object.keys(catEmojis).map(cat => `<tr><td>${catEmojis[cat]}</td><td><strong>${cat}</strong></td><td>${menu.filter(m => m.cat === cat).length} items</td><td><button class="action-btn" onclick="deleteCat('${cat}')">🗑️</button></td></tr>`).join(''); }
function deleteCat(cat) { if (menu.some(m => m.cat === cat)) return alert('Supprimez d\'abord les produits de cette catégorie !'); delete catEmojis[cat]; saveAndRefresh(); }
function initWifiForm() { document.getElementById('wifiSSID').value = wifiData.ssid; document.getElementById('wifiPassInput').value = wifiData.pass; document.getElementById('hintS').textContent = wifiData.ssid; document.getElementById('hintP').textContent = wifiData.pass; }
function updateStats() { document.getElementById('stat-products').textContent = menu.length; document.getElementById('stat-cats').textContent = Object.keys(catEmojis).length; document.getElementById('stat-promo').textContent = promoId ? 'OUI' : 'NON'; }

// ============================================
//  FOODY – Data & Persistence
// ============================================

const WHATSAPP_NUMBER = '212626081745';

// Default Data
const defaultMenu = [
    { id: 1, cat: 'Sandwich Froid', name: 'Sandwich Oeuf', desc: 'Avec Salade + Frites', price: 12, img: 'https://img.olaclick.com/users/free/store/snack-tanger/products/shandwish-ouef.jpg' },
    { id: 2, cat: 'Sandwich Froid', name: 'Sandwich Cacher', desc: 'Avec Salade + Frites', price: 12, img: 'https://img.olaclick.com/users/free/store/snack-tanger/products/shandwish-cacher.jpg' },
    { id: 12, cat: 'Sandwich Chaud', name: 'Sandwich Kefta', desc: 'Viande hachée grillée, salade, frites', price: 22, img: 'https://img.olaclick.com/users/free/store/snack-tanger/products/shandwish-kefta.jpg' },
    { id: 19, cat: 'Tacos', name: 'Tacos Viande Hachée', desc: 'Viande hachée, fromage, sauce', price: 30, badge: 'Spécial', img: 'https://img.olaclick.com/users/free/store/snack-tanger/products/tacos-viande-hachee.jpg' },
    { id: 25, cat: 'Burgers', name: 'Normal Burger', desc: 'Steak haché, fromage, salade, sauce', price: 25, img: 'https://img.olaclick.com/users/free/store/snack-tanger/products/normal-burger.jpg' },
    { id: 28, cat: 'Panini', name: 'Panini Fromage', desc: 'Fromage fondu, grillé', price: 20, img: 'https://img.olaclick.com/users/free/store/snack-tanger/products/panini-fromage.jpg' },
];

const defaultCatEmojis = { 'Sandwich Froid': '🥪', 'Sandwich Chaud': '🔥', 'Tacos': '🌮', 'Burgers': '🍔', 'Panini': '🥖', 'Plats': '🍽️' };

// Persistence Layer
let menu = JSON.parse(localStorage.getItem('foody_menu')) || defaultMenu;
let catEmojis = JSON.parse(localStorage.getItem('foody_cat_emojis')) || defaultCatEmojis;
let wifiData = JSON.parse(localStorage.getItem('foody_wifi')) || { ssid: 'Foody_Guest', pass: 'foody2026' };
let promoId = localStorage.getItem('foody_promo_id') || null;

let categories = [...new Set(menu.map(m => m.cat))];
let cart = [];
let serviceType = 'onsite';
let currentSlide = 0;

// INIT
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    categories = [...new Set(menu.map(m => m.cat))];
    renderCatNav();
    renderDropdown();
    renderMenu();
    renderPromo();
    setupScroll();
    startSlider();
    updateWifiUI();

    setLang('fr', document.querySelector('.lang-btn'));
    updateStatus();

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            document.getElementById('headerNav').classList.remove('mobile-open');
        });
    });
}

function updateWifiUI() {
    const ssidEl = document.querySelector('.wifi-modal-box p:nth-child(1)');
    const passEl = document.getElementById('wifiPass');
    const qrEl = document.getElementById('wifiQR');
    if (ssidEl) ssidEl.innerHTML = `<strong>SSID:</strong> ${wifiData.ssid}`;
    if (passEl) passEl.textContent = wifiData.pass;
    if (qrEl) qrEl.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=WIFI:S:${wifiData.ssid};T:WPA;P:${wifiData.pass};;`;
}

function renderPromo() {
    const promoSection = document.getElementById('promo-section');
    if (!promoId) {
        if (promoSection) promoSection.style.display = 'none';
        return;
    }
    const item = menu.find(m => m.id == promoId);
    if (!item) return;

    if (promoSection) {
        promoSection.style.display = 'block';
        document.getElementById('promo-item-name').textContent = item.name;
        document.getElementById('promo-item-price').textContent = `MAD ${item.price.toFixed(2)}`;
        document.getElementById('promo-item-img').src = item.img || '';
        document.getElementById('promo-item-cta').onclick = () => addItem(item.id);
    }
}


// STATUS LOGIC
function updateStatus() {
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay(); // 0=Sun, 1=Mon...

    let isOpen = false;
    if (day >= 1 && day <= 4) { // Mon-Thu
        if (hour >= 11 && hour < 23) isOpen = true;
    } else if (day === 5 || day === 6) { // Fri-Sat
        if (hour >= 11 && hour <= 23) isOpen = true;
    } else if (day === 0) { // Sun
        if (hour >= 12 && hour < 23) isOpen = true;
    }

    const badge = document.getElementById('statusBadge');
    if (!badge) return;
    badge.className = 'status-badge ' + (isOpen ? 'status-open' : 'status-closed');
    const textEl = document.getElementById('statusText');
    if (textEl) {
        textEl.setAttribute('data-i18n', isOpen ? 'status_open' : 'status_closed');
        // Initial text
        textEl.textContent = isOpen ? 'Ouvert' : 'Fermé';
    }
}

// SLIDER
function startSlider() {
    setInterval(() => { goSlide((currentSlide + 1) % 3); }, 5000);
}
function goSlide(n) {
    currentSlide = n;
    document.querySelectorAll('.slide').forEach((s, i) => s.classList.toggle('slide-active', i === n));
    document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('dot-active', i === n));
}

// IMAGE HELPER
function imgTag(item) {
    const emoji = catEmojis[item.cat] || '🍴';
    const firstImg = (item.images && item.images.length > 0) ? item.images[0] : (item.img || '');
    if (firstImg) return `<img src="${firstImg}" alt="${item.name}" onerror="this.style.display='none';this.parentNode.textContent='${emoji}'" loading="lazy" />`;
    return emoji;
}

// CATEGORY NAV
function renderCatNav() {
    document.getElementById('catScroll').innerHTML = categories.map((c, i) =>
        `<button class="cat-btn${i === 0 ? ' active' : ''}" data-cat="${c}" onclick="scrollToCat('${c}',this)">${catEmojis[c] || '🍴'} ${c}</button>`
    ).join('');
}

function renderDropdown() {
    document.getElementById('dropdownMenu').innerHTML = categories.map(c =>
        `<button class="dd-item" onclick="ddGo('${c}')">${c}</button>`
    ).join('');
}

function toggleDropdown() {
    document.getElementById('dropdownMenu').classList.toggle('open');
    document.getElementById('dropdownBg').classList.toggle('open');
}

function ddGo(cat) {
    toggleDropdown();
    const el = document.getElementById('cat-' + cat.replace(/\s/g, '-'));
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
}

function toggleSearch() {
    const bar = document.getElementById('searchBar');
    bar.classList.toggle('open');
    if (bar.classList.contains('open')) document.getElementById('searchInput').focus();
    else { document.getElementById('searchInput').value = ''; searchProducts(''); }
}

function searchProducts(q) {
    const query = q.toLowerCase().trim();
    document.querySelectorAll('.product-card').forEach(c => {
        const name = c.querySelector('.p-name').textContent.toLowerCase();
        const desc = c.querySelector('.p-desc').textContent.toLowerCase();
        c.classList.toggle('hidden', query && !name.includes(query) && !desc.includes(query));
    });
    document.querySelectorAll('.cat-section').forEach(s => {
        s.style.display = s.querySelectorAll('.product-card:not(.hidden)').length === 0 && query ? 'none' : 'block';
    });
}

function scrollToCat(cat, btn) {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const el = document.getElementById('cat-' + cat.replace(/\s/g, '-'));
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
}

// MENU RENDER
function renderMenu() {
    document.getElementById('menuWrap').innerHTML = categories.map(cat => {
        const items = menu.filter(m => m.cat === cat);
        return `
      <section class="cat-section" id="cat-${cat.replace(/\s/g, '-')}">
        <h2 class="cat-title">${cat}</h2>
        ${items.map((item, i) => `
          <div class="product-card" style="animation-delay:${i * 0.06}s" onclick="openProductModal(${item.id})">
            ${item.badge ? `<span class="p-badge">${item.badge}</span>` : ''}
            <div class="p-info">
              <div class="p-name">${item.name}</div>
              <div class="p-desc">${item.desc}</div>
              <div class="p-price">MAD ${item.price.toFixed(2)}</div>
            </div>
            <div class="p-img">${imgTag(item)}</div>
            <button class="p-add" onclick="event.stopPropagation();addItem(${item.id})">+</button>
          </div>
        `).join('')}
      </section>`;
    }).join('');
}

// SCROLL
function setupScroll() {
    window.addEventListener('scroll', () => {
        let active = categories[0];
        categories.forEach(cat => {
            const el = document.getElementById('cat-' + cat.replace(/\s/g, '-'));
            if (el && el.getBoundingClientRect().top < 200) active = cat;
        });
        document.querySelectorAll('.cat-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === active));
    });
}

// CART
function addItem(id) {
    const item = menu.find(m => m.id === id);
    if (!item) return;
    const existing = cart.find(c => c.id === id);
    if (existing) existing.qty++; else cart.push({ ...item, qty: 1 });
    updateBottomBar();
    showToast(`✅ ${item.name} ajouté!`);
}

function updateBottomBar() {
    const count = cart.reduce((s, c) => s + c.qty, 0);
    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const bar = document.getElementById('bottomBar');
    if (count === 0) { bar.style.display = 'none'; return; }
    bar.style.display = 'block';
    document.getElementById('bottomCount').textContent = count + ' product' + (count > 1 ? 's' : '');
    document.getElementById('bottomTotal').textContent = 'MAD ' + total.toFixed(2);
}

// CONFIRM
function openConfirm() {
    if (cart.length === 0) { showToast('🛒 Ajoutez des articles!'); return; }
    renderConfirm();
    document.getElementById('confirmPage').classList.add('open');
    document.getElementById('confirmOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeConfirm() {
    document.getElementById('confirmPage').classList.remove('open');
    document.getElementById('confirmOverlay').classList.remove('open');
    document.body.style.overflow = '';
}
function renderConfirm() {
    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    document.getElementById('confirmTotal').textContent = 'MAD ' + total.toFixed(2);
    document.getElementById('confirmItems').innerHTML = cart.map(c => `
    <div class="conf-item">
      <div class="conf-img">${imgTag(c)}</div>
      <div class="conf-info"><div class="conf-name">${c.name}</div><div class="conf-price">MAD ${(c.price * c.qty).toFixed(2)}</div></div>
      <div class="conf-actions">
        <button class="conf-del" onclick="confRemove(${c.id})">🗑</button>
        <span class="conf-qty">${c.qty}</span>
        <button class="conf-plus" onclick="confAdd(${c.id})">+</button>
      </div>
    </div>`).join('');
    const notInCart = menu.filter(m => !cart.find(c => c.id === m.id)).sort(() => Math.random() - 0.5).slice(0, 8);
    document.getElementById('complementScroll').innerHTML = notInCart.map(item => `
    <div class="comp-card" onclick="compAdd(${item.id})">
      <div class="comp-card-img">${imgTag(item)}<button class="comp-add" onclick="event.stopPropagation();compAdd(${item.id})">+</button></div>
      <div class="comp-name">${item.name}</div>
      <div class="comp-price">MAD ${item.price.toFixed(2)}</div>
    </div>`).join('');
}
function confAdd(id) { const i = cart.find(c => c.id === id); if (i) { i.qty++; updateBottomBar(); renderConfirm(); } }
function confRemove(id) { const i = cart.find(c => c.id === id); if (i) { i.qty--; if (i.qty <= 0) cart = cart.filter(c => c.id !== id); updateBottomBar(); if (cart.length === 0) closeConfirm(); else renderConfirm(); } }
function compAdd(id) { addItem(id); renderConfirm(); }

// SERVICE
function selectService(svc, btn) {
    serviceType = svc;
    document.querySelectorAll('.svc-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('deliveryFields').style.display = svc === 'delivery' ? 'block' : 'none';
}

// WHATSAPP
function sendWA() {
    if (cart.length === 0) return;
    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const svc = { onsite: '🍽️ Sur Place', takeaway: '🛍️ À Emporter', delivery: '🚚 Livraison' };
    let msg = `🍔 *NOUVELLE COMMANDE – FOODY*\n━━━━━━━━━━━━━━━━\n📋 *Service:* ${svc[serviceType]}\n`;
    if (serviceType === 'delivery') {
        const n = document.getElementById('cName').value.trim(), a = document.getElementById('cAddr').value.trim(), p = document.getElementById('cPhone').value.trim();
        if (!n) { document.getElementById('cName').focus(); return alert('Entrez votre nom!'); }
        if (!a) { document.getElementById('cAddr').focus(); return alert('Entrez votre adresse!'); }
        msg += `👤 *Client:* ${n}\n📍 *Adresse:* ${a}\n`; if (p) msg += `📱 *Tél:* ${p}\n`;
    }
    msg += `━━━━━━━━━━━━━━━━\n\n🛒 *COMMANDE:*\n\n`;
    cart.forEach((c, i) => { msg += `${i + 1}. *${c.name}* × ${c.qty}\n   💰 ${(c.price * c.qty).toFixed(2)} MAD\n\n`; });
    msg += `━━━━━━━━━━━━━━━━\n💵 *TOTAL: ${total.toFixed(2)} MAD*\n━━━━━━━━━━━━━━━━\n\n🙏 Merci chez *Foody*!`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
}

// TOAST
function showToast(text) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = text;
    document.body.appendChild(t); setTimeout(() => t.classList.add('show'), 50);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 350); }, 2000);
}

// MOBILE MENU
function toggleMobileMenu() {
    document.getElementById('headerNav').classList.toggle('mobile-open');
}

// ===== i18n LANGUAGE SYSTEM =====
const translations = {
    fr: {
        status_open: 'Ouvert', status_closed: 'Fermé', status_loading: 'Chargement...',
        nav_home: 'Accueil', nav_menu: 'Menu', nav_about: 'À Propos', nav_events: 'Événements',
        nav_contact: 'Contact', nav_hours: 'Horaires', nav_order: 'COMMANDER', nav_directions: 'ITINÉRAIRE',
        hero_sub1: 'Préparez-vous pour', hero_cta: 'COMMANDER EN LIGNE',
        hero_sub2: 'Essayez Notre', hero_desc2: 'Frites & Boisson inclus',
        hero_sub3: 'Frais Chaque Jour', hero_desc3: 'Sandwichs, Paninis & plus',
        see_order: 'Voir ma commande',
        about_tag: 'Notre Histoire', about_title: 'À Propos de <span>Foody</span>',
        about_tagline: 'Burgers, Tacos & Plus Encore',
        about_p1: 'Chers invités, notre histoire commence dans les ruelles vibrantes de Tanger. Passionnés par la cuisine de rue authentique, nous avons voulu créer un lieu où chaque bouchée raconte une histoire de saveur, de fraîcheur et d\'amour.',
        about_p2: 'Depuis notre humble début, nous avons toujours cru que la meilleure nourriture est celle préparée avec les ingrédients les plus frais, des recettes halal authentiques, et surtout, beaucoup de passion.',
        about_p3: 'Notre mission est simple : vous offrir la meilleure qualité, un service exceptionnel, et une expérience culinaire inoubliable.',
        about_welcome: 'Bienvenue, revenez nous voir !', about_thanks: 'Merci,',
        about_years: 'Ans d\'Expérience', about_items: 'Plats au Menu', about_halal: 'Halal & Frais', about_rating: 'Avis Clients',
        events_tag: 'Célébrez avec nous', events_title: 'Événements <span>Privés</span>',
        event_birthday: 'Anniversaires', event_birthday_desc: 'Célébrez votre jour spécial avec un menu personnalisé et une ambiance festive.',
        event_family: 'Réunions Familiales', event_family_desc: 'Un espace chaleureux pour réunir votre famille autour de plats délicieux.',
        event_corporate: 'Événements Corporate', event_corporate_desc: 'Impressionnez vos collègues avec un traiteur professionnel et savoureux.',
        event_party: 'Fêtes Privées', event_party_desc: 'Louez notre espace pour une soirée inoubliable avec vos amis.',
        events_cta_text: 'Intéressé par un événement ? Contactez-nous !', events_cta_btn: '📩 Demander un Devis',
        hours_tag: 'Quand nous visiter', hours_title: 'Horaires <span>d\'Ouverture</span>',
        day_mon: 'Lundi', day_tue: 'Mardi', day_wed: 'Mercredi', day_thu: 'Jeudi', day_fri: 'Vendredi', day_sat: 'Samedi', day_sun: 'Dimanche',
        hours_note: '🔥 Ouvert tous les jours ! Livraison disponible.',
        contact_tag: 'Venez Manger', contact_title: 'Contactez-<span>Nous</span>',
        contact_address_title: 'Adresse', contact_phone_title: 'Téléphone',
        side_menu: 'MENU', side_wifi: 'CODE WIFI', side_insta: 'INSTAGRAM',
        wifi_title: 'WiFi Gratuit', wifi_scan: 'Scannez pour vous connecter',
        promo_badge: 'PROMO DU JOUR', promo_add: 'AJOUTER AU PANIER',
        ingredients_label: 'Ingrédients', add_to_cart: 'AJOUTER AU PANIER',
    },
    en: {
        status_open: 'Open', status_closed: 'Closed', status_loading: 'Loading...',
        nav_home: 'Home', nav_menu: 'Menu', nav_about: 'About Us', nav_events: 'Events',
        nav_contact: 'Contact Us', nav_hours: 'Hours', nav_order: 'ORDER ONLINE', nav_directions: 'GET DIRECTIONS',
        hero_sub1: 'Get ready for', hero_cta: 'ORDER ONLINE',
        hero_sub2: 'Try Our', hero_desc2: 'Includes Fries & Drink',
        hero_sub3: 'Fresh Daily', hero_desc3: 'Sandwiches, Paninis & more',
        see_order: 'See my order',
        about_tag: 'Our Story', about_title: 'About <span>Foody</span>',
        about_tagline: 'Burgers, Tacos & More',
        about_p1: 'Dear guests, our story begins in the vibrant streets of Tangier. Passionate about authentic street food, we wanted to create a place where every bite tells a story of flavor, freshness and love.',
        about_p2: 'Since our humble beginnings, we have always believed that the best food is made with the freshest ingredients, authentic halal recipes, and above all, plenty of passion.',
        about_p3: 'Our mission is simple: to offer you the best quality, exceptional service, and an unforgettable culinary experience.',
        about_welcome: 'Welcome, please come visit us again!', about_thanks: 'Thank you,',
        about_years: 'Years Experience', about_items: 'Menu Items', about_halal: 'Halal & Fresh', about_rating: 'Customer Reviews',
        events_tag: 'Celebrate with us', events_title: 'Private <span>Events</span>',
        event_birthday: 'Birthdays', event_birthday_desc: 'Celebrate your special day with a custom menu and festive ambiance.',
        event_family: 'Family Gatherings', event_family_desc: 'A warm space to bring your family together around delicious dishes.',
        event_corporate: 'Corporate Events', event_corporate_desc: 'Impress your colleagues with professional and tasty catering.',
        event_party: 'Private Parties', event_party_desc: 'Rent our space for an unforgettable evening with friends.',
        events_cta_text: 'Interested in an event? Contact us!', events_cta_btn: '📩 Request a Quote',
        hours_tag: 'When to visit', hours_title: 'Opening <span>Hours</span>',
        day_mon: 'Monday', day_tue: 'Tuesday', day_wed: 'Wednesday', day_thu: 'Thursday', day_fri: 'Friday', day_sat: 'Saturday', day_sun: 'Sunday',
        hours_note: '🔥 Open every day! Delivery available.',
        contact_tag: 'Come eat', contact_title: 'Contact <span>Us</span>',
        contact_address_title: 'Address', contact_phone_title: 'Phone',
        side_menu: 'MENU', side_wifi: 'WIFI CODE', side_insta: 'INSTAGRAM',
        wifi_title: 'Free WiFi', wifi_scan: 'Scan to connect',
        promo_badge: 'PROMO OF THE DAY', promo_add: 'ADD TO CART',
        ingredients_label: 'Ingredients', add_to_cart: 'ADD TO CART',
    },
    ar: {
        status_open: 'مفتوح', status_closed: 'مغلق', status_loading: 'جاري التحميل...',
        nav_home: 'الرئيسية', nav_menu: 'القائمة', nav_about: 'من نحن', nav_events: 'الفعاليات',
        nav_contact: 'اتصل بنا', nav_hours: 'أوقات العمل', nav_order: 'اطلب الآن', nav_directions: 'الاتجاهات',
        hero_sub1: 'استعد لـ', hero_cta: 'اطلب أونلاين',
        hero_sub2: 'جرب', hero_desc2: 'مع بطاطس ومشروب',
        hero_sub3: 'طازج يومياً', hero_desc3: 'سندويشات، بانيني والمزيد',
        see_order: 'عرض طلبي',
        about_tag: 'قصتنا', about_title: 'عن <span>فودي</span>',
        about_tagline: 'برجر، تاكوس والمزيد',
        about_p1: 'أعزاءنا الضيوف، تبدأ قصتنا في أزقة طنجة النابضة بالحياة. شغوفون بالأكل الشعبي الأصيل، أردنا خلق مكان كل لقمة فيه تحكي قصة نكهة وطزاجة وحب.',
        about_p2: 'منذ بدايتنا المتواضعة، آمنا دائماً أن أفضل طعام يُحضّر بأطزج المكونات، ووصفات حلال أصيلة، وقبل كل شيء، بالكثير من الشغف.',
        about_p3: 'مهمتنا بسيطة: تقديم أفضل جودة، خدمة استثنائية، وتجربة طعام لا تُنسى.',
        about_welcome: 'مرحباً، عودوا لزيارتنا!', about_thanks: 'شكراً لكم،',
        about_years: 'سنة خبرة', about_items: 'طبق في القائمة', about_halal: 'حلال وطازج', about_rating: 'آراء الزبائن',
        events_tag: 'احتفل معنا', events_title: 'فعاليات <span>خاصة</span>',
        event_birthday: 'أعياد الميلاد', event_birthday_desc: 'احتفل بيومك الخاص مع قائمة مخصصة وأجواء احتفالية.',
        event_family: 'لقاءات عائلية', event_family_desc: 'مساحة دافئة لجمع عائلتك حول أطباق لذيذة.',
        event_corporate: 'فعاليات الشركات', event_corporate_desc: 'أبهر زملاءك بتقديم طعام احترافي ولذيذ.',
        event_party: 'حفلات خاصة', event_party_desc: 'استأجر مساحتنا لسهرة لا تُنسى مع أصدقائك.',
        events_cta_text: 'مهتم بفعالية؟ تواصل معنا!', events_cta_btn: '📩 اطلب عرض سعر',
        hours_tag: 'متى تزورنا', hours_title: 'أوقات <span>العمل</span>',
        day_mon: 'الاثنين', day_tue: 'الثلاثاء', day_wed: 'الأربعاء', day_thu: 'الخميس', day_fri: 'الجمعة', day_sat: 'السبت', day_sun: 'الأحد',
        hours_note: '🔥 مفتوح كل يوم! التوصيل متاح.',
        contact_tag: 'تعال كُل', contact_title: 'اتصل <span>بنا</span>',
        contact_address_title: 'العنوان', contact_phone_title: 'الهاتف',
        side_menu: 'القائمة', side_wifi: 'كود الواي فاي', side_insta: 'إنستغرام',
        wifi_title: 'واي فاي مجاني', wifi_scan: 'امسح الرمز للاتصال',
        promo_badge: 'عرض اليوم', promo_add: 'أضف إلى السلة',
        ingredients_label: 'المكونات', add_to_cart: 'أضف إلى السلة',
    }
};

let currentLang = 'fr';

function setLang(lang, btn) {
    currentLang = lang;
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active-lang'));
    btn.classList.add('active-lang');
    const dict = translations[lang];
    if (!dict) return;

    // Set RTL for Arabic
    const html = document.getElementById('htmlRoot');
    if (lang === 'ar') {
        html.setAttribute('dir', 'rtl');
        html.setAttribute('lang', 'ar');
    } else {
        html.setAttribute('dir', 'ltr');
        html.setAttribute('lang', lang);
    }

    // Update all translatable elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
            if (dict[key].includes('<span>')) {
                el.innerHTML = dict[key];
            } else {
                el.textContent = dict[key];
            }
        }
    });
}

// WIFI MODAL
function openWifiModal() {
    document.getElementById('wifiOverlay').classList.add('open');
    document.getElementById('wifiModal').classList.add('open');
}

function closeWifiModal() {
    document.getElementById('wifiOverlay').classList.remove('open');
    document.getElementById('wifiModal').classList.remove('open');
}

function copyWifi() {
    const pass = document.getElementById('wifiPass').textContent;
    navigator.clipboard.writeText(pass).then(() => {
        showToast(currentLang === 'ar' ? 'تم نسخ كلمة المرور!' : (currentLang === 'en' ? 'Password copied!' : 'Mot de passe copié !'));
    });
}

// PRODUCT MODAL
function openProductModal(id) {
    const item = menu.find(m => m.id == id);
    if (!item) return;

    document.getElementById('detailName').textContent = item.name;
    document.getElementById('detailDesc').textContent = item.desc;
    document.getElementById('detailPrice').textContent = `MAD ${item.price.toFixed(2)}`;

    // Gallery
    const images = item.images && item.images.length > 0 ? item.images : (item.img ? [item.img] : []);
    const mainImg = document.getElementById('mainDetailImg');
    const thumbStrip = document.getElementById('thumbStrip');

    if (images.length > 0) {
        mainImg.src = images[0];
        mainImg.style.display = 'block';
        thumbStrip.innerHTML = images.map((img, i) =>
            `<div class="thumb ${i === 0 ? 'active' : ''}" onclick="setDetailImg('${img}', this)">
                <img src="${img}" alt="Thumb" />
             </div>`
        ).join('');
    } else {
        mainImg.style.display = 'none';
        thumbStrip.innerHTML = '';
    }

    // Ingredients
    const list = document.getElementById('detailIngredientsList');
    const wrap = document.getElementById('detailIngredientsWrap');
    if (item.ingredients && item.ingredients.length > 0) {
        wrap.style.display = 'block';
        list.innerHTML = item.ingredients.map(ing => `<li>${ing}</li>`).join('');
    } else {
        wrap.style.display = 'none';
    }

    document.getElementById('detailAddBtn').onclick = () => { addItem(item.id); closeProductModal(); };

    document.getElementById('productOverlay').classList.add('open');
    document.getElementById('productModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function setDetailImg(src, thumb) {
    document.getElementById('mainDetailImg').src = src;
    document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');
}

function closeProductModal() {
    document.getElementById('productOverlay').classList.remove('open');
    document.getElementById('productModal').classList.remove('open');
    document.body.style.overflow = '';
}

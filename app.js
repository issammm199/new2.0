// ============================================================
// 1. إعداد Firebase
// ============================================================
const firebaseConfig = {
    databaseURL: "https://issam-4c87d-default-rtdb.firebaseio.com"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// ============================================================
// 2. حالة السلة
// ============================================================
let cart = [];
let allProducts = [];

// ============================================================
// 3. عرض المنتجات
// ============================================================
function renderCustomerProducts(products) {
    const container = document.getElementById('productsContainer');
    container.innerHTML = '';
    if (!products || products.length === 0) {
        container.innerHTML = '<p style="color:#888;">لا توجد منتجات حالياً.</p>';
        return;
    }
    products.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${p.img || 'https://via.placeholder.com/200x120/eef2f7/888?text=صورة'}" alt="${p.name}">
            <h3>${p.name}</h3>
            <div class="price">${p.price.toFixed(2)} د.ل</div>
            <div class="desc">${p.desc || ''}</div>
            <button class="btn-add" onclick="addToCart('${p.id}')">+ أضف</button>
        `;
        container.appendChild(card);
    });
}

function renderAdminProducts(products) {
    const container = document.getElementById('adminProductsContainer');
    container.innerHTML = '';
    if (!products || products.length === 0) {
        container.innerHTML = '<p style="color:#888;">لا توجد منتجات لعرضها.</p>';
        return;
    }
    products.forEach(p => {
        const div = document.createElement('div');
        div.className = 'admin-product-item';
        div.innerHTML = `
            <img src="${p.img || 'https://via.placeholder.com/60/eef2f7/888?text=صورة'}" alt="${p.name}">
            <input type="text" class="admin-name" value="${p.name}" placeholder="الاسم">
            <input type="number" class="admin-price" value="${p.price}" step="0.01" placeholder="السعر">
            <input type="text" class="admin-desc" value="${p.desc || ''}" placeholder="الوصف">
            <input type="text" class="admin-img" value="${p.img || ''}" placeholder="رابط الصورة">
            <button class="btn-save" onclick="updateProduct('${p.id}', this)">💾 حفظ</button>
            <button class="btn-delete" onclick="deleteProduct('${p.id}')">🗑️ حذف</button>
        `;
        container.appendChild(div);
    });
}

// ============================================================
// 4. منتجات افتراضية (تُضاف إذا كانت قاعدة البيانات فارغة)
// ============================================================
function seedDefaultProducts() {
    const defaultProducts = [
        { name: 'خبز طازج', price: 1.2, desc: 'رغيف خبز بلدي طري', img: 'https://via.placeholder.com/200x120/2a7de1/fff?text=خبز' },
        { name: 'حليب 1لتر', price: 2.5, desc: 'حليب كامل الدسم', img: 'https://via.placeholder.com/200x120/f9a825/fff?text=حليب' },
        { name: 'بيض (12 حبة)', price: 3.0, desc: 'بيض مزرعة طازج', img: 'https://via.placeholder.com/200x120/6c5ce7/fff?text=بيض' },
        { name: 'زيت زيتون', price: 8.0, desc: 'زيت زيتون بكر ممتاز', img: 'https://via.placeholder.com/200x120/00b894/fff?text=زيت' },
        { name: 'أرز بسمتي', price: 4.5, desc: 'أرز طويل الحبة', img: 'https://via.placeholder.com/200x120/e17055/fff?text=أرز' },
        { name: 'سكر 1كغ', price: 1.8, desc: 'سكر أبيض ناعم', img: 'https://via.placeholder.com/200x120/0984e3/fff?text=سكر' }
    ];
    const updates = {};
    defaultProducts.forEach(p => {
        const key = db.ref('products').push().key;
        updates[key] = p;
    });
    db.ref('products').update(updates)
        .then(() => console.log('✅ تم إضافة المنتجات الافتراضية.'))
        .catch(err => console.error('خطأ في إضافة المنتجات:', err));
}

// الاستماع لتغييرات المنتجات
db.ref('products').on('value', (snapshot) => {
    const data = snapshot.val();
    if (!data) {
        // إذا كانت فارغة، نضيف المنتجات الافتراضية
        seedDefaultProducts();
        return;
    }
    const products = Object.keys(data).map(key => ({
        id: key,
        ...data[key]
    }));
    allProducts = products;
    renderCustomerProducts(products);
    // إذا كانت صفحة المدير مفتوحة، نحدثها أيضاً
    if (document.getElementById('admin-page').classList.contains('active')) {
        renderAdminProducts(products);
    }
});

// ============================================================
// 5. عمليات المدير (تعديل، حذف، إضافة)
// ============================================================
function updateProduct(productId, btnElement) {
    const parent = btnElement.closest('.admin-product-item');
    const name = parent.querySelector('.admin-name').value.trim();
    const price = parseFloat(parent.querySelector('.admin-price').value);
    const desc = parent.querySelector('.admin-desc').value.trim();
    const img = parent.querySelector('.admin-img').value.trim();

    if (!name || isNaN(price) || price < 0) {
        alert('الرجاء إدخال اسم وسعر صحيح.');
        return;
    }

    db.ref('products/' + productId).update({ name, price, desc, img })
        .then(() => alert('✅ تم تحديث المنتج بنجاح.'))
        .catch(err => alert('خطأ: ' + err.message));
}

function deleteProduct(productId) {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    db.ref('products/' + productId).remove()
        .then(() => alert('🗑️ تم الحذف.'))
        .catch(err => alert('خطأ: ' + err.message));
}

function addNewProduct() {
    const name = document.getElementById('newProdName').value.trim();
    const price = parseFloat(document.getElementById('newProdPrice').value);
    const desc = document.getElementById('newProdDesc').value.trim();
    const img = document.getElementById('newProdImg').value.trim();

    if (!name || isNaN(price) || price < 0) {
        alert('الرجاء إدخال اسم وسعر صحيح.');
        return;
    }

    const newProduct = { name, price, desc, img };
    db.ref('products').push(newProduct)
        .then(() => {
            alert('✅ تم إضافة المنتج بنجاح.');
            document.getElementById('newProdName').value = '';
            document.getElementById('newProdPrice').value = '';
            document.getElementById('newProdDesc').value = '';
            document.getElementById('newProdImg').value = '';
        })
        .catch(err => alert('خطأ: ' + err.message));
}

// ============================================================
// 6. GPS (تحديد الموقع)
// ============================================================
function getLocation() {
    const btn = document.getElementById('locateBtn');
    btn.disabled = true;
    btn.textContent = '⏳ جاري التحديد...';

    if (!navigator.geolocation) {
        alert('المتصفح لا يدعم خدمة تحديد الموقع.');
        btn.disabled = false;
        btn.textContent = '📍 تحديد موقعي';
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            document.getElementById('custLat').value = lat;
            document.getElementById('custLng').value = lng;
            document.getElementById('latDisplay').textContent = `خط العرض: ${lat.toFixed(6)}`;
            document.getElementById('lngDisplay').textContent = `خط الطول: ${lng.toFixed(6)}`;

            // محاولة الحصول على عنوان تقريبي
            try {
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=ar`
                );
                const data = await response.json();
                if (data && data.display_name) {
                    document.getElementById('custAddress').value = data.display_name;
                } else {
                    document.getElementById('custAddress').value = `موقع تقريبي (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
                }
            } catch (e) {
                document.getElementById('custAddress').value = `موقع تقريبي (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
            }

            btn.disabled = false;
            btn.textContent = '📍 تحديد موقعي';
            alert('✅ تم تحديد موقعك بنجاح!');
        },
        (error) => {
            let msg = 'حدث خطأ أثناء تحديد الموقع.';
            if (error.code === 1) msg = 'تم رفض إذن الموقع. الرجاء السماح بالوصول إلى الموقع.';
            else if (error.code === 2) msg = 'تعذر تحديد الموقع (البيانات غير متوفرة).';
            else if (error.code === 3) msg = 'انتهت مهلة تحديد الموقع. حاول مجدداً.';
            alert(msg);
            btn.disabled = false;
            btn.textContent = '📍 تحديد موقعي';
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

// ============================================================
// 7. السلة
// ============================================================
function addToCart(productId) {
    const existing = cart.find(item => item.productId === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ productId, quantity: 1 });
    }
    updateCartUI();
}

function removeFromCart(productId) {
    const idx = cart.findIndex(item => item.productId === productId);
    if (idx > -1) {
        cart[idx].quantity -= 1;
        if (cart[idx].quantity <= 0) cart.splice(idx, 1);
    }
    updateCartUI();
}

function getCartTotal() {
    let total = 0;
    cart.forEach(item => {
        const product = allProducts.find(p => p.id === item.productId);
        if (product) total += product.price * item.quantity;
    });
    return total;
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
    document.getElementById('cartCountModal').textContent = count;

    const container = document.getElementById('cartItems');
    container.innerHTML = '';
    if (cart.length === 0) {
        container.innerHTML = '<p style="color:#888;">السلة فارغة</p>';
    } else {
        cart.forEach(item => {
            const product = allProducts.find(p => p.id === item.productId);
            if (!product) return;
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <span>${product.name} (×${item.quantity})</span>
                <span>
                    <button onclick="removeFromCart('${product.id}')">−</button>
                    <button onclick="addToCart('${product.id}')">+</button>
                </span>
            `;
            container.appendChild(div);
        });
    }
    document.getElementById('cartTotal').textContent = `المجموع: ${getCartTotal().toFixed(2)} د.ل`;
}

function toggleCart() {
    const modal = document.getElementById('cartModal');
    modal.classList.toggle('show');
    updateCartUI();
}

// ============================================================
// 8. إرسال الطلب
// ============================================================
function submitOrder() {
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const address = document.getElementById('custAddress').value.trim();
    const lat = document.getElementById('custLat').value;
    const lng = document.getElementById('custLng').value;

    if (!name || !phone) {
        alert('الرجاء ملء الاسم ورقم الهاتف (الحقول المطلوبة).');
        return;
    }
    if (cart.length === 0) {
        alert('أضف منتجات إلى السلة أولاً.');
        return;
    }

    const items = cart.map(item => {
        const product = allProducts.find(p => p.id === item.productId);
        return {
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: item.quantity
        };
    });

    const orderData = {
        customer: {
            name,
            phone,
            address: address || (lat && lng ? `موقع (${lat}, ${lng})` : 'عنوان غير محدد'),
            lat: lat || null,
            lng: lng || null
        },
        items: items,
        total: getCartTotal(),
        timestamp: Date.now(),
        status: 'جديد'
    };

    db.ref('orders').push(orderData)
        .then(() => {
            alert('✅ تم إرسال طلبك بنجاح!');
            cart = [];
            updateCartUI();
            document.getElementById('custName').value = '';
            document.getElementById('custPhone').value = '';
            document.getElementById('custAddress').value = '';
            document.getElementById('custLat').value = '';
            document.getElementById('custLng').value = '';
            document.getElementById('latDisplay').textContent = 'خط العرض: --';
            document.getElementById('lngDisplay').textContent = 'خط الطول: --';
            document.getElementById('cartModal').classList.remove('show');
        })
        .catch(err => alert('حدث خطأ أثناء الإرسال: ' + err.message));
}

// ============================================================
// 9. التنقل بين الصفحات (نقرات مخفية فقط)
// ============================================================

// --- 3 نقرات على اللوجو → المدير (كلمة السر 2) ---
let logoClicks = 0;
let logoTimeout = null;
document.getElementById('mainLogo').addEventListener('click', function(e) {
    e.stopPropagation();
    logoClicks++;
    clearTimeout(logoTimeout);
    logoTimeout = setTimeout(() => { logoClicks = 0; }, 1000);

    if (logoClicks === 3) {
        logoClicks = 0;
        const pass = prompt('🔑 أدخل كلمة سر المدير:');
        if (pass === '2') {
            showPage('admin-page');
            renderAdminProducts(allProducts);
        } else if (pass !== null) {
            alert('كلمة سر خاطئة.');
        }
    }
});

// --- 5 نقرات على الخلفية → العامل (كلمة السر 1) ---
let bgClicks = 0;
document.addEventListener('click', (e) => {
    // نتجاهل النقر على الأزرار والحقول واللوجو
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT' || e.target.closest('.logo')) return;
    bgClicks++;
    if (bgClicks === 5) {
        const pass = prompt('🔑 أدخل كلمة سر العامل:');
        if (pass === '1') {
            showPage('delivery-page');
        } else if (pass !== null) {
            alert('كلمة سر خاطئة.');
        }
        bgClicks = 0;
    }
});

// عرض الصفحة المطلوبة
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    document.getElementById('cartModal').classList.remove('show');
    if (pageId === 'admin-page') {
        renderAdminProducts(allProducts);
    }
}

// ============================================================
// 10. استماع لحظي للطلبات
// ============================================================
db.ref('orders').on('child_added', (snapshot) => {
    const order = snapshot.val();
    appendOrder('delivery-orders', order);
    appendOrder('admin-orders', order);
});

function appendOrder(containerId, order) {
    const container = document.getElementById(containerId);
    const card = document.createElement('div');
    card.className = 'order-card';

    const date = new Date(order.timestamp);
    const timeStr = date.toLocaleString('ar-EG');

    let productsHtml = '';
    if (order.items && order.items.length) {
        productsHtml = order.items.map(item =>
            `<span>${item.name} (${item.quantity} × ${item.price.toFixed(2)})</span>`
        ).join('');
    } else {
        productsHtml = '<span>منتجات غير محددة</span>';
    }

    let mapLink = '';
    if (order.customer?.lat && order.customer?.lng) {
        mapLink = `<br><a class="map-link" href="https://www.google.com/maps?q=${order.customer.lat},${order.customer.lng}" target="_blank">🗺️ عرض على الخريطة</a>`;
    }

    card.innerHTML = `
        <div class="order-header">
            <span>👤 ${order.customer?.name || 'غير معروف'}</span>
            <span>📱 ${order.customer?.phone || ''}</span>
            <span>🕐 ${timeStr}</span>
        </div>
        <div class="order-details">
            <strong>العنوان:</strong> ${order.customer?.address || 'غير محدد'}
            ${mapLink}
        </div>
        <div class="order-products">
            <strong>المنتجات:</strong><br>
            ${productsHtml}
            <br><strong>الإجمالي:</strong> ${(order.total || 0).toFixed(2)} د.ل
        </div>
    `;
    container.prepend(card);
}

// ============================================================
// 11. التهيئة
// ============================================================
// نتحقق من وجود منتجات، وإلا نضيف الافتراضية
db.ref('products').once('value', (snapshot) => {
    if (!snapshot.exists()) {
        seedDefaultProducts();
    }
});

updateCartUI();
console.log('🚀 VM وسيط – جاهز!');
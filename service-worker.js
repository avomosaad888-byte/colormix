// service-worker.js
// ده ملف الـ Service Worker اللي بيخلي التطبيق يشتغل Offline

const CACHE_NAME = 'colormix-ai-v1';

// الملفات اللي هنخزنها عشان تشتغل من غير نت
const urlsToCache = [
'/',
'/index.html',
'/manifest.json',

// الخطوط
'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap',
'https://fonts.gstatic.com/s/cairo/v28/SLXGc1nY6HkvalIkTp2mxdt0UX8.woff2',

// المكتبات الخارجية
'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css',
'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
'https://cdn.jsdelivr.net/npm/@jaames/iro@5',
'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',

// الأيقونات
'/icons/icon-192.png',
'/icons/icon-512.png'
];

// ============================================================
// 1) تثبيت الـ Service Worker (تحميل الملفات)
// ============================================================
self.addEventListener('install', event => {
event.waitUntil(
caches.open(CACHE_NAME)
.then(cache => {
console.log('✅ تم فتح الكاش');
return cache.addAll(urlsToCache);
})
.catch(err => {
console.error('❌ فشل تحميل بعض الملفات:', err);
})
);
// تفعيل الـ Service Worker فوراً
self.skipWaiting();
});

// ============================================================
// 2) تفعيل الـ Service Worker (تنظيف الكاش القديم)
// ============================================================
self.addEventListener('activate', event => {
event.waitUntil(
caches.keys().then(cacheNames => {
return Promise.all(
cacheNames.map(cacheName => {
if (cacheName !== CACHE_NAME) {
console.log('🗑️ تم حذف الكاش القديم:', cacheName);
return caches.delete(cacheName);
}
})
);
})
);
// السيطرة على الصفحات المفتوحة
self.clients.claim();
});

// ============================================================
// 3) جلب الملفات (من الكاش أو من النت)
// ============================================================
self.addEventListener('fetch', event => {
event.respondWith(
caches.match(event.request)
.then(response => {
// لو الملف موجود في الكاش، ارجعه
if (response) {
return response;
}

// غير كده، جيبه من النت
return fetch(event.request)
.then(networkResponse => {
// لو الرد ناجح، خزنه في الكاش للمرة الجاية
if (networkResponse && networkResponse.status === 200) {
const responseToCache = networkResponse.clone();
caches.open(CACHE_NAME)
.then(cache => {
cache.put(event.request, responseToCache);
});
}
return networkResponse;
})
.catch(() => {
// لو في وضع Offline ومفيش كاش، نرجع صفحة بسيطة
return new Response('❌ لا يوجد اتصال بالإنترنت', {
status: 503,
statusText: 'Service Unavailable'
});
});
})
);
});

// ============================================================
// 4) التعامل مع الأخطاء (لو الوضع Offline)
// ============================================================
self.addEventListener('fetch', event => {
event.respondWith(
fetch(event.request).catch(() => {
return caches.match('/index.html');
})
);
});
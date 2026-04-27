# OMNEXA — Setup & Integration Guide

## 📁 ما يحتوي هذا المجلد

هذه الملفات تُكمل وتُصلح المشروع الأصلي. انسخها إلى مجلد مشروعك مع مراعاة المسارات.

```
omnexa-fixes/
├── .env.local                          ← (1) بيانات Firebase — يجب ملؤها
├── middleware.ts                        ← (2) حماية المسارات على مستوى الخادم
├── lib/
│   ├── auth-context.tsx                ← (3) نسخة محدّثة تكتب cookies للـ middleware
│   └── types.ts                        ← (4) نسخة مُصلَحة — serviceArea موحّد
├── services/
│   ├── firestore.ts                    ← (5) نسخة محدّثة — تشغيل الإشعارات تلقائياً
│   └── notifications.ts               ← (6) خدمة الإشعارات (جديد كلياً)
├── hooks/
│   └── use-realtime.ts                ← (7) Real-time hooks بـ onSnapshot (جديد كلياً)
└── components/
    ├── notification-bell.tsx          ← (8) جرس الإشعارات مع badge العدد (جديد كلياً)
    └── navbar.tsx                     ← (9) نسخة محدّثة — يضم جرس الإشعارات
```

---

## 🚀 خطوات الإعداد

### الخطوة 1 — نسخ الملفات

```bash
# من داخل مجلد omnexa-fixes/
cp .env.local          ../           # مجلد الجذر
cp middleware.ts        ../          # مجلد الجذر
cp lib/auth-context.tsx ../lib/
cp lib/types.ts         ../lib/
cp services/firestore.ts          ../services/
cp services/notifications.ts      ../services/
cp hooks/use-realtime.ts          ../hooks/
cp components/notification-bell.tsx ../components/
cp components/navbar.tsx            ../components/
```

### الخطوة 2 — إعداد Firebase

1. افتح [https://console.firebase.google.com](https://console.firebase.google.com)
2. أنشئ مشروعاً جديداً
3. فعّل **Authentication** → Email/Password + Google
4. أنشئ **Firestore Database** (ابدأ بـ test mode)
5. فعّل **Storage**
6. أضف **Web App** → انسخ الـ config
7. افتح `.env.local` وضع القيم

### الخطوة 3 — قواعد Firestore

في Firebase Console → Firestore → Rules، انسخ القواعد الموجودة في `.env.local` (في نهاية الملف).

### الخطوة 4 — إضافة Collection للإشعارات

Firestore ينشئ الـ collection تلقائياً عند أول إشعار. لا شيء يحتاج إعداداً يدوياً.

### الخطوة 5 — تشغيل المشروع

```bash
pnpm install
pnpm dev
```

---

## 📋 ملخص التغييرات

### 🔒 الحماية (middleware.ts + auth-context.tsx)

| قبل | بعد |
|-----|-----|
| صفحة `/admin` مكشوفة لأي شخص | تتطلب `role=admin` محققة بـ cookie |
| `/dashboard` يعيد التوجيه من React فقط | يُعاد التوجيه على مستوى الخادم (أسرع وأكثر أماناً) |
| لا توجد cookies | يُكتب `omnexa-session` + `omnexa-role` عند تسجيل الدخول |

### 🔁 التحديث الفوري (hooks/use-realtime.ts)

| قبل | بعد |
|-----|-----|
| `getDocs` — snapshot ثابت | `onSnapshot` — WebSocket حي |
| يجب تحديث الصفحة لرؤية الطلبات الجديدة | العمال يرون الطلبات فور نشرها |
| العملاء لا يرون العروض إلا بعد refresh | العروض تظهر فورياً |

**Hooks المتاحة:**
- `useOrdersByCustomer(userId)`
- `useOrdersByWorker(workerId)`
- `usePendingOrders()`
- `useOffersByOrder(orderId)`
- `useApprovedWorkers()`
- `usePendingWorkerApplications()`
- `useReviewsByWorker(workerId)`
- `useWalletTransactions(userId)`
- `useNotifications(userId)` → يعيد `{ notifications, unreadCount }`
- `useOrder(orderId)` → single document

### 🔔 الإشعارات (services/notifications.ts + components/notification-bell.tsx)

| الحدث | من يتلقى الإشعار |
|-------|------------------|
| طلب جديد نُشر | كل عامل لديه المهارة المطلوبة |
| عرض مُقدَّم | العميل صاحب الطلب |
| عرض مقبول | العامل الفائز |
| عرض مرفوض | العمال الآخرون |
| طلب مكتمل | العميل والعامل معاً |
| طلب توظيف موافق عليه | المتقدم |
| طلب توظيف مرفوض | المتقدم |
| شحن المحفظة | المستخدم |

### 🛠️ إصلاح ServiceArea (lib/types.ts)

| قبل | بعد |
|-----|-----|
| `serviceArea: string` في demo data | `serviceArea: ServiceArea` موحّد في كل مكان |
| تضارب TypeScript بين الـ interfaces | نوع واحد `ServiceArea = { lat, lng, address, radius }` |

---

## 💡 كيفية استخدام الـ Real-time Hooks

بدل استخدام `getDocs` يدوياً، استبدل في صفحاتك:

```tsx
// ❌ قديم — snapshot ثابت
const [orders, setOrders] = useState([])
useEffect(() => {
  getOrdersByCustomer(userId).then(setOrders)
}, [userId])

// ✅ جديد — تحديث فوري
import { useOrdersByCustomer } from '@/hooks/use-realtime'
const { data: orders, loading } = useOrdersByCustomer(userId)
```

---

## 🔔 كيفية إضافة جرس الإشعارات

الـ `navbar.tsx` المحدَّث يتضمنه تلقائياً. إذا أردت إضافته في مكان آخر:

```tsx
import { NotificationBell } from '@/components/notification-bell'

// داخل أي component
<NotificationBell />
```

import { b } from '../lib/bilingual';

const DAY = 86400000;

const at = (daysAgo, hour = 10) => {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  return new Date(date.getTime() - daysAgo * DAY).toISOString();
};
const inDays = (days, hour = 12) => {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  return new Date(date.getTime() + days * DAY).toISOString();
};
const seeded = (index) => {
  const value = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};

/* ------------------------------------------------------------------ *
 * Customers
 * ------------------------------------------------------------------ */
export const mockCustomers = [
  { id: 'c1', name: b('سارا محمدی', 'Sara Mohammadi'), email: 'sara.mohammadi@gmail.com', phone: '+98 912 345 6789', city: b('تهران', 'Tehran'), status: 'active', joined: at(126), orders: 24, spent: 18450, tone: 0 },
  { id: 'c2', name: b('علی رضایی', 'Ali Rezaei'), email: 'ali.rezaei@outlook.com', phone: '+98 913 221 4477', city: b('اصفهان', 'Isfahan'), status: 'active', joined: at(118), orders: 18, spent: 12980, tone: 1 },
  { id: 'c3', name: b('نگار احمدی', 'Negar Ahmadi'), email: 'negar.ahmadi@gmail.com', phone: '+98 921 778 9032', city: b('شیراز', 'Shiraz'), status: 'active', joined: at(96), orders: 15, spent: 10450, tone: 2 },
  { id: 'c4', name: b('محمد کریمی', 'Mohammad Karimi'), email: 'm.karimi@yahoo.com', phone: '+98 935 610 8842', city: b('مشهد', 'Mashhad'), status: 'inactive', joined: at(284), orders: 9, spent: 6180, tone: 3 },
  { id: 'c5', name: b('الهام موسوی', 'Elham Mousavi'), email: 'elham.mousavi@gmail.com', phone: '+98 901 552 1178', city: b('تبریز', 'Tabriz'), status: 'active', joined: at(74), orders: 21, spent: 16240, tone: 4 },
  { id: 'c6', name: b('رضا شریفی', 'Reza Sharifi'), email: 'reza.sharifi@gmail.com', phone: '+98 919 430 7761', city: b('تهران', 'Tehran'), status: 'pending', joined: at(6), orders: 1, spent: 720, tone: 5 },
  { id: 'c7', name: b('مریم حسینی', 'Maryam Hosseini'), email: 'maryam.h@gmail.com', phone: '+98 912 887 2204', city: b('کرج', 'Karaj'), status: 'active', joined: at(212), orders: 32, spent: 24690, tone: 1 },
  { id: 'c8', name: b('امیر توکلی', 'Amir Tavakoli'), email: 'amir.tavakoli@gmail.com', phone: '+98 933 140 5590', city: b('اصفهان', 'Isfahan'), status: 'active', joined: at(158), orders: 11, spent: 8340, tone: 0 },
  { id: 'c9', name: b('زهرا نوری', 'Zahra Nouri'), email: 'zahra.nouri@gmail.com', phone: '+98 914 220 6613', city: b('شیراز', 'Shiraz'), status: 'inactive', joined: at(342), orders: 7, spent: 4210, tone: 2 },
  { id: 'c10', name: b('سینا افشار', 'Sina Afshar'), email: 'sina.afshar@gmail.com', phone: '+98 902 774 3391', city: b('مشهد', 'Mashhad'), status: 'active', joined: at(52), orders: 14, spent: 11260, tone: 3 },
  { id: 'c11', name: b('پریسا کاظمی', 'Parisa Kazemi'), email: 'parisa.kazemi@gmail.com', phone: '+98 930 115 4428', city: b('تهران', 'Tehran'), status: 'pending', joined: at(2), orders: 0, spent: 0, tone: 4 },
  { id: 'c12', name: b('بابک صادقی', 'Babak Sadeghi'), email: 'babak.sadeghi@gmail.com', phone: '+98 912 630 9954', city: b('تبریز', 'Tabriz'), status: 'active', joined: at(184), orders: 19, spent: 14780, tone: 5 },
];

/* ------------------------------------------------------------------ *
 * Products & services
 * ------------------------------------------------------------------ */
export const mockProducts = [
  { id: 'p1', name: b('هدفون بی‌سیم استودیو', 'Studio Wireless Headphones'), category: 'electronics', type: 'product', price: 249, stock: 42, status: 'active', createdAt: at(210), sold: 318, tone: 0 },
  { id: 'p2', name: b('ساعت هوشمند پرو', 'Smart Watch Pro'), category: 'electronics', type: 'product', price: 329, stock: 18, status: 'active', createdAt: at(168), sold: 204, tone: 1 },
  { id: 'p3', name: b('پکیج هویت برند', 'Brand Identity Package'), category: 'services', type: 'service', price: 1200, stock: null, status: 'active', createdAt: at(320), sold: 46, tone: 2 },
  { id: 'p4', name: b('ریتینر شبکه‌های اجتماعی', 'Social Media Retainer'), category: 'services', type: 'service', price: 850, stock: null, status: 'active', createdAt: at(298), sold: 72, tone: 3 },
  { id: 'p5', name: b('چکاپ کامل دندانپزشکی', 'Complete Dental Checkup'), category: 'health', type: 'service', price: 75, stock: null, status: 'active', createdAt: at(154), sold: 512, tone: 4 },
  { id: 'p6', name: b('دوره آنلاین مبانی رابط کاربری', 'UI Foundations Course'), category: 'education', type: 'product', price: 149, stock: 999, status: 'active', createdAt: at(142), sold: 863, tone: 5 },
  { id: 'p7', name: b('چراغ رومیزی نوا', 'Nova Desk Lamp'), category: 'home', type: 'product', price: 89, stock: 7, status: 'active', createdAt: at(96), sold: 158, tone: 0 },
  { id: 'p8', name: b('صندلی ارگونومیک اوال', 'Oval Ergonomic Chair'), category: 'furniture', type: 'product', price: 420, stock: 0, status: 'out_of_stock', createdAt: at(88), sold: 64, tone: 1 },
  { id: 'p9', name: b('کارگاه تیمی تجربه کاربری', 'UX Team Workshop'), category: 'services', type: 'service', price: 640, stock: null, status: 'draft', createdAt: at(34), sold: 0, tone: 2 },
  { id: 'p10', name: b('افزونه تحلیل داده', 'Analytics Add-on'), category: 'software', type: 'product', price: 59, stock: 240, status: 'active', createdAt: at(64), sold: 431, tone: 3 },
  { id: 'p11', name: b('دفتر یادداشت کتان', 'Linen Notebook'), category: 'stationery', type: 'product', price: 24, stock: 120, status: 'active', createdAt: at(48), sold: 289, tone: 4 },
  { id: 'p12', name: b('اسپرینت استراتژی برند', 'Brand Strategy Sprint'), category: 'services', type: 'service', price: 2400, stock: null, status: 'active', createdAt: at(24), sold: 18, tone: 5 },
];

const priceOf = (id) => mockProducts.find((product) => product.id === id)?.price ?? 0;

/* ------------------------------------------------------------------ *
 * Orders
 * ------------------------------------------------------------------ */
const orderSeed = [
  ['ORD-1084', 'c1', 'p1', 1, 0, 'paid', 'completed'],
  ['ORD-1083', 'c3', 'p3', 1, 1, 'paid', 'processing'],
  ['ORD-1082', 'c2', 'p2', 2, 2, 'pending', 'processing'],
  ['ORD-1081', 'c5', 'p5', 1, 3, 'paid', 'completed'],
  ['ORD-1080', 'c7', 'p6', 1, 4, 'paid', 'completed'],
  ['ORD-1079', 'c4', 'p4', 1, 5, 'pending', 'pending'],
  ['ORD-1078', 'c9', 'p7', 2, 6, 'paid', 'shipped'],
  ['ORD-1077', 'c6', 'p10', 3, 7, 'paid', 'completed'],
  ['ORD-1076', 'c8', 'p8', 1, 8, 'refunded', 'cancelled'],
  ['ORD-1075', 'c10', 'p12', 1, 9, 'paid', 'completed'],
  ['ORD-1074', 'c11', 'p11', 5, 10, 'pending', 'processing'],
  ['ORD-1073', 'c12', 'p3', 1, 11, 'paid', 'completed'],
  ['ORD-1072', 'c1', 'p6', 2, 12, 'paid', 'shipped'],
  ['ORD-1071', 'c3', 'p1', 1, 13, 'failed', 'pending'],
  ['ORD-1070', 'c5', 'p9', 1, 14, 'paid', 'completed'],
  ['ORD-1069', 'c7', 'p2', 1, 15, 'paid', 'completed'],
  ['ORD-1068', 'c10', 'p4', 1, 16, 'paid', 'completed'],
  ['ORD-1067', 'c2', 'p10', 1, 18, 'refunded', 'cancelled'],
];

export const mockOrders = orderSeed.map(([id, customerId, productId, qty, daysAgo, paymentStatus, status]) => ({
  id,
  customerId,
  productId,
  qty,
  amount: priceOf(productId) * qty,
  date: at(daysAgo, 9 + (daysAgo % 8)),
  paymentStatus,
  status,
}));

/* ------------------------------------------------------------------ *
 * Transactions
 * ------------------------------------------------------------------ */
export const mockTransactions = [
  { id: 'TXN-9081', description: b('پرداخت سفارش ORD-1084', 'Payment for order ORD-1084'), method: 'card', type: 'income', amount: 249, status: 'completed', date: at(0, 9), reference: 'ORD-1084' },
  { id: 'TXN-9080', description: b('پرداخت سفارش ORD-1083', 'Payment for order ORD-1083'), method: 'bank_transfer', type: 'income', amount: 1200, status: 'completed', date: at(1, 14), reference: 'ORD-1083' },
  { id: 'TXN-9079', description: b('حقوق تیم طراحی', 'Design team payroll'), method: 'bank_transfer', type: 'expense', amount: 4200, status: 'completed', date: at(2, 11), reference: 'PAY-221' },
  { id: 'TXN-9078', description: b('تبلیغات شبکه‌های اجتماعی', 'Social media advertising'), method: 'card', type: 'expense', amount: 860, status: 'completed', date: at(3, 16), reference: 'ADS-118' },
  { id: 'TXN-9077', description: b('پرداخت سفارش ORD-1081', 'Payment for order ORD-1081'), method: 'paypal', type: 'income', amount: 75, status: 'completed', date: at(3, 10), reference: 'ORD-1081' },
  { id: 'TXN-9076', description: b('اشتراک نرم‌افزار تحلیل', 'Analytics software subscription'), method: 'card', type: 'expense', amount: 129, status: 'completed', date: at(4, 8), reference: 'SUB-77' },
  { id: 'TXN-9075', description: b('پرداخت سفارش ORD-1080', 'Payment for order ORD-1080'), method: 'wallet', type: 'income', amount: 149, status: 'completed', date: at(4, 15), reference: 'ORD-1080' },
  { id: 'TXN-9074', description: b('اجاره دفتر مرکزی', 'Head office rent'), method: 'bank_transfer', type: 'expense', amount: 2600, status: 'completed', date: at(5, 9), reference: 'RNT-05' },
  { id: 'TXN-9073', description: b('پرداخت سفارش ORD-1079', 'Payment for order ORD-1079'), method: 'card', type: 'income', amount: 850, status: 'pending', date: at(5, 13), reference: 'ORD-1079' },
  { id: 'TXN-9072', description: b('خرید تجهیزات دفتر', 'Office equipment purchase'), method: 'card', type: 'expense', amount: 540, status: 'completed', date: at(6, 12), reference: 'EQP-31' },
  { id: 'TXN-9071', description: b('پرداخت سفارش ORD-1078', 'Payment for order ORD-1078'), method: 'cash', type: 'income', amount: 178, status: 'completed', date: at(6, 17), reference: 'ORD-1078' },
  { id: 'TXN-9070', description: b('پرداخت سفارش ORD-1077', 'Payment for order ORD-1077'), method: 'paypal', type: 'income', amount: 177, status: 'completed', date: at(7, 10), reference: 'ORD-1077' },
  { id: 'TXN-9069', description: b('بازپرداخت سفارش ORD-1076', 'Refund for order ORD-1076'), method: 'bank_transfer', type: 'expense', amount: 420, status: 'completed', date: at(8, 11), reference: 'ORD-1076' },
  { id: 'TXN-9068', description: b('پرداخت سفارش ORD-1075', 'Payment for order ORD-1075'), method: 'card', type: 'income', amount: 2400, status: 'completed', date: at(9, 14), reference: 'ORD-1075' },
  { id: 'TXN-9067', description: b('همکاری با فریلنسر', 'Freelance collaboration'), method: 'bank_transfer', type: 'expense', amount: 980, status: 'pending', date: at(10, 12), reference: 'FR-44' },
  { id: 'TXN-9066', description: b('پرداخت سفارش ORD-1074', 'Payment for order ORD-1074'), method: 'wallet', type: 'income', amount: 120, status: 'pending', date: at(10, 16), reference: 'ORD-1074' },
  { id: 'TXN-9065', description: b('پرداخت سفارش ORD-1073', 'Payment for order ORD-1073'), method: 'card', type: 'income', amount: 1200, status: 'completed', date: at(11, 9), reference: 'ORD-1073' },
  { id: 'TXN-9064', description: b('هزینه پشتیبانی سرور', 'Server support fee'), method: 'card', type: 'expense', amount: 310, status: 'failed', date: at(12, 15), reference: 'SRV-19' },
  { id: 'TXN-9063', description: b('پرداخت سفارش ORD-1072', 'Payment for order ORD-1072'), method: 'paypal', type: 'income', amount: 298, status: 'completed', date: at(13, 11), reference: 'ORD-1072' },
  { id: 'TXN-9062', description: b('پاداش عملکرد تیم', 'Team performance bonus'), method: 'bank_transfer', type: 'expense', amount: 1450, status: 'completed', date: at(14, 10), reference: 'BNS-08' },
];

/* ------------------------------------------------------------------ *
 * Team
 * ------------------------------------------------------------------ */
export const mockTeam = [
  { id: 't1', name: b('آرش نیک‌پور', 'Arash Nikpour'), email: 'arash@orbit.app', phone: '+98 912 110 4421', role: 'product_designer', department: 'design', joined: at(620), status: 'active', tone: 0, bio: b('طراح ارشد محصول با تمرکز بر سیستم‌های طراحی و تجربه کاربری.', 'Senior product designer focused on design systems and UX.') },
  { id: 't2', name: b('مینا صالحی', 'Mina Salehi'), email: 'mina@orbit.app', phone: '+98 913 220 8834', role: 'frontend_developer', department: 'engineering', joined: at(480), status: 'active', tone: 1, bio: b('توسعه‌دهنده فرانت‌اند با تخصص در React و انیمیشن رابط کاربری.', 'Frontend developer specialising in React and interface motion.') },
  { id: 't3', name: b('کاوه رستمی', 'Kaveh Rostami'), email: 'kaveh@orbit.app', phone: '+98 921 774 1190', role: 'marketing_lead', department: 'marketing', joined: at(390), status: 'active', tone: 2, bio: b('مسئول بازاریابی رشد و کمپین‌های دیجیتال.', 'Growth marketing lead for digital campaigns.') },
  { id: 't4', name: b('لیلا فراهانی', 'Leila Farahani'), email: 'leila@orbit.app', phone: '+98 935 618 2207', role: 'account_manager', department: 'sales', joined: at(340), status: 'active', tone: 3, bio: b('مدیر ارتباط با مشتریان سازمانی و توسعه فروش.', 'Account manager for enterprise clients and sales growth.') },
  { id: 't5', name: b('نوید اکبری', 'Navid Akbari'), email: 'navid@orbit.app', phone: '+98 901 552 7743', role: 'backend_developer', department: 'engineering', joined: at(300), status: 'active', tone: 4, bio: b('توسعه‌دهنده بک‌اند و معمار زیرساخت داده.', 'Backend developer and data infrastructure architect.') },
  { id: 't6', name: b('شیدا مرادی', 'Sheida Moradi'), email: 'sheida@orbit.app', phone: '+98 919 430 2256', role: 'support_specialist', department: 'support', joined: at(220), status: 'on_leave', tone: 5, bio: b('متخصص پشتیبانی مشتریان و مستندسازی محصول.', 'Customer support specialist and product documentation.') },
  { id: 't7', name: b('پویا کریمی', 'Pouya Karimi'), email: 'pouya@orbit.app', phone: '+98 912 887 9931', role: 'data_analyst', department: 'operations', joined: at(180), status: 'active', tone: 1, bio: b('تحلیل‌گر داده با تمرکز بر گزارش‌های عملکرد و پیش‌بینی.', 'Data analyst focused on performance reporting and forecasting.') },
  { id: 't8', name: b('هستی امینی', 'Hasti Amini'), email: 'hasti@orbit.app', phone: '+98 933 140 6612', role: 'finance_manager', department: 'finance', joined: at(96), status: 'active', tone: 0, bio: b('مدیر مالی و مسئول برنامه‌ریزی بودجه.', 'Finance manager responsible for budgeting and planning.') },
];

/* ------------------------------------------------------------------ *
 * Projects
 * ------------------------------------------------------------------ */
export const mockProjects = [
  { id: 'pr1', name: b('بازطراحی فروشگاه آنلاین', 'E-commerce Redesign'), description: b('بازطراحی کامل تجربه خرید، از صفحه محصول تا تسویه حساب.', 'A complete rebuild of the shopping experience, from product page to checkout.'), category: 'web', progress: 68, startDate: at(40), deadline: inDays(12), members: ['t1', 't2', 't6'], priority: 'high', status: 'in_progress' },
  { id: 'pr2', name: b('هویت بصری آرکا', 'Arka Brand Identity'), description: b('طراحی هویت برند، راهنمای بصری و بسته‌بندی محصولات.', 'Brand identity design, visual guidelines and product packaging.'), category: 'branding', progress: 92, startDate: at(64), deadline: inDays(4), members: ['t1', 't3'], priority: 'medium', status: 'in_progress' },
  { id: 'pr3', name: b('اپلیکیشن موبایل اوربیت', 'Orbit Mobile App'), description: b('نسخه موبایل داشبورد با اعلان‌های لحظه‌ای و حالت آفلاین.', 'Mobile companion app with real-time notifications and offline mode.'), category: 'mobile', progress: 45, startDate: at(28), deadline: inDays(21), members: ['t2', 't5', 't1'], priority: 'urgent', status: 'in_progress' },
  { id: 'pr4', name: b('کمپین بازگشت مشتریان', 'Customer Win-back Campaign'), description: b('کمپین ایمیلی و پیامکی برای فعال‌سازی مجدد مشتریان غیرفعال.', 'Email and SMS campaign to reactivate dormant customers.'), category: 'marketing', progress: 100, startDate: at(72), deadline: at(6), members: ['t3', 't4'], priority: 'medium', status: 'completed' },
  { id: 'pr5', name: b('داشبورد تحلیل داده', 'Analytics Dashboard'), description: b('داشبورد مدیریتی برای پایش درآمد، سفارش‌ها و عملکرد تیم.', 'Executive dashboard for revenue, orders and team performance.'), category: 'product', progress: 30, startDate: at(18), deadline: inDays(26), members: ['t5', 't7'], priority: 'high', status: 'in_progress' },
  { id: 'pr6', name: b('محتوای آکادمی', 'Academy Content Refresh'), description: b('بازنویسی و به‌روزرسانی دوره‌های آموزشی آنلاین.', 'Rewrite and refresh the online learning catalogue.'), category: 'content', progress: 12, startDate: at(6), deadline: inDays(38), members: ['t6', 't3'], priority: 'low', status: 'planning' },
  { id: 'pr7', name: b('توسعه پنل پشتیبانی', 'Support Portal Upgrade'), description: b('ارتقای پنل تیکت‌ها و افزودن پاسخ‌های آماده.', 'Upgrade the ticketing portal and add canned responses.'), category: 'web', progress: 0, startDate: at(10), deadline: inDays(45), members: ['t2', 't6'], priority: 'medium', status: 'on_hold' },
  { id: 'pr8', name: b('پژوهش تجربه کاربری', 'UX Research Study'), description: b('مصاحبه با مشتریان کلیدی و تحلیل رفتار کاربران جدید.', 'Interviews with key customers and new-user behaviour analysis.'), category: 'research', progress: 100, startDate: at(90), deadline: at(20), members: ['t1', 't7'], priority: 'high', status: 'completed' },
];

/* ------------------------------------------------------------------ *
 * Tasks
 * ------------------------------------------------------------------ */
export const mockTasks = [
  { id: 'tk1', title: b('طراحی صفحه محصول', 'Design product page'), description: b('چیدمان جدید گالری تصاویر و بخش مشخصات فنی.', 'New gallery layout and specifications section.'), assigneeId: 't1', projectId: 'pr1', dueDate: inDays(3), priority: 'high', status: 'in_progress' },
  { id: 'tk2', title: b('پیاده‌سازی سبد خرید', 'Implement cart flow'), description: b('اتصال سبد خرید به درگاه پرداخت و مدیریت خطا.', 'Connect the cart to checkout and handle errors.'), assigneeId: 't2', projectId: 'pr1', dueDate: inDays(5), priority: 'urgent', status: 'in_progress' },
  { id: 'tk3', title: b('آماده‌سازی راهنمای برند', 'Finalise brand guidelines'), description: b('جمع‌بندی تایپوگرافی، رنگ‌ها و قواعد لوگو.', 'Consolidate typography, colour and logo rules.'), assigneeId: 't1', projectId: 'pr2', dueDate: inDays(1), priority: 'high', status: 'todo' },
  { id: 'tk4', title: b('تحلیل نظرسنجی کاربران', 'Analyse user survey'), description: b('خلاصه یافته‌های نظرسنجی در قالب گزارش.', 'Summarise survey findings into a report.'), assigneeId: 't7', projectId: 'pr8', dueDate: at(2), priority: 'medium', status: 'done' },
  { id: 'tk5', title: b('نوشتن متن کمپین', 'Write campaign copy'), description: b('سه نسخه متن برای ایمیل و پیامک بازگشت مشتری.', 'Three copy variants for the win-back email and SMS.'), assigneeId: 't3', projectId: 'pr4', dueDate: at(5), priority: 'medium', status: 'done' },
  { id: 'tk6', title: b('تست اپلیکیشن موبایل', 'QA mobile app build'), description: b('آزمون نسخه بتا روی دستگاه‌های اندروید و iOS.', 'Test the beta build on Android and iOS devices.'), assigneeId: 't2', projectId: 'pr3', dueDate: inDays(6), priority: 'high', status: 'todo' },
  { id: 'tk7', title: b('طراحی سیستم اعلان‌ها', 'Design notification system'), description: b('الگوی اعلان‌های درون‌برنامه‌ای و ایمیل.', 'In-app and email notification patterns.'), assigneeId: 't1', projectId: 'pr3', dueDate: inDays(8), priority: 'medium', status: 'todo' },
  { id: 'tk8', title: b('بهینه‌سازی کوئری‌ها', 'Optimise database queries'), description: b('کاهش زمان پاسخ گزارش‌های ماهانه.', 'Reduce response time for monthly reports.'), assigneeId: 't5', projectId: 'pr5', dueDate: inDays(4), priority: 'high', status: 'in_progress' },
  { id: 'tk9', title: b('ساخت گزارش مالی ماهانه', 'Build monthly finance report'), description: b('قالب گزارش درآمد و هزینه برای تیم مدیریت.', 'Revenue and expense report template for leadership.'), assigneeId: 't8', projectId: 'pr5', dueDate: inDays(2), priority: 'medium', status: 'in_progress' },
  { id: 'tk10', title: b('به‌روزرسانی مقالات پایگاه دانش', 'Update knowledge base articles'), description: b('بازبینی ۲۰ مقاله پرکاربرد پشتیبانی.', 'Review the twenty most-read support articles.'), assigneeId: 't6', projectId: 'pr6', dueDate: inDays(9), priority: 'low', status: 'todo' },
  { id: 'tk11', title: b('مصاحبه با مشتریان کلیدی', 'Interview key customers'), description: b('شش مصاحبه نیم‌ساعته درباره تجربه خرید.', 'Six thirty-minute interviews about the buying experience.'), assigneeId: 't4', projectId: 'pr8', dueDate: at(1), priority: 'high', status: 'done' },
  { id: 'tk12', title: b('بررسی دسترس‌پذیری', 'Accessibility audit'), description: b('آزمون کنتراست رنگ و پیمایش با صفحه‌کلید.', 'Colour contrast and keyboard navigation testing.'), assigneeId: 't2', projectId: 'pr1', dueDate: inDays(7), priority: 'medium', status: 'todo' },
  { id: 'tk13', title: b('تنظیم کمپین ایمیلی', 'Set up email campaign'), description: b('ساخت توالی سه‌مرحله‌ای و تست ارسال.', 'Build the three-step sequence and test delivery.'), assigneeId: 't3', projectId: 'pr4', dueDate: at(3), priority: 'medium', status: 'done' },
  { id: 'tk14', title: b('طراحی داشبورد مدیر', 'Design admin dashboard'), description: b('کارت‌های شاخص و نمودارهای مقایسه‌ای.', 'KPI cards and comparison charts.'), assigneeId: 't1', projectId: 'pr5', dueDate: inDays(10), priority: 'high', status: 'in_progress' },
  { id: 'tk15', title: b('مهاجرت سرور', 'Server migration'), description: b('انتقال محیط عملیاتی به زیرساخت جدید.', 'Move the production environment to new infrastructure.'), assigneeId: 't5', projectId: 'pr7', dueDate: inDays(14), priority: 'urgent', status: 'todo' },
  { id: 'tk16', title: b('گزارش عملکرد تیم', 'Team performance report'), description: b('تحلیل تحویل به‌موقع و بار کاری اعضا.', 'On-time delivery and workload analysis.'), assigneeId: 't7', projectId: 'pr5', dueDate: inDays(12), priority: 'low', status: 'todo' },
];

/* ------------------------------------------------------------------ *
 * Activity, notifications, profile
 * ------------------------------------------------------------------ */
export const mockActivities = [
  { id: 'a1', type: 'order', title: b('سفارش جدید ثبت شد', 'New order received'), meta: 'ORD-1084', time: at(0, new Date().getHours()) },
  { id: 'a2', type: 'customer', title: b('مشتری جدید ثبت‌نام کرد', 'New customer registered'), meta: b('نگار احمدی', 'Negar Ahmadi'), time: new Date(Date.now() - 48 * 60000).toISOString() },
  { id: 'a3', type: 'payment', title: b('پرداخت دریافت شد', 'Payment received'), meta: b('۲٬۴۰۰ تومان', '$2,400'), time: new Date(Date.now() - 2 * 3600000).toISOString() },
  { id: 'a4', type: 'project', title: b('پروژه تکمیل شد', 'Project completed'), meta: b('کمپین بازگشت مشتریان', 'Win-back Campaign'), time: new Date(Date.now() - 4 * 3600000).toISOString() },
  { id: 'a5', type: 'team', title: b('عضو تیم اضافه شد', 'New team member added'), meta: b('هستی امینی', 'Hasti Amini'), time: at(1, 15) },
  { id: 'a6', type: 'order', title: b('سفارش ارسال شد', 'Order shipped'), meta: 'ORD-1078', time: at(1, 12) },
  { id: 'a7', type: 'project', title: b('مهلت پروژه نزدیک است', 'Project deadline approaching'), meta: b('هویت بصری آرکا', 'Arka Brand Identity'), time: at(2, 9) },
];

export const mockNotifications = [
  { id: 'n1', type: 'order', title: b('سفارش جدید', 'New order'), description: b('سفارش ORD-1084 با موفقیت پرداخت شد.', 'Order ORD-1084 was paid successfully.'), time: new Date(Date.now() - 5 * 60000).toISOString(), read: false },
  { id: 'n2', type: 'project', title: b('به‌روزرسانی پروژه', 'Project update'), description: b('اپلیکیشن موبایل اوربیت به ۴۵٪ پیشرفت رسید.', 'Orbit Mobile App reached 45% progress.'), time: new Date(Date.now() - 60 * 60000).toISOString(), read: false },
  { id: 'n3', type: 'customer', title: b('مشتری جدید', 'New customer'), description: b('پریسا کاظمی در انتظار تأیید حساب است.', 'Parisa Kazemi is waiting for account approval.'), time: new Date(Date.now() - 3 * 3600000).toISOString(), read: false },
  { id: 'n4', type: 'system', title: b('گزارش هفتگی آماده است', 'Weekly report ready'), description: b('گزارش عملکرد هفته گذشته را در صفحه گزارش‌ها ببینید.', 'Review last week’s performance in Reports.'), time: at(1, 8), read: true },
  { id: 'n5', type: 'order', title: b('پرداخت ناموفق', 'Payment failed'), description: b('پرداخت سفارش ORD-1071 ناموفق بود.', 'Payment for order ORD-1071 failed.'), time: at(1, 11), read: false },
  { id: 'n6', type: 'team', title: b('درخواست مرخصی', 'Time-off request'), description: b('شیدا مرادی درخواست مرخصی ثبت کرده است.', 'Sheida Moradi submitted a time-off request.'), time: at(2, 14), read: true },
];

export const mockProfile = {
  name: b('امیر حسینی', 'Amir Hosseini'),
  email: 'amir@orbit.app',
  phone: '+98 912 448 2210',
  role: b('مدیر ارشد', 'Administrator'),
  tone: 1,
};

/* ------------------------------------------------------------------ *
 * Analytics series
 * ------------------------------------------------------------------ */
export const revenueDaily = Array.from({ length: 90 }, (_, index) => {
  const current = Math.round(7200 + index * 46 + Math.sin(index / 3.2) * 900 + seeded(index) * 1400);
  const previous = Math.round(6600 + index * 38 + Math.sin((index + 2) / 3.4) * 820 + seeded(index + 11) * 1200);
  return { date: at(89 - index, 12), current, previous };
});

export const revenueWeekly = Array.from({ length: 12 }, (_, index) => {
  const current = Math.round(48000 + index * 2100 + Math.sin(index / 1.7) * 6200 + seeded(index + 3) * 4200);
  const previous = Math.round(44000 + index * 1500 + Math.sin((index + 1) / 1.9) * 5400 + seeded(index + 9) * 3800);
  return { date: at((11 - index) * 7, 12), current, previous };
});

const monthStart = (offset) => {
  const date = new Date();
  date.setDate(1);
  date.setHours(12, 0, 0, 0);
  date.setMonth(date.getMonth() - offset);
  return date.toISOString();
};

export const revenueMonthly = Array.from({ length: 12 }, (_, index) => {
  const current = Math.round(182000 + index * 9400 + Math.sin(index / 1.4) * 24000 + seeded(index + 5) * 16000);
  const previous = Math.round(168000 + index * 7100 + Math.sin((index + 2) / 1.6) * 21000 + seeded(index + 13) * 14000);
  return { date: monthStart(11 - index), current, previous };
});

export const activitySeries = Array.from({ length: 8 }, (_, index) => ({
  date: at((7 - index) * 7, 12),
  orders: Math.round(320 + index * 26 + seeded(index) * 90),
  customers: Math.round(180 + index * 18 + seeded(index + 4) * 60),
  projects: Math.round(42 + index * 4 + seeded(index + 8) * 18),
}));

export const customerGrowth = Array.from({ length: 12 }, (_, index) => ({
  date: monthStart(11 - index),
  customers: Math.round(1180 + index * 132 + seeded(index + 2) * 90),
  newCustomers: Math.round(96 + Math.sin(index / 1.5) * 34 + seeded(index + 6) * 40),
}));

export const ordersByCategory = [
  { key: 'electronics', value: 38 },
  { key: 'services', value: 26 },
  { key: 'education', value: 16 },
  { key: 'health', value: 12 },
  { key: 'home', value: 8 },
];

export const teamPerformance = [
  { memberId: 't1', completed: 48, onTime: 96, rating: 4.9 },
  { memberId: 't2', completed: 62, onTime: 94, rating: 4.8 },
  { memberId: 't3', completed: 37, onTime: 91, rating: 4.6 },
  { memberId: 't4', completed: 29, onTime: 88, rating: 4.5 },
  { memberId: 't5', completed: 54, onTime: 97, rating: 4.8 },
  { memberId: 't6', completed: 41, onTime: 86, rating: 4.3 },
  { memberId: 't7', completed: 33, onTime: 93, rating: 4.6 },
  { memberId: 't8', completed: 26, onTime: 95, rating: 4.7 },
];

export const sparklines = {
  revenue: revenueDaily.slice(-12).map((point) => point.current),
  orders: [42, 48, 45, 52, 58, 55, 61, 66, 63, 70, 74, 79],
  customers: [28, 31, 30, 36, 38, 41, 39, 44, 47, 46, 51, 55],
  projects: [5, 6, 6, 7, 6, 8, 7, 9, 8, 9, 10, 11],
};

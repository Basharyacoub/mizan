// Runs when a reminder arrives, even with the app closed. The message is empty: the words come from this phone.
const WORDS = {
  weigh: ['وزنك اليوم', 'قبل الأكل بيكون أدق، وبياخد ثواني.', '#/?w'],
  breakfast: ['شو فطرت؟', 'سجّل فطورك بجملة وحدة.', '#/say'],
  lunch: ['شو تغديت؟', 'سجّل غداك بجملة وحدة.', '#/say'],
  dinner: ['شو تعشيت؟', 'سجّل عشاك بجملة وحدة، وشوف كيف خلص يومك.', '#/say'],
  train: ['اليوم يوم تمرين', 'برنامجك جاهز، افتحه وابدأ.', '#/train'],
}
async function due() {
  try {
    const hit = await (await caches.open('mizan-reminders')).match('items')
    const now = new Date(), min = now.getHours() * 60 + now.getMinutes()
    const late = (i) => min - i.at.slice(0, 2) * 60 - i.at.slice(3)
    const l = (hit ? await hit.json() : []).filter((i) => i.days.includes(now.getDay()) && late(i) >= -2 && late(i) <= 60)
    return l.sort((a, b) => late(a) - late(b))[0]?.k
  } catch { return undefined }
}
self.addEventListener('push', (e) => e.waitUntil(due().then((k) => {
  const [title, body, to] = WORDS[k] ?? ['ميزان', 'سجّل يومك بثواني.', '#/']
  return self.registration.showNotification(title, { body, tag: 'mizan-' + (k ?? 'day'), lang: 'ar', dir: 'rtl', icon: 'icon-192.png', data: to })
})))
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const url = new URL(e.notification.data ?? '#/', self.registration.scope).href
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((c) => c.url.startsWith(self.registration.scope))
    if (!open) return self.clients.openWindow(url)
    await open.focus().catch(() => {})
    open.postMessage({ open: e.notification.data ?? '#/' })
  })())
})

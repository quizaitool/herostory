import {useState} from 'react';
import {api} from '../db';
import type {Story} from '../storySchema';

type OrderRow = {
  ref: string;
  name: string;
  phone: string;
  amount: number;
  format: 'digital' | 'printed';
  child_age: number | null;
  child_gender: string | null;
  book_lang: string;
  theme: string;
  is_custom_theme: number;
  role: string;
  value_key: string;
  city: string;
  address: string;
  status: string;
  payment_status: string;
  regens_used: number;
  image_cost_cents: number;
  audio_cost_cents: number;
  created: string;
};

const STATUSES = ['new', 'confirmed', 'printed', 'shipped', 'delivered', 'cancelled'] as const;
const PAY_STATUSES = ['unpaid', 'paid', 'refunded'] as const;

export default function Admin() {
  const [token, setToken] = useState('');
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [stories, setStories] = useState<Record<string, Story>>({});
  const [childNames, setChildNames] = useState<Record<string, string>>({});
  const [genBusy, setGenBusy] = useState<string>('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setBusy(true);
    try {
      setRows(await api<OrderRow[]>('/admin/orders', undefined, token));
      setErr('');
    } catch {
      setErr('خطأ: تأكد من كلمة السر أو صلاحية الوصول');
    } finally {
      setBusy(false);
    }
  };

  const patch = async (ref: string, body: {status?: string; payment_status?: string}) => {
    setBusy(true);
    try {
      await api('/admin/orders/' + ref, body, token);
      await load();
    } catch {
      setErr('تعذر حفظ التغيير');
      setBusy(false);
    }
  };

  const generateStory = async (r: OrderRow) => {
    setGenBusy(r.ref);
    setErr('');
    try {
      const story = await api<Story>(
        '/admin/story',
        {
          lang: r.book_lang || 'fr',
          name: (childNames[r.ref] ?? r.name).trim() || 'Hero',
          age: r.child_age || 6,
          gender: r.child_gender || 'other',
          themeLabel: r.theme || 'adventure',
          roleLabel: r.role || '',
          valueLabel: r.value_key || '',
          notes: '',
        },
        token
      );
      setStories(s => ({...s, [r.ref]: story}));
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      setErr(`تعذر إنشاء القصة لـ ${r.ref} (${code || 'خطأ'}). تأكد من GROK_API_KEY / GEMINI_API_KEY وكلمة السر.`);
    } finally {
      setGenBusy('');
    }
  };

  const paidDH = rows.filter(r => r.payment_status === 'paid').reduce((s, r) => s + r.amount, 0);
  const totalImgCents = rows.reduce((s, r) => s + (r.image_cost_cents || 0), 0);
  const totalAudCents = rows.reduce((s, r) => s + (r.audio_cost_cents || 0), 0);

  return (
    <main dir="rtl" className="mx-auto max-w-md space-y-3 p-4">
      <h1 className="text-2xl font-extrabold">لوحة التحكم — HeroStory</h1>
      <p className="text-sm opacity-80">توليد الكتب خاص بالمشرف فقط. لا يتم عرض أي صورة طفل هنا.</p>
      <input
        className="field"
        type="password"
        placeholder="كلمة السر (ADMIN_TOKEN أو Cloudflare Access)"
        value={token}
        onChange={e => setToken(e.target.value)}
      />
      <button className="btn w-full" disabled={busy} onClick={load}>
        {busy ? 'جارٍ التحميل...' : 'عرض الطلبات'}
      </button>
      {err && <p role="alert" className="font-semibold text-red-700">{err}</p>}

      {rows.length > 0 && (
        <section className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-3 text-center text-sm">
          <div><b className="block text-lg">{rows.length}</b>الطلبات</div>
          <div><b className="block text-lg">{paidDH} DH</b>المؤدى</div>
          <div><b className="block text-lg" dir="ltr">${((totalImgCents + totalAudCents) / 100).toFixed(2)}</b>التكلفة</div>
        </section>
      )}

      {rows.map(r => {
        const story = stories[r.ref];
        return (
          <article key={r.ref} className="space-y-2 rounded-2xl bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <b dir="ltr">{r.ref}</b>
              <span className="rounded-lg bg-indigo-100 px-2 py-1 text-xs font-bold">
                {r.format === 'printed' ? 'مطبوع' : 'رقمي'} · {r.amount} DH
              </span>
            </div>
            <p className="text-sm">
              {r.name} · <a dir="ltr" className="underline" href={'tel:' + r.phone}>{r.phone}</a>
            </p>
            <p className="text-xs opacity-80">
              {r.book_lang.toUpperCase()} · {r.child_age ?? '?'} سنة · {r.theme || '—'} {r.is_custom_theme ? '(خاص)' : ''} · إعادة رسم: {r.regens_used}
            </p>
            {r.format === 'printed' && (r.city || r.address) && (
              <p className="text-xs">📦 {r.city} — {r.address}</p>
            )}
            <p className="text-xs opacity-75" dir="ltr">
              Img: ${(r.image_cost_cents / 100).toFixed(2)} · Audio: ${(r.audio_cost_cents / 100).toFixed(2)}
            </p>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs font-semibold">
                حالة الطلب
                <select
                  className="field mt-1 min-h-11 text-sm"
                  value={r.status}
                  disabled={busy}
                  onChange={e => patch(r.ref, {status: e.target.value})}
                >
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold">
                الأداء
                <select
                  className="field mt-1 min-h-11 text-sm"
                  value={r.payment_status}
                  disabled={busy}
                  onChange={e => patch(r.ref, {payment_status: e.target.value})}
                >
                  {PAY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            </div>

            <div className="flex gap-2 border-t pt-2">
              <input
                className="field min-h-11 text-sm"
                dir="auto"
                maxLength={30}
                placeholder="اسم الطفل"
                value={childNames[r.ref] ?? r.name}
                onChange={e => setChildNames(v => ({...v, [r.ref]: e.target.value}))}
              />
              <button
                className="btn min-h-11 shrink-0 px-3 text-sm"
                disabled={genBusy === r.ref}
                onClick={() => generateStory(r)}
              >
                {genBusy === r.ref ? '⏳...' : '✨ إنشاء القصة'}
              </button>
            </div>

            {story && (
              <div
                dir={story.language === 'ar' ? 'rtl' : 'ltr'}
                className="space-y-1 rounded-xl border bg-indigo-50 p-3 text-sm"
              >
                <p className="font-extrabold">{story.title}</p>
                {story.pages.map(pg => (
                  <p key={pg.page_number} className="leading-relaxed">
                    <b>{pg.page_number}.</b> {pg.text}
                  </p>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </main>
  );
}

import {useState} from 'react';
import {api} from '../db';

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

      {rows.map(r => (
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
        </article>
      ))}
    </main>
  );
}

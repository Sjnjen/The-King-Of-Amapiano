'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, supabase } from '@/lib/supabase-browser';
import { useSession } from '@/lib/use-session';

type Pkg = { id: string; name: string; description: string | null; price_cents: number; currency: string; features: string[]; duration_days: number | null };
const AUDIO = ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4'], IMG = ['image/jpeg', 'image/png', 'image/webp'];
const money = (c: number, cur: string) => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: cur }).format(c / 100);

export default function Promote() {
  const { session, ready } = useSession(), [pkgs, setPkgs] = useState<Pkg[] | null>(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const [f, setF] = useState({ artistName: '', email: '', phone: '', songTitle: '', genre: '', description: '', youtubeUrl: '', spotify: '', instagram: '', packageId: '', rights: false });
  const [audio, setAudio] = useState<File | null>(null), [cover, setCover] = useState<File | null>(null);
  useEffect(() => { supabase?.from('promotion_packages').select('id,name,description,price_cents,currency,features,duration_days').eq('active', true).then(({ data }) => setPkgs((data ?? []) as Pkg[])); if (!supabase) setPkgs([]); }, []);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function upload(file: File, kinds: string[], max: number, uid: string) {
    if (!kinds.includes(file.type)) throw new Error(`${file.name}: unsupported file type.`);
    if (file.size > max) throw new Error(`${file.name} is larger than ${Math.round(max / 1048576)} MB.`);
    const path = `${uid}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const { error } = await supabase!.storage.from('submissions').upload(path, file, { contentType: file.type });
    if (error) throw new Error('Upload failed: ' + error.message); return path;
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const uid = session!.user.id;
      const audioPath = audio ? await upload(audio, AUDIO, 50 * 1048576, uid) : undefined, coverPath = cover ? await upload(cover, IMG, 5 * 1048576, uid) : undefined;
      const links: Record<string, string> = {}; if (f.spotify) links.spotify = f.spotify; if (f.instagram) links.instagram = f.instagram;
      const s = await api<{ id?: string; error?: string }>('/api/submissions', { method: 'POST', body: JSON.stringify({
        artistName: f.artistName, email: f.email, phone: f.phone || undefined, songTitle: f.songTitle, genre: f.genre || undefined, description: f.description || undefined,
        audioPath, coverPath, youtubeUrl: f.youtubeUrl || undefined, links, packageId: f.packageId, rightsConfirmed: f.rights }) });
      if (!s.ok || !s.data.id) throw new Error(s.data.error ?? 'Check the form and try again.');
      const pay = await api<{ authorizationUrl?: string; error?: string }>('/api/paystack/initialize', { method: 'POST', body: JSON.stringify({ submissionId: s.data.id }) });
      if (!pay.ok || !pay.data.authorizationUrl) { location.href = '/dashboard'; return; }
      location.href = pay.data.authorizationUrl;
    } catch (x) { setErr(x instanceof Error ? x.message : 'Something went wrong.'); setBusy(false); }
  }
  if (!ready || pkgs === null) return <main className="page"><p className="muted">Loading...</p></main>;
  if (!supabase) return <main className="page"><h1>Promote your music</h1><p className="muted">This feature needs configuration (Supabase keys).</p></main>;
  if (!session) return <main className="page"><h1>Promote your music</h1><p>Sign in to submit your music. <Link href="/login" className="chip">Sign in</Link></p></main>;
  if (!pkgs.length) return <main className="page"><h1>Promote your music</h1><p className="muted">No promotion packages are available yet. Check back soon.</p></main>;
  return (
    <main className="page">
      <h1>Promote your music</h1>
      <p className="muted">Submit your song for promotional consideration. Payment is verified on our server before your submission is reviewed. No results or stream numbers are guaranteed.</p>
      <form className="form" onSubmit={submit} style={{ marginTop: 16 }}>
        <label>Package<select required value={f.packageId} onChange={set('packageId')}><option value="">Choose a package</option>{pkgs.map(p => <option key={p.id} value={p.id}>{p.name}, {money(p.price_cents, p.currency)}</option>)}</select></label>
        {f.packageId && (() => { const p = pkgs.find(x => x.id === f.packageId)!; return <div className="panel"><h3>{p.name}</h3><p className="muted">{p.description}</p><ul>{(p.features ?? []).map(x => <li key={x}>{x}</li>)}</ul></div>; })()}
        <label>Artist name<input required maxLength={120} value={f.artistName} onChange={set('artistName')} /></label>
        <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
        <label>Phone<input type="tel" value={f.phone} onChange={set('phone')} /></label>
        <label>Song title<input required maxLength={160} value={f.songTitle} onChange={set('songTitle')} /></label>
        <label>Genre<input maxLength={60} value={f.genre} onChange={set('genre')} /></label>
        <label>Description<textarea rows={3} maxLength={2000} value={f.description} onChange={set('description')} /></label>
        <label>Audio file (MP3, WAV or M4A, up to 50 MB)<input type="file" accept={AUDIO.join(',')} onChange={e => setAudio(e.target.files?.[0] ?? null)} /></label>
        <label>Cover artwork (JPG, PNG or WebP, up to 5 MB)<input type="file" accept={IMG.join(',')} onChange={e => setCover(e.target.files?.[0] ?? null)} /></label>
        <label>YouTube link<input type="url" placeholder="https://" value={f.youtubeUrl} onChange={set('youtubeUrl')} /></label>
        <label>Spotify or other music link<input type="url" placeholder="https://" value={f.spotify} onChange={set('spotify')} /></label>
        <label>Instagram link<input type="url" placeholder="https://" value={f.instagram} onChange={set('instagram')} /></label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><input type="checkbox" required checked={f.rights} onChange={e => setF({ ...f, rights: e.target.checked })} />I own or control the rights to this music and have permission to promote it.</label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Submitting' : 'Submit and continue to payment'}</button>
      </form>
    </main>
  );
}

'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { usePlayer, type Mode } from './PlayerProvider';
import { useSession } from '@/lib/use-session';
import { supabase } from '@/lib/supabase-browser';

export function Nav() {
  const { mode, setMode } = usePlayer(), { session } = useSession();
  const [menu, setMenu] = useState(false);
  const modes: [Mode, string][] = [['amb', 'AMBIENT'], ['viz', 'PULSE'], ['cin', 'CINEMA']];
  return <>
    <div className="topline"><span>INDEPENDENT SOUND. GLOBAL CULTURE.</span><span>EST. FOR THE CULTURE <i>✦</i></span></div>
    <nav aria-label="Main" className="main-nav">
      <Link href="/" className="logo" aria-label="The King of Amapiano home"><Image src="/brand/tka-crown.webp" alt="TKA crown and monogram" width={58} height={58} priority /><span className="logo-copy"><b>THE KING</b><small>OF AMAPIANO</small></span></Link>
      <div className="nav-links"><Link href="/#sound">THE SOUND</Link><Link href="/artists">ARTISTS</Link><Link href="/videos">VISUALS</Link><Link href="/culture">CULTURE</Link><Link href="/events">LIVE</Link><Link href="/promote">PROMOTE</Link></div>
      <div className="nav-actions">
        <div className="mode-switch" aria-label="Visual mode">{modes.map(([m,l])=><button key={m} className={mode===m?'active':''} onClick={()=>setMode(m)} title={`${l} visual mode`}>{l}</button>)}</div>
        <button className="account-trigger" onClick={()=>setMenu(v=>!v)} aria-expanded={menu} aria-label="Account menu"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c.8-4 3.2-6 7.5-6s6.7 2 7.5 6"/></svg></button>
        {menu && <div className="account-menu"><span className="menu-label">YOUR SPACE</span>{session ? <><Link href="/dashboard" onClick={()=>setMenu(false)}>My dashboard <b>↗</b></Link><Link href="/admin" onClick={()=>setMenu(false)}>Studio admin <b>↗</b></Link><button onClick={async()=>{await supabase?.auth.signOut();setMenu(false);}}>Sign out <b>↗</b></button><Link href="/login" onClick={()=>setMenu(false)}>Sign in to another account <b>↗</b></Link></> : <><Link href="/login" onClick={()=>setMenu(false)}>Sign in <b>↗</b></Link><Link href="/login?mode=signup" onClick={()=>setMenu(false)}>Create account <b>↗</b></Link></>}</div>}
      </div>
    </nav>
  </>;
}

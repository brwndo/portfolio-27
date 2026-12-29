'use client';

import {useMemo, useState} from 'react';
import {about, contactLinks, highlights, profile, type Highlight} from '@/content/site';
import {getImage, getVideo, hasImage, hasVideo, mediaUrl} from '@/lib/media';
import {MediaImage} from '@/components/media/MediaImage';
import {LoopVideo} from '@/components/media/LoopVideo';
import {ArrowRightIcon} from './icons';
import s from './home.module.css';

const FILTERS = [
  {id: 'all', label: 'All'},
  {id: 'product', label: 'Product'},
  {id: 'brand', label: 'Brand'},
] as const;
type Filter = (typeof FILTERS)[number]['id'];

const BENTO = [s.b0, s.b1, s.b2, s.b3, s.b4, s.b5, s.b6, s.b7, s.b8];

function HighlightMedia({item}: {item: Highlight}) {
  if (hasVideo(item.mediaKey)) {
    return (
      <span className={s.slot}>
        <LoopVideo fill mediaKey={item.mediaKey} alt={item.client} />
      </span>
    );
  }
  if (hasImage(item.mediaKey)) {
    return (
      <span className={s.slot}>
        <MediaImage fill mediaKey={item.mediaKey} alt={item.client} sizes="(min-width: 1100px) 33vw, 50vw" />
      </span>
    );
  }
  return <span className={s.slot} aria-hidden="true" />;
}

/** Full-size URL for the Lightbox, or null while the item is a placeholder. */
export function highlightSource(item: Highlight): {src: string; type: 'image' | 'video'} | null {
  if (hasVideo(item.mediaKey)) return {src: mediaUrl(getVideo(item.mediaKey).mp4), type: 'video'};
  if (hasImage(item.mediaKey)) {
    const img = getImage(item.mediaKey);
    return {src: mediaUrl(`${img.base}.${img.widths.at(-1)}.webp`), type: 'image'};
  }
  return null;
}

export function Highlights({onOpen}: {onOpen: (index: number) => void}) {
  const [filter, setFilter] = useState<Filter>('all');
  const items = useMemo(() => highlights.map((h, i) => ({h, i})).filter(({h}) => filter === 'all' || h.kind === filter), [filter]);
  const bento = filter === 'all';

  return (
    <section id="highlights" className={s.section}>
      <div className={s.hlIntro}>
        <p className={`${s.label} ${s.mono}`}>02 — HIGHLIGHTS</p>
        <h2 className={s.title}>Product and brand, at a glance.</h2>
        <div role="group" aria-label="Filter highlights" className={`${s.filter} ${s.mono}`}>
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className={s.filterBtn} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <p className={s.count} aria-live="polite">
          {items.length} items
        </p>
      </div>
      <div className={`${s.gal} ${bento ? '' : s.galEven}`}>
        {items.map(({h, i}) => {
          const openable = highlightSource(h) !== null;
          return (
            <button
              key={h.client}
              type="button"
              className={`${s.fig} ${openable ? s.figFilled : ''} ${bento ? BENTO.at(i) : ''}`}
              onClick={openable ? () => onOpen(i) : undefined}
              aria-disabled={!openable}
              aria-label={openable ? `Open ${h.client}` : `${h.client} (coming soon)`}>
              <span className={s.figMedia}>
                <HighlightMedia item={h} />
              </span>
              <span className={`${s.tileLabel} ${s.mono}`}>{h.client}</span>
              <span className={s.figcap}>{h.industry}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className={s.section}>
      <p className={`${s.label} ${s.mono} ${s.aboutLabel}`}>03 — ABOUT</p>
      <p className={s.aboutText}>{about.statement}</p>
      <div className={s.aboutFacts}>
        {about.facts.map((f) => (
          <div key={f.label} className={s.row}>
            <span className={s.muted}>{f.label}</span>
            <span>{f.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <footer id="contact" className={s.contact}>
      <div className={s.contactCard}>
        <p className={`${s.label} ${s.mono}`}>04 — CONTACT</p>
        <h2 className={s.talk}>Let’s talk.</h2>
      </div>
      <div className={s.links}>
        {contactLinks.map((l) => (
          <a key={l.label} href={l.href} className={s.linkRow} {...(l.href.startsWith('http') ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>
            <span>{l.label}</span>
            <ArrowRightIcon />
          </a>
        ))}
      </div>
      <div className={`${s.foot} ${s.mono}`}>
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Boulder, CO</span>
      </div>
    </footer>
  );
}

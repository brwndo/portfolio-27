'use client';

import {useCallback, useEffect, useMemo, useState} from 'react';
import {Lightbox} from '@astryxdesign/core/Lightbox';
import {caseEntry, caseStudies, highlights, introEntry, profile} from '@/content/site';
import {warmVideo} from '@/lib/videoPreload';
import {Hero} from './Hero';
import {About, Contact, Highlights, highlightSource} from './Sections';
import {CaseDrawer} from './CaseDrawer';
import s from './home.module.css';

const INTRO = introEntry.slug;
const pathOf = (slug: string) => (slug === INTRO ? introEntry.path : `/work/${slug}/`);
const slugFromPath = (path: string) => (path.match(/^\/intro\/?$/) ? INTRO : (path.match(/^\/work\/([^/]+)\/?$/)?.[1] ?? null));

/**
 * The whole one-page site. /work/<slug>/ and /intro/ render the same page with
 * that drawer open, so shared links land on it.
 */
export function Home({initialCase = null}: {initialCase?: string | null}) {
  const [openSlug, setOpenSlug] = useState<string | null>(initialCase);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    const onPop = () => setOpenSlug(slugFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const openCase = useCallback((slug: string) => {
    setOpenSlug(slug);
    const url = pathOf(slug);
    if (window.location.pathname === url) return;
    if (slugFromPath(window.location.pathname)) {
      // Switching case studies inside the drawer: one Back still closes it.
      window.history.replaceState(window.history.state, '', url);
    } else {
      window.history.pushState({drawer: true}, '', url);
    }
  }, []);

  const closeCase = useCallback(() => {
    setOpenSlug(null);
    if (window.history.state?.drawer) {
      // Opened from the homepage: step back so Back doesn't reopen it.
      window.history.back();
    } else if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
  }, []);

  const study = useMemo(() => {
    if (openSlug === INTRO) return introEntry;
    const found = caseStudies.find((c) => c.slug === openSlug);
    return found ? caseEntry(found) : null;
  }, [openSlug]);

  // Once the page has settled, get the hero's films ready to start. No video loads yet.
  useEffect(() => {
    const warm = () => [introEntry, ...caseStudies.filter((c) => c.featured)].forEach((v) => void warmVideo(v.videoKey));
    const timer = setTimeout(warm, 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.title = study && study !== introEntry ? `${study.name} · ${profile.name}` : profile.name;
  }, [study]);

  const galleryMedia = highlights.flatMap((h) => {
    const src = highlightSource(h);
    return src ? [{...src, alt: h.client, caption: `${h.client} · ${h.industry}`}] : [];
  });
  const galleryIndex = (i: number) => highlights.slice(0, i).filter((h) => highlightSource(h)).length;

  return (
    <main className={s.wrap}>
      <Hero onOpenCase={openCase} onPlayIntro={() => openCase(INTRO)} />
      <Highlights onOpen={(i) => setLightbox(i)} />
      <About />
      <Contact />
      <CaseDrawer study={study} onClose={closeCase} onOpen={openCase} />

      {typeof lightbox === 'number' && galleryMedia.length > 0 && (
        <Lightbox
          isOpen
          hasZoom
          hasAutoPlay
          onOpenChange={(open) => !open && setLightbox(null)}
          media={galleryMedia}
          defaultIndex={galleryIndex(lightbox)}
        />
      )}
    </main>
  );
}

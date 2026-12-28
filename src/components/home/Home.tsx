'use client';

import {useCallback, useEffect, useState} from 'react';
import {Lightbox} from '@astryxdesign/core/Lightbox';
import {caseStudies, highlights, profile} from '@/content/site';
import {getVideo, hasVideo, mediaUrl} from '@/lib/media';
import {Hero} from './Hero';
import {About, Contact, Highlights, highlightSource} from './Sections';
import {CaseDrawer} from './CaseDrawer';
import s from './home.module.css';

const slugFromPath = (path: string) => path.match(/^\/work\/([^/]+)\/?$/)?.[1] ?? null;

/**
 * The whole one-page site. /work/<slug>/ renders the same page with that case
 * study's drawer open, so shared links land on the drawer.
 */
export function Home({initialCase = null}: {initialCase?: string | null}) {
  const [openSlug, setOpenSlug] = useState<string | null>(initialCase);
  const [lightbox, setLightbox] = useState<'intro' | number | null>(null);

  useEffect(() => {
    const onPop = () => setOpenSlug(slugFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const openCase = useCallback((slug: string) => {
    setOpenSlug(slug);
    const url = `/work/${slug}/`;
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

  const study = caseStudies.find((c) => c.slug === openSlug) ?? null;

  useEffect(() => {
    document.title = study ? `${study.name} · ${profile.name}` : profile.name;
  }, [study]);

  const galleryMedia = highlights.flatMap((h) => {
    const src = highlightSource(h);
    return src ? [{...src, alt: h.client, caption: `${h.client} · ${h.industry}`}] : [];
  });
  const galleryIndex = (i: number) => highlights.slice(0, i).filter((h) => highlightSource(h)).length;

  return (
    <main className={s.wrap}>
      <Hero onOpenCase={openCase} onPlayIntro={() => setLightbox('intro')} />
      <Highlights onOpen={(i) => setLightbox(i)} />
      <About />
      <Contact />
      <CaseDrawer study={study} onClose={closeCase} onOpen={openCase} />

      {lightbox === 'intro' && hasVideo(profile.intro.mediaKey) && (
        <Lightbox
          isOpen
          hasAutoPlay
          onOpenChange={(open) => !open && setLightbox(null)}
          media={{type: 'video', src: mediaUrl(getVideo(profile.intro.mediaKey).mp4), alt: 'Intro video'}}
        />
      )}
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

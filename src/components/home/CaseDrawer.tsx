'use client';

import {useEffect, useRef} from 'react';
import {caseStudies, type DrawerEntry} from '@/content/site';
import {getImage, getVideo, hasImage, hasVideo, mediaUrl, videoLength} from '@/lib/media';
import {MediaImage} from '@/components/media/MediaImage';
import {MediaVideo} from '@/components/media/MediaVideo';
import {videoIntent} from '@/lib/videoPreload';
import {ArrowRightIcon, CloseIcon, PlayIcon} from './icons';
import h from './home.module.css';
import s from './drawer.module.css';

type Props = {
  study: DrawerEntry | null;
  onClose: () => void;
  onOpen: (slug: string) => void;
};

const isWide = (key: string) => hasImage(key) && getImage(key).width > getImage(key).height;

/** D2 / L2 drawer for the intro and the case studies, built on the native <dialog> for focus trapping and Escape. */
export function CaseDrawer({study, onClose, onOpen}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (study && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = 'hidden';
    } else if (!study && dialog.open) {
      dialog.close();
    }
    if (!study) document.documentElement.style.overflow = '';
    bodyRef.current?.scrollTo({top: 0});
  }, [study]);

  const total = caseStudies.length;
  const others = study ? caseStudies.filter((c) => c.slug !== study.slug) : [];

  // Wide films, such as screen recordings, run across the top instead of being cropped to 9:16.
  const film = hasVideo(study?.videoKey) ? getVideo(study.videoKey) : null;
  const wide = film && film.width > film.height ? film : null;

  return (
    <dialog
      ref={ref}
      className={s.drawer}
      aria-labelledby="cs-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === e.currentTarget) onClose();
      }}>
      {study && (
        <div className={s.inner}>
          <div className={`${s.top} ${h.mono}`}>
            <span className={h.muted}>
              {study.index ? `${study.name.toUpperCase()} · ${study.index} / ${String(total).padStart(3, '0')}` : 'INTRO'}
            </span>
            <button type="button" className={s.close} onClick={onClose}>
              Close
              <CloseIcon />
            </button>
          </div>

          <div ref={bodyRef} className={`${s.body} ${wide ? s.bodyWide : ''}`} tabIndex={-1} autoFocus>
            <div className={s.video} style={wide ? {aspectRatio: `${wide.width} / ${wide.height}`} : undefined}>
              {hasVideo(study.videoKey) ? (
                <MediaVideo key={study.slug} mediaKey={study.videoKey} title={study.index ? `${study.name} case study` : 'Intro video'} className={s.player} autoPlay />
              ) : (
                <>
                  <span className={h.slot} aria-hidden="true" />
                  <span className={h.play} aria-hidden="true">
                    <PlayIcon />
                  </span>
                  <span className={`${s.playBar} ${h.mono}`} aria-hidden="true">
                    <span>Video coming soon</span>
                    <span>{videoLength(study.videoKey, study.duration)}</span>
                  </span>
                </>
              )}
            </div>

            <div className={s.content}>
              <div className={s.titleBlock}>
                <div className={`${s.meta} ${h.mono} ${h.muted}`}>
                  <span>{study.tagline}</span>
                  <span>{videoLength(study.videoKey, study.duration)}</span>
                </div>
                {study.index && (
                  <p className={s.idx} aria-hidden="true">
                    {study.index}
                  </p>
                )}
                <h2 id="cs-title" className={s.csTitle}>
                  {study.name}
                </h2>
              </div>

              <div className={s.story}>
                {study.story.map(({label, text}) => (
                  <div key={label} className={s.storyRow}>
                    <span className={`${h.mono} ${h.muted}`}>{label}</span>
                    <p>{text}</p>
                  </div>
                ))}
              </div>

              <div>
                {study.facts.map((f) => (
                  <div key={f.label} className={s.fact}>
                    <span className={h.muted}>{f.label}</span>
                    <span>{f.value}</span>
                  </div>
                ))}
              </div>

              {study.imageKeys && (
                <div className={s.images}>
                  {study.imageKeys.map((key, i) => (
                    <div key={key || i} className={`${s.image} ${study.imageKeys?.every(isWide) ? s.imageWide : ''}`}>
                      {hasImage(key) ? (
                        <span className={h.slot}>
                          <MediaImage fill mediaKey={key} alt={`${study.name} image ${i + 1}`} sizes="(min-width: 1100px) 400px, 50vw" />
                        </span>
                      ) : (
                        <span className={h.slot} aria-hidden="true" />
                      )}
                      {!hasImage(key) && <span className={`${h.tileLabel} ${h.mono}`}>{String(i + 1).padStart(3, '0')}</span>}
                    </div>
                  ))}
                </div>
              )}

              <nav aria-label={study.index ? 'More case studies' : 'Case studies'} className={s.more}>
                <p className={`${h.mono} ${h.muted}`}>{study.index ? 'MORE CASE STUDIES' : 'CASE STUDIES'}</p>
                <div className={s.moreGrid}>
                  {others.map((c) => (
                    <a
                      key={c.slug}
                      href={`/work/${c.slug}/`}
                      className={s.moreLink}
                      {...videoIntent(c.videoKey)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                        e.preventDefault();
                        onOpen(c.slug);
                      }}>
                      <span className={s.moreThumb}>
                        {hasVideo(c.videoKey) && <img src={mediaUrl(getVideo(c.videoKey).poster)} alt="" />}
                      </span>
                      <span className={s.moreText}>
                        <span className={`${h.mono} ${h.muted}`}>
                          {c.index} · {videoLength(c.videoKey, c.duration)}
                        </span>
                        <span>{c.name}</span>
                      </span>
                      <ArrowRightIcon />
                    </a>
                  ))}
                </div>
              </nav>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

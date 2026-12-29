'use client';

import {useEffect, useRef, useState} from 'react';
import {caseStudies, industries, outcomes, profile, skills, type CaseStudy} from '@/content/site';
import {heroScenes} from '@/content/heroScenes';
import {getVideo, hasImage, hasVideo, mediaUrl, videoLength} from '@/lib/media';
import {videoIntent} from '@/lib/videoPreload';
import {MediaImage} from '@/components/media/MediaImage';
import {Header} from './Header';
import {HeroScene} from './HeroScene';
import {ArrowDownIcon, PlayIcon} from './icons';
import s from './home.module.css';

function Poster({mediaKey}: {mediaKey?: string}) {
  return (
    <span className={s.slot} aria-hidden="true">
      {hasVideo(mediaKey) && <img src={mediaUrl(getVideo(mediaKey).poster)} alt="" loading="lazy" />}
    </span>
  );
}

function CaseCard({study, onOpen}: {study: CaseStudy; onOpen: (slug: string) => void}) {
  return (
    <a
      href={`/work/${study.slug}/`}
      className={s.case}
      {...videoIntent(study.videoKey)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onOpen(study.slug);
      }}>
      <span className={s.cth}>
        <Poster mediaKey={study.videoKey} />
        <span className={s.cov} aria-hidden="true">
          {hasImage(study.coverKey) ? <MediaImage fill mediaKey={study.coverKey} alt="" sizes="200px" /> : <span className={s.logo}>{study.logoLabel}</span>}
        </span>
      </span>
      <span className={s.ctx}>
        <span className={s.ctop}>
          <span>{study.name}</span>
          <span className={`${s.mono} ${s.muted}`}>Case study</span>
        </span>
        <span className={`${s.mono} ${s.muted}`}>Play / {videoLength(study.videoKey, study.duration)}</span>
      </span>
    </a>
  );
}

const TABS = [
  {id: 'outcomes', label: 'Outcomes'},
  {id: 'skills', label: 'Skills'},
  {id: 'industries', label: 'Industries'},
] as const;

const skillColor = (i: number) => (i === 0 ? 'var(--bp-signal)' : `var(--bp-skill-${i + 1})`);

function StatsCard() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('outcomes');
  const max = Math.max(...industries.map((i) => i.projects));
  return (
    <section className={`${s.case} ${s.stats}`} aria-label="Outcomes and skills">
      <div className={s.sth}>
        <div className={s.stabs} role="tablist" aria-label="At a glance">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              className={s.stab}
              onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <span className={`${s.sl} ${s.mono}`}>At a glance</span>
      </div>

      {tab === 'outcomes' && (
        <div className={s.sp} role="tabpanel" id="panel-outcomes" aria-labelledby="tab-outcomes">
          <div className={s.big}>
            <span className={s.bn}>{outcomes.big}</span>
            <span className={s.su}>{outcomes.bigLabel}</span>
          </div>
          <div className={s.onote}>
            <span>{outcomes.note}</span>
            <span>{outcomes.noteRight}</span>
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <div className={s.sp} role="tabpanel" id="panel-skills" aria-labelledby="tab-skills">
          <div className={s.sbar} role="img" aria-label={skills.map((k) => `${k.name} ${k.value}%`).join(', ')}>
            {skills.map((k, i) => (
              <i key={k.name} title={`${k.name}: ${k.value}%`} style={{flex: k.value, background: skillColor(i)}} />
            ))}
          </div>
          <div className={s.leg}>
            {skills.map((k, i) => (
              <div key={k.name} className={`${s.lrow} ${i === 0 ? s.lrowAccent : ''}`}>
                <span className={s.sw} style={{background: skillColor(i)}} />
                <span className={s.ln}>{k.name}</span>
                <span className={s.lv}>{k.value}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'industries' && (
        <div className={s.sp} role="tabpanel" id="panel-industries" aria-labelledby="tab-industries">
          <div className={s.snr}>
            <span className={s.sn}>{industries.length}</span>
            <span className={s.su}>industries</span>
          </div>
          <div className={s.inds}>
            {industries.map((ind) => (
              <div key={ind.name} className={s.irow} title={`${ind.name}: ${ind.projects} projects`}>
                <span className={s.in}>{ind.name}</span>
                <span className={s.ib}>
                  <i style={{width: `${Math.round((ind.projects / max) * 100)}%`}} />
                </span>
                <span className={s.iv}>{ind.projects}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function Hero({onOpenCase, onPlayIntro}: {onOpenCase: (slug: string) => void; onPlayIntro: () => void}) {
  const introReady = hasVideo(profile.intro.mediaKey);
  const introLength = videoLength(profile.intro.mediaKey, profile.intro.duration);
  const tile = useRef<HTMLButtonElement>(null);
  // Until the intro video is uploaded, a click says so for a few seconds.
  const [soon, setSoon] = useState(0);
  useEffect(() => {
    if (!soon) return;
    const timer = setTimeout(() => setSoon(0), 3500);
    return () => clearTimeout(timer);
  }, [soon]);
  return (
    <section id="top" className={s.hero}>
      <HeroScene cloud={heroScenes[profile.intro.scene]} frame={tile} />
      <Header />

      <div className={s.copy}>
        <h1 className={s.h1}>
          {profile.headline[0]}
          <br />
          {profile.headline[1]}
        </h1>
        <div className={s.why}>
          <span className={s.mono}>{profile.whyLabel}</span>
          <p>{profile.why}</p>
        </div>
      </div>

      <aside className={s.panel}>
        <div className={s.rows}>
          <div className={s.row}>
            <span className={s.muted}>Role</span>
            <span>{profile.role}</span>
          </div>
          <div className={s.row}>
            <span className={s.muted}>Status</span>
            <span>
              <span className={s.dot} />
              {profile.status}
            </span>
          </div>
          <div className={s.row}>
            <span className={s.muted}>Focus</span>
            <span>{profile.focus}</span>
          </div>
        </div>
        <div className={s.btns}>
          <a className={`${s.btn} ${s.btnPrimary}`} href="#contact">
            Contact
          </a>
          <a className={s.btn} href="#highlights">
            Highlights
            <ArrowDownIcon />
          </a>
        </div>
      </aside>

      <button
        ref={tile}
        type="button"
        className={`${s.vid} ${s.vidOutline}`}
        {...videoIntent(profile.intro.mediaKey)}
        onClick={introReady ? onPlayIntro : () => setSoon((n) => n + 1)}
        aria-label={`Play intro, ${introLength}`}>
        <span className={`${s.tileLabel} ${s.mono}`}>{profile.intro.label}</span>
        <span className={`${s.play} ${s.playCorner}`} aria-hidden="true">
          <PlayIcon />
        </span>
        <span className={s.overlay} aria-hidden="true">
          {profile.headline[0]}
          <br />
          {profile.headline[1]}
        </span>
        <span className={`${s.vcap} ${s.mono}`}>{soon ? 'Video coming soon' : `Play / ${introLength}`}</span>
      </button>
      <p role="status" className={s.srOnly}>
        {soon ? 'The intro video is coming soon.' : ''}
      </p>

      <div className={s.cases}>
        <div className={s.list}>
          {caseStudies
            .filter((c) => c.featured)
            .map((c) => (
              <CaseCard key={c.slug} study={c} onOpen={onOpenCase} />
            ))}
          <StatsCard />
        </div>
      </div>
    </section>
  );
}

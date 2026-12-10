import { displayName } from '../lib/guest';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import api from '../lib/backend';
import { useContent } from '../hooks';
import { FullLoader, Img } from '../ui';
import {
  BreakingNews,
  BrideGroom,
  Countdown,
  Events,
  Gallery,
  Gift,
  LoveStory,
  MapSection,
  Rsvp,
  SongButton,
  Ticket,
  TitleInfo,
  Wishes,
} from './sections';

function WhoWatching({ name, guest, onSelect }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-between py-12 text-center">
      <img className="mx-auto" src="/images/NIKAHFIX.webp" width={125} height={33} alt="NIKAHFIX" />
      <div className="animate-fadeUp">
        <p className="mb-8 text-2xl">Who&apos;s Watching?</p>
        <button onClick={onSelect} className="group mx-auto block">
          <img
            className="mx-auto rounded-md transition group-hover:scale-110 group-hover:ring-4 group-hover:ring-white"
            src="/images/guest-icon.png"
            width={110}
            height={110}
            alt=""
          />
          <p className="mt-3 max-w-[16rem] text-xl text-white/80 transition group-hover:text-white">{name}</p>
          {guest?.category && (
            <span className="chip mt-2" style={{ backgroundColor: `${guest.category.color}26`, color: guest.category.color }}>
              {guest.category.badge || guest.category.name}
            </span>
          )}
        </button>
      </div>
      <p className="text-xs text-muted">Ketuk profil untuk membuka undangan</p>
    </div>
  );
}

function Cover({ content, onOpen }) {
  useEffect(() => {
    const onScroll = () => window.scrollY > 4 && onOpen();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [onOpen]);
  const tags = ['#romantic', '#getmarried', '#family', '#documenter'];
  return (
    <div className="relative flex min-h-[105vh] flex-col justify-end overflow-hidden">
      <Img src={content.hero_image} fallback="/images/thumbnail.webp" className="absolute inset-0 h-full w-full animate-kenburns object-cover" />
      <div className="relative bg-gradient-to-b from-transparent via-black/90 to-black pb-10 pt-24">
        <div className="mb-8 space-y-3 px-5">
          <img src="/images/NIKAHFIX.webp" alt="NIKAHFIX" width={64} height={17} />
          <h1 className="text-3xl font-extrabold leading-none">
            {content.couple.bride.nickname} &amp; {content.couple.groom.nickname}:<br />
            Sebelum Hari H
          </h1>
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-brand px-2 py-1 text-xs">Coming Soon</span>
            <p className="text-sm">{content.date_label}</p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <li key={t} className="rounded-xl bg-[#4D4D4D] px-2 py-1 text-xs">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <button onClick={onOpen} className="w-full text-center text-xl font-semibold uppercase">
          Buka Undangan
          <svg className="mx-auto mt-1 h-6 w-6 animate-bounce" viewBox="0 0 14 8" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 1l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function InvitationPage() {
  const { code } = useParams();
  const [params] = useSearchParams();
  const [content] = useContent();
  const [guest, setGuest] = useState(null);
  const [guestState, setGuestState] = useState(code ? 'loading' : 'none');
  const [stage, setStage] = useState('profile');
  const [playing, setPlaying] = useState(false);
  const legacyName = params.get('to');

  useEffect(() => {
    if (!code) return;
    api
      .getInvitation(code)
      .then((g) => {
        setGuest(g);
        setGuestState(g ? 'ok' : 'notfound');
      })
      .catch(() => setGuestState('notfound'));
  }, [code]);

  useEffect(() => {
    if (content?.site_title) document.title = content.site_title;
  }, [content]);

  useEffect(() => {
    if (stage === 'detail') window.scrollTo({ top: 0 });
  }, [stage]);

  if (!content || guestState === 'loading') return <FullLoader />;

  const shownName = guest ? displayName(guest) : legacyName || 'Tamu Undangan';
  const m = content.show_menu;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-md">
        {guestState === 'notfound' && (
          <div className="bg-yellow-900/60 px-4 py-2 text-center text-xs">Kode undangan tidak ditemukan. Menampilkan undangan umum.</div>
        )}
        {stage === 'profile' && (
          <WhoWatching
            name={shownName}
            guest={guest}
            onSelect={() => {
              setStage('cover');
              setPlaying(true);
            }}
          />
        )}
        {stage === 'cover' && <Cover content={content} onOpen={() => setStage('detail')} />}
        {stage === 'detail' && (
          <div className="space-y-8 pb-16">
            {content.video_url ? (
              <video className="aspect-video w-full bg-neutral-900 object-cover" autoPlay muted playsInline loop poster={content.hero_image}>
                <source src={content.video_url} />
              </video>
            ) : (
              <Img src={content.hero_image} className="aspect-video w-full object-cover" />
            )}
            <div className="space-y-10 px-4">
              <TitleInfo content={content} guest={guest} guestName={legacyName} />
              <Countdown target={content.wedding_datetime} />
              {m.breaking_news && <BreakingNews content={content} />}
              {m.events && <Events content={content} />}
              {m.bride_and_groom && <BrideGroom content={content} />}
              {m.love_story && <LoveStory content={content} />}
              {m.gallery && <Gallery content={content} />}
              {guest && m.rsvp && <Rsvp guest={guest} onChange={setGuest} />}
              {guest && m.ticket && <Ticket guest={guest} content={content} />}
              <MapSection content={content} />
              {m.gift && <Gift content={content} />}
              {m.wish && <Wishes guest={guest} defaultName={guest?.name || legacyName || ''} />}
            </div>
            <div className="px-4 text-center">
              <p className="whitespace-pre-line text-sm">{content.closing}</p>
              <p className="mt-6 font-script text-4xl">
                {content.couple.bride.nickname} &amp; {content.couple.groom.nickname}
              </p>
            </div>
          </div>
        )}
        <SongButton src={content.audio_url} playing={playing} setPlaying={setPlaying} />
      </div>
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { LuPause, LuPlay } from 'react-icons/lu';
import { OfficialPhoto } from '@/components/ui/OfficialPhoto';
import { PhotoPlaceholder } from '@/components/ui/PhotoPlaceholder';
import { cn } from '@/lib/cn';

type HeroVinylPlayerProps = {
  /** Ruta de la foto oficial del hero. Si es null se muestra el marcador con el vinilo. */
  photoSrc: string | null;
  photoAlt: string;
  /** Texto del sello inferior del marcador ("Espacio reservado para fotografía oficial"). */
  frameLabel: string;
  /** Texto de la insignia superior ("Voz y sabor de Barranquilla"). */
  badge: string;
  songTitle: string;
  songArtist: string;
  /** Archivo oficial en /public/audio o vista previa de Spotify. */
  songSrc: string;
  songVolume?: number;
};

type PlayerStatus = 'idle' | 'playing' | 'paused' | 'blocked' | 'error';

/** Clave de sesión: si la persona pausó la música, no se reanuda sola al volver al inicio. */
const SESSION_OFF_KEY = 'dm-music-off';

function isSessionOff(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_OFF_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberOff(off: boolean) {
  try {
    if (off) window.sessionStorage.setItem(SESSION_OFF_KEY, '1');
    else window.sessionStorage.removeItem(SESSION_OFF_KEY);
  } catch {
    // Si el navegador bloquea sessionStorage, simplemente no se recuerda la preferencia.
  }
}

/**
 * Foto principal del inicio con el vinilo musical del hero.
 * - Al abrir el inicio intenta reproducir «La Murga - Live» automáticamente y el
 *   vinilo del marcador de fotografía gira mientras suena.
 * - Los navegadores bloquean el audio automático con sonido hasta que la persona
 *   interactúa. Si lo bloquean, el vinilo queda quieto y aparece el botón dorado
 *   «Activar música» arriba a la derecha; también se puede pulsar el propio vinilo.
 * - Al pausar, el vinilo se detiene y la preferencia se recuerda durante la sesión.
 * - El reproductor vive solo en el hero: al salir del inicio la música se detiene.
 */
export function HeroVinylPlayer({
  photoSrc,
  photoAlt,
  frameLabel,
  badge,
  songTitle,
  songArtist,
  songSrc,
  songVolume = 0.6,
}: HeroVinylPlayerProps) {
  const t = useTranslations('musicPlayer');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<PlayerStatus>('idle');

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = songVolume;
    let cancelled = false;

    if (isSessionOff()) {
      // La preferencia se lee en el cliente tras montar; el estado se actualiza fuera del cuerpo síncrono del efecto.
      void Promise.resolve().then(() => {
        if (!cancelled) setStatus('paused');
      });
      return () => {
        cancelled = true;
        audio.pause();
      };
    }

    // 1) Intento de reproducción automática al abrir el inicio.
    void audio
      .play()
      .then(() => {
        if (!cancelled) setStatus('playing');
      })
      .catch(() => {
        // 2) Autoplay bloqueado por el navegador: se ofrece el botón y el vinilo clicable.
        if (!cancelled) setStatus('blocked');
      });

    return () => {
      cancelled = true;
      audio.pause();
    };
  }, [songVolume]);

  function handleToggle() {
    const audio = audioRef.current;
    if (!audio) return;

    if (status === 'playing') {
      audio.pause();
      rememberOff(true);
      setStatus('paused');
      return;
    }

    rememberOff(false);
    void audio
      .play()
      .then(() => setStatus('playing'))
      .catch(() => setStatus('blocked'));
  }

  const playing = status === 'playing';
  const failed = status === 'error';
  const showControls = status !== 'idle' && !failed;
  const ariaLabel = playing
    ? t('pauseAria', { title: songTitle, artist: songArtist })
    : t('playAria', { title: songTitle, artist: songArtist });
  const shortLabel = playing ? t('pause') : t('play');

  return (
    <div className="relative mx-auto w-full max-w-[32rem] animate-fade-in delay-200 lg:max-w-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-[2.4rem] border border-gold/25 sm:-inset-4"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -bottom-5 hidden h-32 w-32 rounded-full border border-red/45 sm:block"
      />

      <audio
        ref={audioRef}
        src={songSrc}
        loop
        preload="auto"
        onError={() => setStatus('error')}
      />

      <OfficialPhoto
        src={photoSrc}
        alt={photoAlt}
        className="aspect-[4/5] w-full rounded-[2rem] shadow-[0_50px_100px_-35px_rgba(0,0,0,0.95)] ring-1 ring-white/15"
        sizes="(min-width: 1024px) 44vw, 92vw"
        preload
      >
        <PhotoPlaceholder
          tone="red"
          variant="hero"
          label={frameLabel}
          ariaLabel={photoAlt}
          className="h-full w-full rounded-[2rem]"
          vinylPlaying={playing}
          onVinylClick={failed ? undefined : handleToggle}
          vinylAriaLabel={ariaLabel}
          vinylTitle={shortLabel}
        />
      </OfficialPhoto>

      {showControls ? (
        <button
          type="button"
          onClick={handleToggle}
          aria-label={ariaLabel}
          title={shortLabel}
          className={cn(
            'hero-music-toggle group absolute top-16 right-4 z-20 inline-flex min-h-12 items-center gap-2 rounded-full border py-1.5 pr-2 pl-1.5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.9)] backdrop-blur transition duration-300 sm:top-5 sm:right-5 sm:pr-4',
            playing
              ? 'border-gold/50 bg-coal/90 text-cream hover:border-gold'
              : 'music-invite border-gold bg-gradient-to-br from-gold to-gold-soft text-ink hover:brightness-105',
          )}
        >
          <span
            className={cn(
              'grid h-9 w-9 shrink-0 place-items-center rounded-full transition duration-300',
              playing ? 'bg-gold/15 text-gold' : 'bg-ink text-gold group-hover:scale-105',
            )}
          >
            {playing ? (
              <LuPause aria-hidden="true" className="h-4 w-4" />
            ) : (
              <LuPlay aria-hidden="true" className="h-4 w-4 fill-current" />
            )}
          </span>
          <span className="hidden text-[0.66rem] font-extrabold tracking-[0.16em] uppercase sm:inline">
            {shortLabel}
          </span>
        </button>
      ) : null}

      <div className="absolute -top-4 left-5 z-10 inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-coal/95 px-4 py-2.5 text-[0.62rem] font-extrabold tracking-[0.16em] text-gold uppercase shadow-2xl backdrop-blur sm:left-7">
        <span className="flex items-end gap-0.5" aria-hidden="true">
          <span className="eq-bar h-3 w-[2px]" />
          <span className="eq-bar h-4 w-[2px]" />
          <span className="eq-bar h-2.5 w-[2px]" />
        </span>
        {badge}
      </div>
    </div>
  );
}

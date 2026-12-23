'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { LuMusic, LuPause, LuPlay } from 'react-icons/lu';
import { cn } from '@/lib/cn';

type EntryMusicProps = {
  /** URL del audio: archivo oficial en /public/audio o vista previa de Spotify. */
  src: string;
  title: string;
  artist: string;
  /** Volumen inicial entre 0 y 1. */
  volume?: number;
};

type PlayerStatus = 'idle' | 'playing' | 'paused' | 'blocked' | 'error';

/** Clave de sesión: si la persona pausó la música, no se reanuda sola al recargar. */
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
 * Canción de bienvenida del sitio (La Murga - Live).
 * - Intenta sonar automáticamente al abrir la página.
 * - Los navegadores exigen una interacción para reproducir audio con sonido; si
 *   el intento automático se bloquea, aparece un botón flotante "Activar música"
 *   y la reproducción empieza con ese clic. Una vez iniciada, sigue sonando al
 *   navegar entre páginas porque el reproductor vive en el layout del idioma.
 * - Si la persona pausa, se recuerda durante la sesión para no volver a sonar sola.
 */
export function EntryMusic({ src, title, artist, volume = 0.6 }: EntryMusicProps) {
  const t = useTranslations('musicPlayer');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<PlayerStatus>('idle');

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;

    let cancelled = false;

    if (isSessionOff()) {
      // La preferencia se lee en el cliente tras montar; el estado se actualiza fuera del cuerpo síncrono del efecto.
      void Promise.resolve().then(() => {
        if (!cancelled) setStatus('paused');
      });
      return () => {
        cancelled = true;
      };
    }

    // 1) Intento de reproducción automática al abrir la página.
    void audio
      .play()
      .then(() => {
        if (!cancelled) setStatus('playing');
      })
      .catch(() => {
        // 2) Autoplay bloqueado por el navegador: se ofrece el botón para activarla.
        if (!cancelled) setStatus('blocked');
      });

    return () => {
      cancelled = true;
    };
  }, [volume]);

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
  const visible = status === 'playing' || status === 'paused' || status === 'blocked';

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        preload="auto"
        onError={() => setStatus('error')}
      />

      {visible ? (
        <button
          type="button"
          onClick={handleToggle}
          aria-label={
            playing ? t('pauseAria', { title, artist }) : t('playAria', { title, artist })
          }
          title={playing ? t('pause') : t('play')}
          className={cn(
            'group fixed bottom-5 left-4 z-40 inline-flex min-h-12 max-w-[calc(100vw-6.75rem)] items-center gap-2.5 rounded-full border py-1.5 pr-4 pl-1.5 text-left shadow-[0_18px_40px_-14px_rgba(0,0,0,0.9)] backdrop-blur transition duration-300 sm:bottom-6 sm:left-6',
            playing
              ? 'border-gold/50 bg-coal/95 text-cream hover:border-gold'
              : 'border-gold/35 bg-coal/95 text-cream hover:border-gold hover:text-gold-soft',
          )}
        >
          <span
            className={cn(
              'grid h-9 w-9 shrink-0 place-items-center rounded-full transition duration-300',
              playing
                ? 'bg-gold/15 text-gold'
                : 'bg-gold text-ink group-hover:scale-105',
              status === 'blocked' && 'ring-2 ring-gold/60 ring-offset-2 ring-offset-coal',
            )}
          >
            {playing ? (
              <span aria-hidden="true" className="flex h-4 items-end gap-[2px]">
                <span className="eq-bar" style={{ height: 15, width: 2.5 }} />
                <span className="eq-bar" style={{ height: 15, width: 2.5 }} />
                <span className="eq-bar" style={{ height: 15, width: 2.5 }} />
              </span>
            ) : (
              <LuPlay aria-hidden="true" className="h-4 w-4 fill-current" />
            )}
          </span>

          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[0.78rem] font-extrabold tracking-[0.04em]">
              {playing ? title : t('play')}
            </span>
            <span className="block truncate text-[0.62rem] font-semibold tracking-[0.06em] text-sand">
              {playing ? artist : title}
            </span>
          </span>

          {playing ? (
            <LuPause aria-hidden="true" className="ml-0.5 h-4 w-4 shrink-0 text-gold" />
          ) : (
            <LuMusic aria-hidden="true" className="ml-0.5 h-4 w-4 shrink-0 text-gold" />
          )}
        </button>
      ) : null}
    </>
  );
}

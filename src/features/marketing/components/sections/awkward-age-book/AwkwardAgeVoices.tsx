'use client';

import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';
import { READER_VIDEOS } from './awkward-age-data';

interface VideoPlayerProps {
  videoUrl: string;
  label: string;
}

function VideoPlayer({ videoUrl, label }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(1);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const syncDuration = () => {
    const d = videoRef.current?.duration;
    if (typeof d === 'number' && Number.isFinite(d) && d > 0) {
      setDuration(d);
    }
  };

  useEffect(() => {
    syncDuration();
  }, []);

  const togglePlay = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e && 'stopPropagation' in e) e.stopPropagation();
    if (!videoRef.current || hasError) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      setIsBuffering(false);
    } else {
      videoRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsBuffering(false);
        })
        .catch((err) => {
          if (err?.name === 'NotSupportedError') {
            setHasError(true);
          }
          setIsPlaying(false);
          setIsBuffering(false);
        });
    }
  };

  const toggleMute = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!videoRef.current) return;
    const newMuted = !isMuted;
    videoRef.current.muted = newMuted;
    if (!newMuted && volume === 0) {
      videoRef.current.volume = 0.8;
      setVolume(0.8);
    }
    setIsMuted(newMuted);
  };

  const handleVolumeChange = (nextVol: number) => {
    if (!videoRef.current) return;
    const clamped = Math.max(0, Math.min(1, nextVol));
    videoRef.current.volume = clamped;
    const shouldMute = clamped === 0;
    videoRef.current.muted = shouldMute;
    setVolume(clamped);
    setIsMuted(shouldMute);
  };

  const formatTime = (secs: number) =>
    `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;

  const fullUrl = getImageUrl(videoUrl);
  const progressPct = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className="relative w-full aspect-[9/12] rounded-[20px] overflow-hidden shadow-lg border border-white/10 bg-slate-950 group"
      role="region"
      aria-label={`Testimonial video: ${label}`}
    >
      <video
        ref={videoRef}
        src={fullUrl}
        className="absolute inset-0 w-full h-full object-cover"
        loop
        playsInline
        preload="auto"
        muted={isMuted}
        onLoadedData={() => {
          setIsBuffering(false);
          syncDuration();
        }}
        onCanPlay={() => {
          setIsBuffering(false);
          syncDuration();
        }}
        onPlaying={() => {
          setIsPlaying(true);
          setIsBuffering(false);
          syncDuration();
        }}
        onWaiting={() => setIsBuffering(true)}
        onError={() => {
          setHasError(true);
          setIsBuffering(false);
        }}
        onLoadedMetadata={syncDuration}
        onDurationChange={syncDuration}
        onTimeUpdate={() => {
          setCurrentTime(videoRef.current?.currentTime ?? 0);
          syncDuration();
        }}
      />

      {/* Click-to-play hit area — below controls overlay (z-10) */}
      <div
        role="button"
        tabIndex={0}
        aria-label={isPlaying ? 'Pause video' : 'Play video'}
        onClick={(e) => togglePlay(e)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            togglePlay(e as unknown as React.KeyboardEvent);
          }
        }}
        className="absolute inset-0 cursor-pointer z-10"
        suppressHydrationWarning
      />

      {/* Buffering Spinner */}
      {isBuffering && !hasError && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] z-20 pointer-events-none"
          aria-live="polite"
          aria-label="Loading video"
        >
          <Loader2 className="animate-spin text-primary" size={40} />
        </div>
      )}

      {/* Missing / Error Fallback */}
      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-slate-950/85 px-5 text-center text-white z-20">
          <span className="text-sm font-bold">Video unavailable</span>
          <span className="text-xs text-white/70">Could not load {label}</span>
        </div>
      )}

      {/* Centre Play/Pause button */}
      {!hasError && (
        <div
          className={`absolute inset-0 flex items-center justify-center z-20 pointer-events-none transition-opacity duration-300 ${
            isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
          }`}
        >
        <button
          type="button"
          onClick={togglePlay}
          className="w-16 h-16 bg-white/25 hover:bg-white/35 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all active:scale-95 border border-white/15 pointer-events-auto cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={isPlaying ? 'Pause' : 'Play'}
          tabIndex={-1}
          suppressHydrationWarning
        >
          {isPlaying ? (
            <Pause size={28} className="fill-white" />
          ) : (
            <Play size={28} className="fill-white translate-x-0.5" />
          )}
        </button>
      </div>
      )}

      {/* Bottom Controls Overlay — z-30 so it sits ABOVE the click-to-play div */}
      <div
        className={`absolute inset-x-0 bottom-0 z-30 px-4 pb-4 pt-12 bg-gradient-to-t from-black/90 via-black/55 to-transparent transition-opacity duration-300 flex flex-col gap-2 ${
          isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.05}
          value={currentTime}
          onChange={(e) => {
            const t = parseFloat(e.target.value);
            if (videoRef.current) videoRef.current.currentTime = t;
            setCurrentTime(t);
          }}
          aria-label="Seek video"
          aria-valuemin={0}
          aria-valuemax={Math.floor(duration)}
          aria-valuenow={Math.floor(currentTime)}
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          className="rv-seeker w-full cursor-pointer"
          style={{ '--rv-progress': `${progressPct}%` } as React.CSSProperties}
          suppressHydrationWarning
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="w-9 h-9 bg-white/20 hover:bg-white/35 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all active:scale-90 border border-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              suppressHydrationWarning
            >
              {isPlaying ? (
                <Pause size={14} className="fill-white" />
              ) : (
                <Play size={14} className="fill-white translate-x-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="w-9 h-9 bg-white/20 hover:bg-white/35 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all active:scale-90 border border-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              aria-pressed={!isMuted}
              suppressHydrationWarning
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              aria-label="Volume"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((isMuted ? 0 : volume) * 100)}
              className="rv-seeker w-16 sm:w-20 cursor-pointer"
              style={{ '--rv-progress': `${(isMuted ? 0 : volume) * 100}%` } as React.CSSProperties}
              suppressHydrationWarning
            />

            <span
              className="text-white/70 text-[10px] font-mono tabular-nums select-none leading-none"
              aria-live="off"
              aria-label={`${formatTime(currentTime)} of ${formatTime(duration)}`}
            >
              {formatTime(currentTime)}&nbsp;/&nbsp;{formatTime(duration)}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .rv-seeker {
          -webkit-appearance: none;
          appearance: none;
          height: 20px;
          background: transparent;
          outline: none;
          display: block;
        }
        .rv-seeker::-webkit-slider-runnable-track {
          height: 4px;
          border-radius: 9999px;
          background: linear-gradient(
            to right,
            hsl(262 83% 68%) var(--rv-progress, 0%),
            rgba(255,255,255,0.3) var(--rv-progress, 0%)
          );
        }
        .rv-seeker::-moz-range-track {
          height: 4px;
          border-radius: 9999px;
          background: rgba(255,255,255,0.3);
        }
        .rv-seeker::-moz-range-progress {
          height: 4px;
          border-radius: 9999px;
          background: hsl(262 83% 68%);
        }
        .rv-seeker::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 14px;
          height: 14px;
          margin-top: -5px;
          border-radius: 50%;
          background: #ffffff;
          border: 2.5px solid hsl(262 83% 68%);
          box-shadow: 0 2px 6px rgba(0,0,0,0.5);
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .rv-seeker:hover::-webkit-slider-thumb,
        .rv-seeker:focus::-webkit-slider-thumb {
          transform: scale(1.4);
          box-shadow: 0 0 0 4px rgba(147,51,234,0.35), 0 2px 8px rgba(0,0,0,0.6);
        }
        .rv-seeker::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #ffffff;
          border: 2.5px solid hsl(262 83% 68%);
          box-shadow: 0 2px 6px rgba(0,0,0,0.5);
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .rv-seeker:hover::-moz-range-thumb,
        .rv-seeker:focus::-moz-range-thumb {
          transform: scale(1.4);
          box-shadow: 0 0 0 4px rgba(147,51,234,0.35), 0 2px 8px rgba(0,0,0,0.6);
        }
        .rv-seeker:focus-visible {
          outline: 2px solid hsl(262 83% 68%);
          outline-offset: 3px;
          border-radius: 9999px;
        }
      `}</style>
    </div>
  );
}

interface AwkwardAgeVoicesProps {
  vid?: number | null;
  onToggleVid?: (idx: number) => void;
}

export function AwkwardAgeVoices({}: AwkwardAgeVoicesProps) {
  return (
    <section className="relative overflow-hidden bg-[#FDEFF0] py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[86%] top-[7%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[15%] top-[67%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[50%] top-[46%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[37%] top-[76%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[76%] top-[35%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className="absolute left-[33%] top-[54%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className="absolute left-[34%] top-[15%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[39%] top-[4%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[9%] top-[27%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Reader voices</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Hear it from girls and parents
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {READER_VIDEOS.map(([who, what, , videoUrl]) => (
            <figure
              key={videoUrl}
              className="pcard m-0 bg-white border border-[#F1E4E8] rounded-[26px] pt-2.5 px-2.5 pb-4 flex flex-col gap-3"
            >
              <VideoPlayer videoUrl={videoUrl} label={`${who} — ${what}`} />
              <figcaption className="px-1.5">
                <strong>{who}</strong>
                <br />
                <span className="text-[14px] text-[#6E5B7A]">{what}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

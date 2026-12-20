import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ExternalLink,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { YOUTUBE_URL, YOUTUBE_VIDEO_ID } from '../config/surpriseConfig';

export interface MusicPlayerHandle {
  requestPlay: () => void;
  isPlaying: () => boolean;
}

interface MusicPlayerProps {
  onPlaybackChange?: (playing: boolean) => void;
}

type PlayerStatus = 'loading' | 'ready' | 'playing' | 'paused' | 'blocked' | 'unavailable';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (v: number) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number }) => void;
            onAutoplayBlocked?: () => void;
            onError?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function describeYouTubeError(code?: number): string {
  switch (code) {
    case 101:
    case 150:
      return 'Embedded playback has been disabled for this video by its owner.';
    case 100:
      return 'This YouTube video is unavailable or set to private.';
    case 2:
    case 5:
      return 'This browser could not initialize the YouTube embedded player.';
    default:
      return 'YouTube could not play this video inside the page.';
  }
}

export const MusicPlayer = forwardRef<MusicPlayerHandle, MusicPlayerProps>(
  ({ onPlaybackChange }, ref) => {
    const [status, setStatus] = useState<PlayerStatus>('loading');
    const [isMuted, setIsMuted] = useState(false);
    const [showFrame, setShowFrame] = useState(false);
    const [showTapPrompt, setShowTapPrompt] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [userRequested, setUserRequested] = useState(false);

    const mountHostRef = useRef<HTMLDivElement | null>(null);
    const playerRef = useRef<YTPlayerInstance | null>(null);
    const readyRef = useRef(false);
    const pendingPlayRef = useRef(false);
    const playingRef = useRef(false);
    const isMutedRef = useRef(false);
    const blockedTimerRef = useRef<number | null>(null);
    const onPlaybackChangeRef = useRef(onPlaybackChange);

    isMutedRef.current = isMuted;
    onPlaybackChangeRef.current = onPlaybackChange;

    const clearBlockedTimer = useCallback(() => {
      if (blockedTimerRef.current !== null) {
        window.clearTimeout(blockedTimerRef.current);
        blockedTimerRef.current = null;
      }
    }, []);

    const setPlaying = useCallback((playing: boolean) => {
      playingRef.current = playing;
      onPlaybackChangeRef.current?.(playing);
    }, []);

    const scheduleBlockedCheck = useCallback(() => {
      clearBlockedTimer();
      blockedTimerRef.current = window.setTimeout(() => {
        if (!playingRef.current && readyRef.current) {
          setStatus((curr) => (curr === 'unavailable' || curr === 'playing' ? curr : 'blocked'));
          setShowTapPrompt(true);
        }
      }, 1900);
    }, [clearBlockedTimer]);

    const invokePlay = useCallback(() => {
      setUserRequested(true);
      if (status === 'unavailable') {
        setShowFrame(true);
        return;
      }

      if (!readyRef.current || !playerRef.current) {
        pendingPlayRef.current = true;
        setStatus('loading');
        return;
      }

      try {
        if (isMutedRef.current) {
          playerRef.current.mute();
        } else {
          playerRef.current.unMute();
          playerRef.current.setVolume(80);
        }
        playerRef.current.playVideo();
        scheduleBlockedCheck();
      } catch {
        setStatus('blocked');
        setShowTapPrompt(true);
      }
    }, [scheduleBlockedCheck, status]);

    // Single persistent YouTube IFrame Player API instance mounted at root
    useEffect(() => {
      let cancelled = false;

      const mountPlayer = () => {
        if (cancelled || !mountHostRef.current || !window.YT?.Player || playerRef.current) {
          return;
        }

        const host = mountHostRef.current;
        host.innerHTML = '';
        const node = document.createElement('div');
        node.style.width = '100%';
        node.style.height = '100%';
        host.appendChild(node);

        try {
          const origin =
            typeof window !== 'undefined' && window.location.origin
              ? window.location.origin
              : '';

          playerRef.current = new window.YT.Player(node, {
            width: '100%',
            height: '100%',
            videoId: YOUTUBE_VIDEO_ID,
            playerVars: {
              autoplay: 0,
              controls: 1,
              enablejsapi: 1,
              loop: 1,
              playlist: YOUTUBE_VIDEO_ID,
              playsinline: 1,
              rel: 0,
              modestbranding: 1,
              ...(origin ? { origin } : {}),
            },
            events: {
              onReady: (event) => {
                if (cancelled) return;
                readyRef.current = true;
                setErrorMessage(null);
                try {
                  event.target.setVolume(80);
                  if (isMutedRef.current) event.target.mute();
                } catch {
                  // Ignore non-fatal volume call error
                }

                if (pendingPlayRef.current) {
                  pendingPlayRef.current = false;
                  try {
                    event.target.playVideo();
                    scheduleBlockedCheck();
                  } catch {
                    setStatus('blocked');
                    setShowTapPrompt(true);
                  }
                } else {
                  setStatus('ready');
                }
              },
              onStateChange: (event) => {
                if (cancelled) return;
                if (event.data === 1) {
                  clearBlockedTimer();
                  setStatus('playing');
                  setShowTapPrompt(false);
                  setErrorMessage(null);
                  setPlaying(true);
                } else if (event.data === 2) {
                  clearBlockedTimer();
                  setStatus('paused');
                  setPlaying(false);
                } else if (event.data === 0) {
                  try {
                    playerRef.current?.playVideo();
                  } catch {
                    setStatus('paused');
                    setPlaying(false);
                  }
                } else if (event.data === 3 && !playingRef.current) {
                  setStatus('loading');
                }
              },
              onAutoplayBlocked: () => {
                if (cancelled) return;
                clearBlockedTimer();
                setStatus('blocked');
                setShowTapPrompt(true);
                setPlaying(false);
              },
              onError: (event) => {
                if (cancelled) return;
                clearBlockedTimer();
                setStatus('unavailable');
                setShowTapPrompt(false);
                setErrorMessage(describeYouTubeError(event.data));
                setPlaying(false);
              },
            },
          });
        } catch {
          setStatus('unavailable');
          setErrorMessage('Could not initialize the embedded YouTube player.');
          setPlaying(false);
        }
      };

      let apiTimeout: number | null = null;

      if (window.YT?.Player) {
        mountPlayer();
      } else {
        const existing = document.getElementById('yt-iframe-api');
        if (!existing) {
          const script = document.createElement('script');
          script.id = 'yt-iframe-api';
          script.src = 'https://www.youtube.com/iframe_api';
          script.async = true;
          script.onerror = () => {
            if (cancelled) return;
            setStatus('unavailable');
            setErrorMessage('YouTube could not be reached in this network or browser.');
            setPlaying(false);
          };
          document.head.appendChild(script);
        }

        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          prev?.();
          mountPlayer();
        };

        apiTimeout = window.setTimeout(() => {
          if (!readyRef.current && !cancelled && !window.YT?.Player) {
            setStatus('unavailable');
            setErrorMessage(
              'The YouTube player could not load. Please open the original video on YouTube.'
            );
          }
        }, 9000);
      }

      return () => {
        cancelled = true;
        if (apiTimeout !== null) window.clearTimeout(apiTimeout);
        clearBlockedTimer();
        try {
          playerRef.current?.destroy();
        } catch {
          // Ignore cleanup errors
        }
        playerRef.current = null;
        readyRef.current = false;
      };
    }, [clearBlockedTimer, scheduleBlockedCheck, setPlaying]);

    useImperativeHandle(ref, () => ({
      requestPlay: () => {
        if (!playingRef.current) {
          invokePlay();
        }
      },
      isPlaying: () => playingRef.current,
    }));

    const handleTogglePlay = () => {
      if (status === 'playing') {
        clearBlockedTimer();
        try {
          playerRef.current?.pauseVideo();
        } finally {
          setStatus('paused');
          setPlaying(false);
        }
      } else if (status === 'unavailable') {
        setShowFrame(true);
      } else {
        invokePlay();
      }
    };

    const handleToggleMute = () => {
      const next = !isMuted;
      setIsMuted(next);
      try {
        if (next) playerRef.current?.mute();
        else {
          playerRef.current?.unMute();
          playerRef.current?.setVolume(80);
        }
      } catch {
        // Ignore transient player errors
      }
    };

    const actuallyPlaying = status === 'playing';
    const label =
      status === 'playing'
        ? isMuted
          ? 'Muted'
          : 'Playing'
        : status === 'paused'
          ? 'Paused'
          : status === 'blocked'
            ? 'Tap to play'
            : status === 'unavailable'
              ? 'Unavailable'
              : status === 'loading'
                ? 'Loading'
                : 'Ready';

    return (
      <>
        {/* Understated prompt shown ONLY if browser blocks playback after user interaction */}
        <AnimatePresence>
          {showTapPrompt && userRequested && status === 'blocked' && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2"
            >
              <button
                type="button"
                onClick={() => {
                  setShowTapPrompt(false);
                  invokePlay();
                }}
                className="btn-cinema-primary inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5" />
                Play our song ❤️
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Minimal Editorial Audio Controller */}
        <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2 sm:right-7 sm:bottom-6">
          {/* Persistently mounted YouTube player frame — never destroyed across scenes */}
          <div
            className={`hud-surface overflow-hidden rounded-2xl transition-all duration-300 ${
              showFrame
                ? 'w-[288px] max-w-[calc(100vw-2rem)] p-3 opacity-100 shadow-2xl'
                : 'pointer-events-none fixed -right-[9999px] bottom-0 h-[162px] w-[288px] opacity-0'
            }`}
          >
            {showFrame && (
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-medium tracking-[0.08em] text-[#E9C98D]">
                  Our Song · YouTube
                </span>
                <button
                  type="button"
                  onClick={() => setShowFrame(false)}
                  aria-label="Hide YouTube frame"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[#C8B5FF] transition-colors hover:text-[#FFF8F5]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="aspect-video w-full overflow-hidden rounded-xl bg-[#120A1E]">
              <div ref={mountHostRef} className="h-full w-full" />
            </div>

            {showFrame && errorMessage && (
              <div className="mt-2.5 flex items-start gap-2 border-t border-[#FFF8F5]/12 pt-2.5 text-[11px] leading-relaxed text-[#FFF8F5]/90">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF8FB8]" />
                <div>
                  <p>{errorMessage}</p>
                  <a
                    href={YOUTUBE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-[#E9C98D] underline underline-offset-2 hover:text-[#FFF8F5]"
                  >
                    Open on YouTube
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}

            {showFrame && !errorMessage && (
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#C8B5FF]/85">
                <span>Exact song via YouTube</span>
                <a
                  href={YOUTUBE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#E9C98D] transition-colors hover:text-[#FFF8F5]"
                >
                  Watch
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* Honest embedding error notice if unavailable */}
          <AnimatePresence>
            {status === 'unavailable' && userRequested && !showFrame && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="hud-surface w-[270px] max-w-[calc(100vw-2rem)] rounded-2xl p-3 text-left"
              >
                <div className="flex items-start gap-2 text-[11px] leading-relaxed text-[#FFF8F5]/90">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF8FB8]" />
                  <div>
                    <p>{errorMessage || 'This video cannot be embedded right now.'}</p>
                    <a
                      href={YOUTUBE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[#E9C98D] underline underline-offset-2 hover:text-[#FFF8F5]"
                    >
                      Open on YouTube
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sleek WebGL-Safe Audio Bar */}
          <div className="hud-surface flex items-center overflow-hidden rounded-full text-[#FFF8F5]">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={actuallyPlaying ? 'Pause music' : 'Play music'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#FF8FB8] to-[#E9C98D] text-[#180D26] transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              {actuallyPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowFrame((prev) => !prev)}
              aria-expanded={showFrame}
              aria-label={showFrame ? 'Hide YouTube player' : 'Show YouTube player'}
              className="flex h-10 items-center gap-2.5 px-3.5 text-left transition-colors hover:bg-[#FFF8F5]/[0.05]"
            >
              <div className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                {[0, 1, 2].map((bar) => (
                  <span
                    key={bar}
                    className={`w-[2px] rounded-full bg-[#FF8FB8] transition-all duration-300 ${
                      actuallyPlaying && !isMuted ? 'audio-level h-full' : 'h-1 opacity-40'
                    }`}
                  />
                ))}
              </div>
              <span
                className={`text-[11px] font-medium tracking-[0.04em] whitespace-nowrap ${
                  actuallyPlaying ? 'text-[#FFF8F5]' : 'text-[#C8B5FF]'
                }`}
              >
                {label}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-10 w-10 items-center justify-center border-l border-[#FFF8F5]/12 text-[#C8B5FF] transition-colors hover:bg-[#FFF8F5]/[0.05] hover:text-[#FFF8F5]"
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </>
    );
  }
);

MusicPlayer.displayName = 'MusicPlayer';

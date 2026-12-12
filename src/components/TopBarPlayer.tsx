import { useEffect, useRef, useState } from 'react'
import {
  Menu,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Snowflake,
  SunMedium,
  Volume2,
  VolumeX,
  Cloud,
  HardDrive,
} from 'lucide-react'
import { TAYLOR_PLAYLIST } from '../config/music'
import { isSupabaseConfigured } from '../lib/supabase'

interface TopBarPlayerProps {
  onOpenMobileMenu: () => void
  currentTitle: string
  snowEnabled: boolean
  onToggleSnow: () => void
  kindleWarmth: boolean
  onToggleKindleWarmth: () => void
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          height: string
          width: string
          videoId: string
          playerVars?: Record<string, number | string>
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void
            onStateChange?: (e: { data: number }) => void
            onError?: () => void
          }
        }
      ) => YTPlayerInstance
      PlayerState?: {
        ENDED: number
        PLAYING: number
        PAUSED: number
      }
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

interface YTPlayerInstance {
  playVideo: () => void
  pauseVideo: () => void
  loadVideoById: (id: string) => void
  setVolume: (v: number) => void
  mute: () => void
  unMute: () => void
  destroy: () => void
}

export function TopBarPlayer({
  onOpenMobileMenu,
  currentTitle,
  snowEnabled,
  onToggleSnow,
  kindleWarmth,
  onToggleKindleWarmth,
}: TopBarPlayerProps) {
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [userDisabled, setUserDisabled] = useState(false)
  const [volume, setVolume] = useState(42)
  const [isMuted, setIsMuted] = useState(false)
  const [playerReady, setPlayerReady] = useState(false)
  const [needsGesture, setNeedsGesture] = useState(false)

  const ytPlayerRef = useRef<YTPlayerInstance | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const trackIndexRef = useRef(trackIndex)
  const userDisabledRef = useRef(userDisabled)

  trackIndexRef.current = trackIndex
  userDisabledRef.current = userDisabled

  const currentTrack = TAYLOR_PLAYLIST[trackIndex]

  // Initialize YouTube IFrame API for seamless Taylor Swift playback
  useEffect(() => {
    if (currentTrack.localSrc) return

    let mounted = true

    const initPlayer = () => {
      if (!mounted || !window.YT?.Player || ytPlayerRef.current) return
      ytPlayerRef.current = new window.YT.Player('ts-yt-audio-host', {
        height: '1',
        width: '1',
        videoId: TAYLOR_PLAYLIST[0].youtubeId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (e) => {
            if (!mounted) return
            setPlayerReady(true)
            e.target.setVolume(volume)
            if (!userDisabledRef.current) {
              try {
                e.target.playVideo()
                // If browser blocks unmuted autoplay, we'll detect it shortly
                window.setTimeout(() => {
                  if (mounted && !userDisabledRef.current) {
                    setNeedsGesture((prev) => prev)
                  }
                }, 900)
              } catch {
                setNeedsGesture(true)
              }
            }
          },
          onStateChange: (e) => {
            if (!mounted) return
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (e.data === 1) {
              setIsPlaying(true)
              setNeedsGesture(false)
            } else if (e.data === 2) {
              setIsPlaying(false)
            } else if (e.data === 0) {
              const next = (trackIndexRef.current + 1) % TAYLOR_PLAYLIST.length
              setTrackIndex(next)
              ytPlayerRef.current?.loadVideoById(TAYLOR_PLAYLIST[next].youtubeId)
            }
          },
          onError: () => {
            if (!mounted) return
            const next = (trackIndexRef.current + 1) % TAYLOR_PLAYLIST.length
            setTrackIndex(next)
            ytPlayerRef.current?.loadVideoById(TAYLOR_PLAYLIST[next].youtubeId)
          },
        },
      })
    }

    if (window.YT?.Player) {
      initPlayer()
    } else {
      const existingScript = document.getElementById('yt-iframe-api')
      if (!existingScript) {
        const tag = document.createElement('script')
        tag.id = 'yt-iframe-api'
        tag.src = 'https://www.youtube.com/iframe_api'
        document.body.appendChild(tag)
      }
      const prevReady = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.()
        initPlayer()
      }
    }

    return () => {
      mounted = false
      ytPlayerRef.current?.destroy()
      ytPlayerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-start on first user interaction if browser blocked autoplay
  useEffect(() => {
    if (isPlaying || userDisabled) return

    const unlockPlayback = () => {
      if (userDisabledRef.current) return
      if (currentTrack.localSrc && audioRef.current) {
        audioRef.current.volume = volume / 100
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {})
      } else if (ytPlayerRef.current) {
        ytPlayerRef.current.setVolume(isMuted ? 0 : volume)
        ytPlayerRef.current.playVideo()
      }
    }

    window.addEventListener('pointerdown', unlockPlayback, { once: true })
    window.addEventListener('keydown', unlockPlayback, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlockPlayback)
      window.removeEventListener('keydown', unlockPlayback)
    }
  }, [isPlaying, userDisabled, currentTrack.localSrc, volume, isMuted])

  const handleTogglePlay = () => {
    if (currentTrack.localSrc && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
        setUserDisabled(true)
      } else {
        setUserDisabled(false)
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {})
      }
      return
    }

    if (!ytPlayerRef.current) return
    if (isPlaying) {
      ytPlayerRef.current.pauseVideo()
      setIsPlaying(false)
      setUserDisabled(true)
    } else {
      setUserDisabled(false)
      setNeedsGesture(false)
      ytPlayerRef.current.setVolume(isMuted ? 0 : volume)
      ytPlayerRef.current.playVideo()
      setIsPlaying(true)
    }
  }

  const switchTrack = (dir: -1 | 1) => {
    const next =
      (trackIndex + dir + TAYLOR_PLAYLIST.length) % TAYLOR_PLAYLIST.length
    setTrackIndex(next)
    setUserDisabled(false)
    if (TAYLOR_PLAYLIST[next].localSrc && audioRef.current) {
      audioRef.current.src = TAYLOR_PLAYLIST[next].localSrc!
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {})
    } else if (ytPlayerRef.current) {
      ytPlayerRef.current.loadVideoById(TAYLOR_PLAYLIST[next].youtubeId)
      ytPlayerRef.current.setVolume(isMuted ? 0 : volume)
      setIsPlaying(true)
    }
  }

  const handleVolumeChange = (val: number) => {
    setVolume(val)
    setIsMuted(val === 0)
    if (audioRef.current) audioRef.current.volume = val / 100
    if (ytPlayerRef.current) {
      ytPlayerRef.current.setVolume(val)
      if (val === 0) ytPlayerRef.current.mute()
      else ytPlayerRef.current.unMute()
    }
  }

  const handleToggleMute = () => {
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (audioRef.current) audioRef.current.muted = nextMuted
    if (ytPlayerRef.current) {
      if (nextMuted) ytPlayerRef.current.mute()
      else {
        ytPlayerRef.current.unMute()
        ytPlayerRef.current.setVolume(volume)
      }
    }
  }

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[var(--line)] bg-[var(--bg-paper)]/95 backdrop-blur-sm">
      {/* Hidden audio host */}
      <div
        id="ts-yt-audio-host"
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-px w-px opacity-0"
        aria-hidden="true"
      />
      {currentTrack.localSrc && (
        <audio
          ref={audioRef}
          src={currentTrack.localSrc}
          onEnded={() => switchTrack(1)}
        />
      )}

      <div className="flex h-full items-center justify-between gap-3 px-4 md:px-7">
        {/* Left: Mobile menu button + current section title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink-soft)] transition-colors hover:bg-[var(--bg-linen)] hover:text-[var(--ink)] md:hidden"
            aria-label="Abrir menu lateral"
          >
            <Menu className="h-5 w-5" strokeWidth={1.6} />
          </button>
          <span className="truncate font-serif-book text-lg text-[var(--ink)]">
            {currentTitle}
          </span>
        </div>

        {/* Right: Serene Taylor Swift Music Bar + sync indicator */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] px-2.5 py-1">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--sage)] text-[#F9F7F2] transition-opacity hover:opacity-90"
              title={
                isPlaying
                  ? 'Desativar música da Taylor Swift'
                  : 'Tocar música da Taylor Swift'
              }
              aria-label={isPlaying ? 'Pausar música' : 'Tocar música'}
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[0.5px]" strokeWidth={2} />
              )}
            </button>

            <div className="flex items-center gap-2 px-1">
              {isPlaying ? (
                <span
                  className="flex h-3 items-end gap-[2px]"
                  aria-hidden="true"
                >
                  <span className="animate-soundbar-1 h-full w-[2px] origin-bottom rounded-full bg-[var(--sage)]" />
                  <span className="animate-soundbar-2 h-full w-[2px] origin-bottom rounded-full bg-[var(--sage)]" />
                  <span className="animate-soundbar-3 h-full w-[2px] origin-bottom rounded-full bg-[var(--sage)]" />
                </span>
              ) : (
                <Music2
                  className="h-3.5 w-3.5 text-[var(--ink-muted)]"
                  strokeWidth={1.6}
                />
              )}

              <div className="hidden max-w-[175px] flex-col leading-tight sm:flex">
                <span className="truncate text-xs font-medium text-[var(--ink)]">
                  {currentTrack.title}
                </span>
                <span className="truncate text-[10px] text-[var(--ink-muted)]">
                  Taylor Swift · {currentTrack.album}
                </span>
              </div>
              <span className="max-w-[90px] truncate text-xs text-[var(--ink)] sm:hidden">
                {currentTrack.title}
              </span>
            </div>

            <div className="flex items-center border-l border-[var(--line)] pl-1">
              <button
                type="button"
                onClick={() => switchTrack(-1)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--ink-soft)] transition-colors hover:bg-[var(--bg-linen)] hover:text-[var(--ink)]"
                aria-label="Música anterior"
                title="Anterior"
              >
                <SkipBack className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => switchTrack(1)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--ink-soft)] transition-colors hover:bg-[var(--bg-linen)] hover:text-[var(--ink)]"
                aria-label="Próxima música"
                title="Próxima"
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="hidden items-center gap-1.5 border-l border-[var(--line)] pl-2 md:flex">
              <button
                type="button"
                onClick={handleToggleMute}
                className="text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]"
                aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
                title={isMuted ? 'Ativar som' : 'Silenciar'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5" strokeWidth={1.6} />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="h-1 w-14 cursor-pointer accent-[var(--sage)]"
                aria-label="Volume da música"
              />
            </div>

            {!isPlaying && !userDisabled && playerReady && needsGesture && (
              <span className="hidden text-[10px] text-[var(--ink-muted)] lg:inline">
                clique para ouvir
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleKindleWarmth}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
              kindleWarmth
                ? 'border-[#c59b5f] bg-[#f6ebd7] text-[#9b7137]'
                : 'border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-muted)] hover:border-[#c59b5f] hover:text-[#9b7137]'
            }`}
            title={
              kindleWarmth
                ? 'Desativar luz quentinha do Kindle'
                : 'Ativar luz quentinha do Kindle (modo leitura)'
            }
            aria-label="Alternar luz quentinha do Kindle"
          >
            <SunMedium className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={onToggleSnow}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
              snowEnabled
                ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                : 'border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-muted)] hover:border-[var(--sage)] hover:text-[var(--sage)]'
            }`}
            title={
              snowEnabled
                ? 'Desativar neve suave de Natal'
                : 'Easter egg de Natal: neve suave'
            }
            aria-label="Alternar neve suave de Natal"
          >
            <Snowflake className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>

          <span
            className="hidden items-center gap-1 rounded-full border border-[var(--line)] px-2.5 py-1 text-[11px] text-[var(--ink-muted)] lg:inline-flex"
            title={
              isSupabaseConfigured
                ? 'Conectado ao Supabase'
                : 'Salvando localmente no navegador (configure o .env para sincronizar com o Supabase)'
            }
          >
            {isSupabaseConfigured ? (
              <>
                <Cloud className="h-3 w-3 text-[var(--sage)]" strokeWidth={1.7} />
                <span>Supabase</span>
              </>
            ) : (
              <>
                <HardDrive className="h-3 w-3" strokeWidth={1.7} />
                <span>Local</span>
              </>
            )}
          </span>
        </div>
      </div>
    </header>
  )
}

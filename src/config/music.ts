export interface TaylorTrack {
  id: string
  title: string
  album: string
  youtubeId: string
  /** Opcional: se quiser usar arquivos MP3 locais, coloque em public/audio/<arquivo>.mp3 */
  localSrc?: string
}

/**
 * Playlist serena da Taylor Swift (era folklore, evermore & Lover).
 * Toca via YouTube IFrame leve em segundo plano, ou via localSrc se você adicionar MP3 em public/audio/.
 */
export const TAYLOR_PLAYLIST: TaylorTrack[] = [
  {
    id: 'cardigan',
    title: 'cardigan',
    album: 'folklore',
    youtubeId: 'zLSUp53y-HQ',
  },
  {
    id: 'invisible-string',
    title: 'invisible string',
    album: 'folklore',
    youtubeId: 'OuFnpmGwg5k',
  },
  {
    id: 'willow',
    title: 'willow',
    album: 'evermore',
    youtubeId: '7EvwIw4gIyk',
  },
  {
    id: 'daylight',
    title: 'Daylight',
    album: 'Lover',
    youtubeId: 'u9raS7-NisU',
  },
  {
    id: 'lover',
    title: 'Lover',
    album: 'Lover',
    youtubeId: 'cvUAzpn48xA',
  },
  {
    id: 'sweet-nothing',
    title: 'Sweet Nothing',
    album: 'Midnights',
    youtubeId: 'rn0brgg2BpI',
  },
  {
    id: 'the-lakes',
    title: 'the lakes',
    album: 'folklore',
    youtubeId: 'tOHcAc3r2kw',
  },
  {
    id: 'christmas-tree-farm',
    title: 'Christmas Tree Farm',
    album: 'Single · Natal',
    youtubeId: 'mN3rDTAdM2o',
  },
]

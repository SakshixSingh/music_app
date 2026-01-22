export interface Song {
  id: string;
  name: string;
  type?: string;
  album: {
    id: string;
    name: string;
    url: string;
  };
  year?: string;
  releaseDate?: string | null;
  duration: string;
  label?: string;
  primaryArtists: string;
  primaryArtistsId: string;
  featuredArtists?: string;
  featuredArtistsId?: string;
  explicitContent?: number;
  playCount?: string;
  language: string;
  hasLyrics?: string;
  url: string;
  copyright?: string;
  image: ImageQuality[];
  downloadUrl: DownloadQuality[];
}

export interface ImageQuality {
  quality: string;
  link?: string;
  url?: string;
}

export interface DownloadQuality {
  quality: string;
  link?: string;
  url?: string;
}

export interface Artist {
  id: string;
  name: string;
  image?: ImageQuality[];
  url?: string;
  type?: string;
  role?: string;
  followerCount?: string;
  fanCount?: string;
  isVerified?: boolean;
  dominantLanguage?: string;
  dominantType?: string;
}

export interface Album {
  id: string;
  name: string;
  url: string;
  image?: ImageQuality[];
  year?: string;
  songCount?: string;
  type?: string;
  language?: string;
  playCount?: string;
  explicitContent?: string;
  artists?: {
    primary?: Artist[];
    featured?: Artist[];
    all?: Artist[];
  };
}

export interface Playlist {
  id: string;
  name: string;
  url: string;
  image?: ImageQuality[];
  type?: string;
  language?: string;
  songCount?: string;
  followerCount?: string;
  lastUpdated?: string;
  explicitContent?: string;
}

export interface SearchResponse {
  status: string;
  data: {
    results: Song[];
    total: number;
    start: number;
  };
}

export interface SongResponse {
  success: boolean;
  data: Song[];
}

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  currentIndex: number;
  shuffle: boolean;
  repeat: 'off' | 'one' | 'all';
  position: number;
  duration: number;
}

export type RepeatMode = 'off' | 'one' | 'all';

import axios from 'axios';
import { SearchResponse, SongResponse, Song, Artist, Album, Playlist } from '../types';

const BASE_URL = 'https://saavn.sumit.co';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export interface PaginatedResult<T> {
  results: T[];
  total: number;
  start: number;
}

export const musicApi = {
  searchSongs: async (query: string, page: number = 1, limit: number = 20): Promise<PaginatedResult<Song>> => {
    try {
      const response = await api.get<SearchResponse>('/api/search/songs', {
        params: { query, page: page - 1, limit },
      });
      return {
        results: response.data.data.results,
        total: response.data.data.total,
        start: response.data.data.start,
      };
    } catch (error) {
      console.error('Error searching songs:', error);
      throw error;
    }
  },

  searchAlbums: async (query: string, page: number = 1, limit: number = 20): Promise<PaginatedResult<Album>> => {
    try {
      const response = await api.get('/api/search/albums', {
        params: { query, page: page - 1, limit },
      });
      return {
        results: response.data.data.results,
        total: response.data.data.total,
        start: response.data.data.start,
      };
    } catch (error) {
      console.error('Error searching albums:', error);
      throw error;
    }
  },

  searchArtists: async (query: string, page: number = 1, limit: number = 20): Promise<PaginatedResult<Artist>> => {
    try {
      const response = await api.get('/api/search/artists', {
        params: { query, page: page - 1, limit },
      });
      return {
        results: response.data.data.results,
        total: response.data.data.total,
        start: response.data.data.start,
      };
    } catch (error) {
      console.error('Error searching artists:', error);
      throw error;
    }
  },

  searchPlaylists: async (query: string, page: number = 1, limit: number = 20): Promise<PaginatedResult<Playlist>> => {
    try {
      const response = await api.get('/api/search/playlists', {
        params: { query, page: page - 1, limit },
      });
      return {
        results: response.data.data.results,
        total: response.data.data.total,
        start: response.data.data.start,
      };
    } catch (error) {
      console.error('Error searching playlists:', error);
      throw error;
    }
  },

  getSongById: async (id: string): Promise<Song> => {
    try {
      const response = await api.get<SongResponse>(`/api/songs/${id}`);
      return response.data.data[0];
    } catch (error) {
      console.error('Error fetching song:', error);
      throw error;
    }
  },

  getSongSuggestions: async (id: string): Promise<Song[]> => {
    try {
      const response = await api.get<SongResponse>(`/api/songs/${id}/suggestions`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      throw error;
    }
  },

  searchAll: async (query: string) => {
    try {
      const response = await api.get('/api/search', {
        params: { query },
      });
      return response.data;
    } catch (error) {
      console.error('Error searching:', error);
      throw error;
    }
  },
};

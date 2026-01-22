import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song } from '../types';

const KEYS = {
  QUEUE: 'queue',
  CURRENT_INDEX: 'currentIndex',
  RECENT_SEARCHES: 'recentSearches',
  RECENTLY_PLAYED: 'recentlyPlayed',
  SHUFFLE: 'shuffle',
  REPEAT: 'repeat',
};

export const storageService = {
  saveQueue: async (queue: Song[]) => {
    await AsyncStorage.setItem(KEYS.QUEUE, JSON.stringify(queue));
  },

  getQueue: async (): Promise<Song[]> => {
    const queue = await AsyncStorage.getItem(KEYS.QUEUE);
    return queue ? JSON.parse(queue) : [];
  },

  saveCurrentIndex: async (index: number) => {
    await AsyncStorage.setItem(KEYS.CURRENT_INDEX, index.toString());
  },

  getCurrentIndex: async (): Promise<number> => {
    const index = await AsyncStorage.getItem(KEYS.CURRENT_INDEX);
    return index ? parseInt(index, 10) : 0;
  },

  saveRecentSearch: async (query: string) => {
    const searches = await storageService.getRecentSearches();
    const filtered = searches.filter(s => s !== query);
    const updated = [query, ...filtered].slice(0, 10);
    await AsyncStorage.setItem(KEYS.RECENT_SEARCHES, JSON.stringify(updated));
  },

  getRecentSearches: async (): Promise<string[]> => {
    const searches = await AsyncStorage.getItem(KEYS.RECENT_SEARCHES);
    return searches ? JSON.parse(searches) : [];
  },

  clearRecentSearches: async () => {
    await AsyncStorage.removeItem(KEYS.RECENT_SEARCHES);
  },

  removeRecentSearch: async (query: string) => {
    const searches = await storageService.getRecentSearches();
    const updated = searches.filter(s => s !== query);
    await AsyncStorage.setItem(KEYS.RECENT_SEARCHES, JSON.stringify(updated));
  },

  addRecentlyPlayed: async (song: Song) => {
    const recent = await storageService.getRecentlyPlayed();
    const filtered = recent.filter(s => s.id !== song.id);
    const updated = [song, ...filtered].slice(0, 20);
    await AsyncStorage.setItem(KEYS.RECENTLY_PLAYED, JSON.stringify(updated));
  },

  getRecentlyPlayed: async (): Promise<Song[]> => {
    const recent = await AsyncStorage.getItem(KEYS.RECENTLY_PLAYED);
    return recent ? JSON.parse(recent) : [];
  },

  saveShuffle: async (shuffle: boolean) => {
    await AsyncStorage.setItem(KEYS.SHUFFLE, shuffle.toString());
  },

  getShuffle: async (): Promise<boolean> => {
    const shuffle = await AsyncStorage.getItem(KEYS.SHUFFLE);
    return shuffle === 'true';
  },

  saveRepeat: async (repeat: 'off' | 'one' | 'all') => {
    await AsyncStorage.setItem(KEYS.REPEAT, repeat);
  },

  getRepeat: async (): Promise<'off' | 'one' | 'all'> => {
    const repeat = await AsyncStorage.getItem(KEYS.REPEAT);
    return (repeat as 'off' | 'one' | 'all') || 'off';
  },

  clearAll: async () => {
    await AsyncStorage.clear();
  },
};

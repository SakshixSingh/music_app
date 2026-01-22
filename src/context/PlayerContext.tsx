import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import { Song, PlayerState, RepeatMode } from '../types';
import { storageService } from '../services/storage';

type PlayerAction =
  | { type: 'SET_SONG'; payload: Song }
  | { type: 'SET_QUEUE'; payload: { songs: Song[]; index: number } }
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'NEXT' }
  | { type: 'PREVIOUS' }
  | { type: 'TOGGLE_SHUFFLE' }
  | { type: 'SET_REPEAT'; payload: RepeatMode }
  | { type: 'SET_POSITION'; payload: number }
  | { type: 'SET_DURATION'; payload: number }
  | { type: 'ADD_TO_QUEUE'; payload: Song }
  | { type: 'REMOVE_FROM_QUEUE'; payload: number }
  | { type: 'REORDER_QUEUE'; payload: { from: number; to: number } };

const initialState: PlayerState = {
  currentSong: null,
  isPlaying: false,
  queue: [],
  currentIndex: 0,
  shuffle: false,
  repeat: 'off',
  position: 0,
  duration: 0,
};

function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case 'SET_SONG':
      return { ...state, currentSong: action.payload };
    
    case 'SET_QUEUE':
      return {
        ...state,
        queue: action.payload.songs,
        currentIndex: action.payload.index,
        currentSong: action.payload.songs[action.payload.index] || null,
      };
    
    case 'PLAY':
      return { ...state, isPlaying: true };
    
    case 'PAUSE':
      return { ...state, isPlaying: false };
    
    case 'NEXT':
      const nextIndex = (state.currentIndex + 1) % state.queue.length;
      return {
        ...state,
        currentIndex: nextIndex,
        currentSong: state.queue[nextIndex] || null,
      };
    
    case 'PREVIOUS':
      const prevIndex = state.currentIndex === 0 ? state.queue.length - 1 : state.currentIndex - 1;
      return {
        ...state,
        currentIndex: prevIndex,
        currentSong: state.queue[prevIndex] || null,
      };
    
    case 'TOGGLE_SHUFFLE':
      return { ...state, shuffle: !state.shuffle };
    
    case 'SET_REPEAT':
      return { ...state, repeat: action.payload };
    
    case 'SET_POSITION':
      return { ...state, position: action.payload };
    
    case 'SET_DURATION':
      return { ...state, duration: action.payload };
    
    case 'ADD_TO_QUEUE':
      return { ...state, queue: [...state.queue, action.payload] };
    
    case 'REMOVE_FROM_QUEUE': {
      const newQueue = state.queue.filter((_, index) => index !== action.payload);
      let newIndex = state.currentIndex;
      if (action.payload < state.currentIndex) {
        newIndex -= 1;
      } else if (action.payload === state.currentIndex) {
        newIndex = Math.min(state.currentIndex, newQueue.length - 1);
      }
      return { 
        ...state, 
        queue: newQueue,
        currentIndex: newIndex,
        currentSong: newQueue[newIndex] || null
      };
    }
    
    case 'REORDER_QUEUE': {
      const reorderedQueue = [...state.queue];
      const [removed] = reorderedQueue.splice(action.payload.from, 1);
      reorderedQueue.splice(action.payload.to, 0, removed);
      
      let newIndex = state.currentIndex;
      if (state.currentIndex === action.payload.from) {
        newIndex = action.payload.to;
      } else if (state.currentIndex > action.payload.from && state.currentIndex <= action.payload.to) {
        newIndex -= 1;
      } else if (state.currentIndex < action.payload.from && state.currentIndex >= action.payload.to) {
        newIndex += 1;
      }
      
      return { 
        ...state, 
        queue: reorderedQueue,
        currentIndex: newIndex
      };
    }
    
    default:
      return state;
  }
}

interface PlayerContextType {
  state: PlayerState;
  playSong: (song: Song, queue?: Song[], index?: number) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (from: number, to: number) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, initialState);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
    });

    const loadInitialState = async () => {
      const [queue, currentIndex, shuffle, repeat] = await Promise.all([
        storageService.getQueue(),
        storageService.getCurrentIndex(),
        storageService.getShuffle(),
        storageService.getRepeat(),
      ]);

      if (queue.length > 0) {
        dispatch({ type: 'SET_QUEUE', payload: { songs: queue, index: currentIndex } });
      }
      if (shuffle) {
        dispatch({ type: 'TOGGLE_SHUFFLE' });
      }
      if (repeat !== 'off') {
        dispatch({ type: 'SET_REPEAT', payload: repeat });
      }
    };

    loadInitialState();
  }, []);

  useEffect(() => {
    if (state.queue.length > 0) {
      storageService.saveQueue(state.queue);
      storageService.saveCurrentIndex(state.currentIndex);
    }
  }, [state.queue, state.currentIndex]);

  useEffect(() => {
    storageService.saveShuffle(state.shuffle);
  }, [state.shuffle]);

  useEffect(() => {
    storageService.saveRepeat(state.repeat);
  }, [state.repeat]);

  const playSong = async (song: Song, queue?: Song[], index?: number) => {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      if (queue) {
        dispatch({ type: 'SET_QUEUE', payload: { songs: queue, index: index || 0 } });
      } else {
        dispatch({ type: 'SET_SONG', payload: song });
      }

      const downloadUrl = song.downloadUrl.find(d => d.quality === '160kbps')?.url ||
                         song.downloadUrl.find(d => d.quality === '320kbps')?.url ||
                         song.downloadUrl[song.downloadUrl.length - 1]?.url;

      if (!downloadUrl) {
        throw new Error('No download URL available');
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: downloadUrl },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      soundRef.current = sound;
      dispatch({ type: 'PLAY' });

      storageService.addRecentlyPlayed(song);
    } catch (error) {
      console.error('Error playing song:', error);
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      dispatch({ type: 'SET_POSITION', payload: status.positionMillis });
      dispatch({ type: 'SET_DURATION', payload: status.durationMillis || 0 });

      if (status.didJustFinish) {
        handleSongEnd();
      }
    }
  };

  const handleSongEnd = async () => {
    if (state.repeat === 'one') {
      await seekTo(0);
      await soundRef.current?.playAsync();
    } else if (state.repeat === 'all' || state.currentIndex < state.queue.length - 1) {
      await playNext();
    } else {
      dispatch({ type: 'PAUSE' });
    }
  };

  const togglePlayPause = async () => {
    if (!soundRef.current) return;

    if (state.isPlaying) {
      await soundRef.current.pauseAsync();
      dispatch({ type: 'PAUSE' });
    } else {
      await soundRef.current.playAsync();
      dispatch({ type: 'PLAY' });
    }
  };

  const playNext = async () => {
    dispatch({ type: 'NEXT' });
    if (state.queue[state.currentIndex + 1]) {
      await playSong(state.queue[state.currentIndex + 1]);
    }
  };

  const playPrevious = async () => {
    if (state.position > 3000) {
      await seekTo(0);
    } else {
      dispatch({ type: 'PREVIOUS' });
      const prevIndex = state.currentIndex === 0 ? state.queue.length - 1 : state.currentIndex - 1;
      if (state.queue[prevIndex]) {
        await playSong(state.queue[prevIndex]);
      }
    }
  };

  const seekTo = async (position: number) => {
    if (soundRef.current) {
      await soundRef.current.setPositionAsync(position);
    }
  };

  const toggleShuffle = () => {
    dispatch({ type: 'TOGGLE_SHUFFLE' });
  };

  const cycleRepeat = () => {
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(state.repeat);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    dispatch({ type: 'SET_REPEAT', payload: nextMode });
  };

  const addToQueue = (song: Song) => {
    dispatch({ type: 'ADD_TO_QUEUE', payload: song });
  };

  const removeFromQueue = (index: number) => {
    dispatch({ type: 'REMOVE_FROM_QUEUE', payload: index });
  };

  const reorderQueue = (from: number, to: number) => {
    dispatch({ type: 'REORDER_QUEUE', payload: { from, to } });
  };

  return (
    <PlayerContext.Provider
      value={{
        state,
        playSong,
        togglePlayPause,
        playNext,
        playPrevious,
        seekTo,
        toggleShuffle,
        cycleRepeat,
        addToQueue,
        removeFromQueue,
        reorderQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within PlayerProvider');
  }
  return context;
}

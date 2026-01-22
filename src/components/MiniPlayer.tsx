import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { navigationRef } from '../navigation/NavigationService';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { usePlayer } from '../context/PlayerContext';

export default function MiniPlayer() {
  const { state, togglePlayPause, playNext } = usePlayer();

  if (!state.currentSong) {
    return null;
  }

  const getImage = (images: any[]) => {
    if (!images || images.length === 0) return '';
    const img = images[images.length - 1];
    return img.url || img.link || '';
  };

  const progress = state.duration > 0 ? (state.position / state.duration) * 100 : 0;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.touchable}
        onPress={() => {
          if (navigationRef.isReady()) {
            navigationRef.navigate('Player' as never);
          }
        }}
        activeOpacity={0.9}
      >
        <View style={styles.progressBar}>
          <View style={[styles.progressLine, { width: `${progress}%` }]} />
        </View>

        <View style={styles.content}>
          <View style={styles.leftSection}>
            <Image
              source={{ uri: getImage(state.currentSong.image) }}
              style={styles.albumArt}
            />
            <View style={styles.songInfo}>
              <Text style={styles.songTitle} numberOfLines={1}>
                {state.currentSong.name}
              </Text>
              <Text style={styles.artistName} numberOfLines={1}>
                {state.currentSong.primaryArtists}
              </Text>
            </View>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                togglePlayPause();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={state.isPlaying ? 'pause' : 'play'}
                size={28}
                color={COLORS.text.primary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                playNext();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="play-skip-forward" size={24} color={COLORS.text.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    zIndex: 1000,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  touchable: {
    width: '100%',
  },
  progressBar: {
    height: 2,
    backgroundColor: COLORS.border,
    width: '100%',
  },
  progressLine: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  albumArt: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.md,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 2,
  },
  artistName: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
});

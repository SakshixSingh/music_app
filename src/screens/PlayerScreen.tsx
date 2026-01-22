import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { usePlayer } from '../context/PlayerContext';
import { Song } from '../types';

const { width } = Dimensions.get('window');

export default function PlayerScreen() {
  const navigation = useNavigation();
  const { state, togglePlayPause, playNext, playPrevious, seekTo, removeFromQueue, reorderQueue, playSong } = usePlayer();

  if (!state.currentSong) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
            <Ionicons name="arrow-back" size={28} color={COLORS.text.primary} />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No song playing</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formatTime = (millis: number) => {
    const minutes = Math.floor(millis / 60000);
    const seconds = Math.floor((millis % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleSeek = (value: number) => {
    seekTo(value);
  };

  const getImage = (images: any[]) => {
    if (!images || images.length === 0) return 'https://via.placeholder.com/500';
    const img = images[images.length - 1];
    return img.url || img.link || 'https://via.placeholder.com/500';
  };

  const renderQueueItem = (song: Song, index: number) => (
    <View key={`${song.id}-${index}`} style={[styles.queueItem, state.currentIndex === index && styles.activeQueueItem]}>
      <TouchableOpacity 
        style={styles.queueItemContent}
        onPress={() => playSong(song, state.queue, index)}
      >
        <Image source={{ uri: getImage(song.image) }} style={styles.queueImage} />
        <View style={styles.queueInfo}>
          <Text style={[styles.queueTitle, state.currentIndex === index && styles.activeQueueText]} numberOfLines={1}>
            {song.name}
          </Text>
          <Text style={styles.queueArtist} numberOfLines={1}>
            {song.primaryArtists}
          </Text>
        </View>
      </TouchableOpacity>
      
      <View style={styles.queueActions}>
        {index > 0 && (
          <TouchableOpacity onPress={() => reorderQueue(index, index - 1)}>
            <Ionicons name="chevron-up" size={20} color={COLORS.text.secondary} />
          </TouchableOpacity>
        )}
        {index < state.queue.length - 1 && (
          <TouchableOpacity onPress={() => reorderQueue(index, index + 1)}>
            <Ionicons name="chevron-down" size={20} color={COLORS.text.secondary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => removeFromQueue(index)} style={styles.removeButton}>
          <MaterialIcons name="delete-outline" size={20} color="#FF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={28} color={COLORS.text.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="ellipsis-horizontal-circle-outline" size={28} color={COLORS.text.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.albumArtContainer}>
        <Image
          source={{ uri: getImage(state.currentSong.image) }}
          style={styles.albumArt}
        />
      </View>

      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>
          {state.currentSong.name}
        </Text>
        <Text style={styles.artistName} numberOfLines={1}>
          {state.currentSong.primaryArtists}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={state.duration}
          value={state.position}
          onSlidingComplete={handleSeek}
          minimumTrackTintColor="#FF8C31"
          maximumTrackTintColor="#F2F2F2"
          thumbTintColor="#FF8C31"
        />
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(state.position)}</Text>
          <Text style={styles.timeText}>{formatTime(state.duration)}</Text>
        </View>
      </View>

      <View style={styles.mainControlsRow}>
        <TouchableOpacity onPress={playPrevious} style={styles.sideControl}>
          <MaterialCommunityIcons name="skip-previous" size={40} color={COLORS.black} />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => seekTo(Math.max(0, state.position - 10000))} style={styles.sideControl}>
          <MaterialCommunityIcons name="history" size={32} color={COLORS.black} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.playButton} onPress={togglePlayPause} activeOpacity={0.8}>
          <View style={styles.playButtonInner}>
            <Ionicons
              name={state.isPlaying ? 'pause' : 'play'}
              size={48}
              color={COLORS.white}
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => seekTo(Math.min(state.duration, state.position + 10000))} style={styles.sideControl}>
          <MaterialCommunityIcons name="update" size={32} color={COLORS.black} />
        </TouchableOpacity>

        <TouchableOpacity onPress={playNext} style={styles.sideControl}>
          <MaterialCommunityIcons name="skip-next" size={40} color={COLORS.black} />
        </TouchableOpacity>
      </View>

      <View style={styles.lyricsSection}>
        <Ionicons name="chevron-up" size={20} color={COLORS.black} />
        <Text style={styles.lyricsText}>Queue</Text>
      </View>

      <View style={styles.queueSection}>
        <View style={styles.queueHeader}>
          <Text style={styles.queueHeaderTitle}>Queue</Text>
          <Text style={styles.queueCount}>{state.queue.length} songs</Text>
        </View>
        {state.queue.map((song, index) => renderQueueItem(song, index))}
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  iconButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text.secondary,
  },
  albumArtContainer: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    marginTop: 10,
  },
  albumArt: {
    width: width - SPACING.xl * 2,
    height: width - SPACING.xl * 2,
    borderRadius: 40,
  },
  songInfo: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
  songTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
  },
  artistName: {
    fontSize: 16,
    color: COLORS.text.secondary,
    fontWeight: '500',
    marginTop: 4,
  },
  progressContainer: {
    paddingHorizontal: SPACING.xl,
    marginTop: 30,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    marginTop: -5,
  },
  timeText: {
    fontSize: 14,
    color: COLORS.black,
    fontWeight: '500',
  },
  mainControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    marginTop: 20,
  },
  sideControl: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#FF8A00',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF8A00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  playButtonInner: {
    paddingLeft: 4,
  },
  secondaryControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl + 20,
    marginTop: SPACING.xl,
  },
  secondaryButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lyricsSection: {
    marginTop: 'auto',
    alignItems: 'center',
    paddingBottom: 20,
  },
  lyricsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  queueSection: {
    marginTop: 40,
    paddingHorizontal: SPACING.xl,
  },
  queueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: SPACING.md,
  },
  queueHeaderTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  queueCount: {
    fontSize: 14,
    color: COLORS.text.secondary,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  activeQueueItem: {
    backgroundColor: '#FFF5EB',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.sm,
    marginHorizontal: -SPACING.sm,
    borderBottomWidth: 0,
  },
  queueItemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  queueImage: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.sm,
  },
  queueInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  queueTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  activeQueueText: {
    color: COLORS.primary,
  },
  queueArtist: {
    fontSize: 13,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  queueActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  removeButton: {
    marginLeft: SPACING.xs,
  },
});

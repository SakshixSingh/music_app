import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  TouchableWithoutFeedback,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { Song } from '../types';
import { usePlayer } from '../context/PlayerContext';

interface SongOptionsBottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  song: Song | null;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function SongOptionsBottomSheet({
  isVisible,
  onClose,
  song,
}: SongOptionsBottomSheetProps) {
  const { addToQueue, playSong } = usePlayer();

  if (!song) return null;

  const getImage = (images: any[]) => {
    if (!images || images.length === 0) return 'https://via.placeholder.com/150';
    const img = images[images.length - 1];
    return img.url || img.link || 'https://via.placeholder.com/150';
  };

  const OptionItem = ({
    icon,
    label,
    onPress,
  }: {
    icon: string;
    label: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity 
      style={styles.optionItem} 
      onPress={() => {
        onPress();
        onClose();
      }}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={icon as any} size={24} color={COLORS.black} />
      </View>
      <Text style={styles.optionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sheet}>
              <View style={styles.dragHandle} />
              
              <View style={styles.header}>
                <Image
                  source={{ uri: getImage(song.image) }}
                  style={styles.songImage}
                />
                <View style={styles.songInfo}>
                  <Text style={styles.songTitle} numberOfLines={1}>{song.name}</Text>
                  <Text style={styles.songArtist} numberOfLines={1}>{song.primaryArtists}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.optionsContainer}>
                <OptionItem
                  icon="play-outline"
                  label="Play Now"
                  onPress={() => playSong(song)}
                />
                <OptionItem
                  icon="list-outline"
                  label="Add to Queue"
                  onPress={() => addToQueue(song)}
                />
                <OptionItem
                  icon="heart-outline"
                  label="Add to Favorites"
                  onPress={() => {}}
                />
                <OptionItem
                  icon="share-outline"
                  label="Share"
                  onPress={() => {}}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingBottom: 40,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  songImage: {
    width: 60,
    height: 60,
    borderRadius: BORDER_RADIUS.sm,
  },
  songInfo: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  songTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  songArtist: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginHorizontal: SPACING.lg,
  },
  optionsContainer: {
    paddingTop: SPACING.md,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  iconContainer: {
    width: 32,
    alignItems: 'center',
  },
  optionLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.black,
    marginLeft: SPACING.md,
    fontWeight: '500',
  },
});

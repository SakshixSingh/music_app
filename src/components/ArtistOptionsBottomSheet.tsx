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
import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { Artist } from '../types';

interface ArtistOptionsBottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  artist: Artist | null;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function ArtistOptionsBottomSheet({
  isVisible,
  onClose,
  artist,
}: ArtistOptionsBottomSheetProps) {
  if (!artist) return null;

  const getImage = (images: any[]) => {
    if (!images || images.length === 0) return 'https://via.placeholder.com/150';
    const img = images[images.length - 1];
    return img.url || img.link || 'https://via.placeholder.com/150';
  };

  const OptionItem = ({
    icon,
    label,
    iconType = 'ionicons',
  }: {
    icon: string;
    label: string;
    iconType?: 'ionicons' | 'feather' | 'material';
  }) => (
    <TouchableOpacity style={styles.optionItem} onPress={onClose}>
      <View style={styles.iconContainer}>
        {iconType === 'ionicons' && (
          <Ionicons name={icon as any} size={24} color={COLORS.black} />
        )}
        {iconType === 'feather' && (
          <Feather name={icon as any} size={22} color={COLORS.black} />
        )}
        {iconType === 'material' && (
          <MaterialCommunityIcons name={icon as any} size={24} color={COLORS.black} />
        )}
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
                  source={{ uri: getImage(artist.image || []) }}
                  style={styles.artistImage}
                />
                <View style={styles.artistInfo}>
                  <Text style={styles.artistName} numberOfLines={1}>{artist.name}</Text>
                  <Text style={styles.artistMeta} numberOfLines={1}>
                    {artist.type === 'artist' ? '1 Album | 20 Songs' : (artist.followerCount || '1M followers')}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.optionsContainer}>
                <OptionItem
                  icon="play-circle-outline"
                  label="Play"
                />
                <OptionItem
                  icon="play-skip-forward-outline"
                  label="Play Next"
                />
                <OptionItem
                  icon="file-tray-full-outline"
                  label="Add to Playing Queue"
                />
                <OptionItem
                  icon="add-circle-outline"
                  label="Add to Playlist"
                />
                <OptionItem
                  icon="share-outline"
                  label="Share"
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
  artistImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  artistInfo: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  artistName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  artistMeta: {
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

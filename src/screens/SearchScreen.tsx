import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { Song, Artist, Album, Playlist } from '../types';
import { musicApi } from '../services/api';
import { storageService } from '../services/storage';
import { usePlayer } from '../context/PlayerContext';
import SongOptionsBottomSheet from '../components/SongOptionsBottomSheet';

type SearchTab = 'Songs' | 'Artists' | 'Albums' | 'Playlists';

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('Songs');
  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isSongSheetVisible, setSongSheetVisible] = useState(false);
  const { playSong } = usePlayer();

  useEffect(() => {
    loadRecentSearches();
  }, []);

  const loadRecentSearches = async () => {
    const searches = await storageService.getRecentSearches();
    setRecentSearches(searches);
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSongs([]);
      setArtists([]);
      setAlbums([]);
      setPlaylists([]);
      return;
    }

    setLoading(true);
    try {
      const [songsResult, artistsResult, albumsResult, playlistsResult] = await Promise.all([
        musicApi.searchSongs(query),
        musicApi.searchArtists(query),
        musicApi.searchAlbums(query),
        musicApi.searchPlaylists(query),
      ]);

      setSongs(songsResult.results);
      setArtists(artistsResult.results);
      setAlbums(albumsResult.results);
      setPlaylists(playlistsResult.results);

      await storageService.saveRecentSearch(query);
      await loadRecentSearches();
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecentSearchPress = (query: string) => {
    setSearchQuery(query);
    handleSearch(query);
  };

  const handleRemoveRecentSearch = async (query: string) => {
    await storageService.removeRecentSearch(query);
    await loadRecentSearches();
  };

  const handleClearAll = async () => {
    await storageService.clearRecentSearches();
    setRecentSearches([]);
  };

  const handleSongPress = (song: Song, index: number) => {
    playSong(song, songs, index);
  };

  const getImage = (images: any[]) => {
    if (!images || images.length === 0) return 'https://via.placeholder.com/150';
    const img = images[images.length - 1];
    return img.url || img.link || 'https://via.placeholder.com/150';
  };

  const renderSongItem = ({ item, index }: { item: Song; index: number }) => (
    <TouchableOpacity
      style={styles.songItem}
      onPress={() => handleSongPress(item, index)}
    >
      <Image
        source={{ uri: getImage(item.image) }}
        style={styles.songImage}
      />
      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.songArtist} numberOfLines={1}>
          {item.primaryArtists}
        </Text>
      </View>
      <TouchableOpacity style={styles.playButton} onPress={() => handleSongPress(item, index)}>
        <Ionicons name="play-circle" size={40} color={COLORS.primary} />
      </TouchableOpacity>
      <TouchableOpacity 
        style={styles.moreButton}
        onPress={() => {
          setSelectedSong(item);
          setSongSheetVisible(true);
        }}
      >
        <Ionicons name="ellipsis-vertical" size={20} color={COLORS.text.secondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderArtistItem = ({ item }: { item: Artist }) => (
    <TouchableOpacity style={styles.artistItem}>
      <Image
        source={{ uri: getImage(item.image || []) }}
        style={styles.artistImage}
      />
      <View style={styles.artistInfo}>
        <Text style={styles.artistName} numberOfLines={1}>
          {item.name}
        </Text>
        {item.followerCount && (
          <Text style={styles.artistFollowers} numberOfLines={1}>
            {item.followerCount} followers
          </Text>
        )}
      </View>
      <TouchableOpacity style={styles.moreButton}>
        <Ionicons name="ellipsis-vertical" size={20} color={COLORS.text.secondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderAlbumItem = ({ item }: { item: Album }) => (
    <TouchableOpacity style={styles.albumItem}>
      <Image
        source={{ uri: getImage(item.image || []) }}
        style={styles.albumImage}
      />
      <View style={styles.albumInfo}>
        <Text style={styles.albumTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.albumSubtitle} numberOfLines={1}>
          {item.year} • {item.songCount} songs
        </Text>
      </View>
      <TouchableOpacity style={styles.moreButton}>
        <Ionicons name="ellipsis-vertical" size={20} color={COLORS.text.secondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderPlaylistItem = ({ item }: { item: Playlist }) => (
    <TouchableOpacity style={styles.playlistItem}>
      <Image
        source={{ uri: getImage(item.image || []) }}
        style={styles.playlistImage}
      />
      <View style={styles.playlistInfo}>
        <Text style={styles.playlistTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.playlistSubtitle} numberOfLines={1}>
          {item.songCount} songs
        </Text>
      </View>
      <TouchableOpacity style={styles.moreButton}>
        <Ionicons name="ellipsis-vertical" size={20} color={COLORS.text.secondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderRecentSearch = ({ item }: { item: string }) => (
    <View style={styles.recentSearchItem}>
      <TouchableOpacity
        style={styles.recentSearchLeft}
        onPress={() => handleRecentSearchPress(item)}
      >
        <Text style={styles.recentSearchText}>{item}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => handleRemoveRecentSearch(item)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="close" size={20} color={COLORS.text.secondary} />
      </TouchableOpacity>
    </View>
  );

  const hasResults = songs.length > 0 || artists.length > 0 || albums.length > 0 || playlists.length > 0;

  const getCurrentData = () => {
    switch (activeTab) {
      case 'Songs': return songs;
      case 'Artists': return artists;
      case 'Albums': return albums;
      case 'Playlists': return playlists;
      default: return [];
    }
  };

  const getCurrentRenderer = () => {
    switch (activeTab) {
      case 'Songs': return renderSongItem;
      case 'Artists': return renderArtistItem;
      case 'Albums': return renderAlbumItem;
      case 'Playlists': return renderPlaylistItem;
      default: return renderSongItem;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search songs, artists, albums..."
            placeholderTextColor={COLORS.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => handleSearch(searchQuery)}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => {
              setSearchQuery('');
              setSongs([]);
              setArtists([]);
              setAlbums([]);
              setPlaylists([]);
            }}>
              <Ionicons name="close-circle" size={20} color={COLORS.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {hasResults && (
        <View style={styles.tabs}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(['Songs', 'Artists', 'Albums', 'Playlists'] as SearchTab[]).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.activeTab]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : hasResults ? (
        <FlatList
          data={getCurrentData()}
          renderItem={getCurrentRenderer() as any}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={styles.listContent}
        />
      ) : searchQuery.length > 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={64} color={COLORS.text.tertiary} />
          <Text style={styles.emptyText}>No results found</Text>
          <Text style={styles.emptySubtext}>Try searching for something else</Text>
        </View>
      ) : (
        <View style={styles.recentSearchesContainer}>
          {recentSearches.length > 0 && (
            <>
              <View style={styles.recentHeader}>
                <Text style={styles.recentTitle}>Recent Searches</Text>
                <TouchableOpacity onPress={handleClearAll}>
                  <Text style={styles.clearAll}>Clear All</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                data={recentSearches}
                renderItem={renderRecentSearch}
                keyExtractor={(item, index) => `${item}-${index}`}
              />
            </>
          )}
        </View>
      )}

      <SongOptionsBottomSheet
        isVisible={isSongSheetVisible}
        onClose={() => setSongSheetVisible(false)}
        song={selectedSong}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: 50,
    paddingBottom: SPACING.sm,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    paddingVertical: SPACING.xs,
  },
  tabs: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  tab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginRight: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  listContent: {
    paddingBottom: SPACING.xl,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  songImage: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.sm,
  },
  songInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  songTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 4,
  },
  songArtist: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  playButton: {
    marginRight: SPACING.xs,
  },
  moreButton: {
    padding: SPACING.xs,
  },
  artistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  artistImage: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.full,
  },
  artistInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  artistName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 4,
  },
  artistFollowers: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  albumItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  albumImage: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.sm,
  },
  albumInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  albumTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 4,
  },
  albumSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  playlistImage: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.sm,
  },
  playlistInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  playlistTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 4,
  },
  playlistSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  recentSearchesContainer: {
    flex: 1,
    paddingTop: SPACING.md,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  recentTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  clearAll: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  recentSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  recentSearchLeft: {
    flex: 1,
  },
  recentSearchText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
  },
});

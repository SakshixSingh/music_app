import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { Song, Artist, Album } from '../types';
import { musicApi } from '../services/api';
import { storageService } from '../services/storage';
import { usePlayer } from '../context/PlayerContext';
import ArtistOptionsBottomSheet from '../components/ArtistOptionsBottomSheet';
import SongOptionsBottomSheet from '../components/SongOptionsBottomSheet';

type Tab = 'Suggested' | 'Songs' | 'Artists' | 'Albums';

const LIMIT = 20;

const getImage = (imageInput: any) => {
  if (!imageInput) return 'https://via.placeholder.com/150';
  if (typeof imageInput === 'string') return imageInput;
  if (Array.isArray(imageInput) && imageInput.length > 0) {
    const img = imageInput[imageInput.length - 1];
    return img.url || img.link || 'https://via.placeholder.com/150';
  }
  return 'https://via.placeholder.com/150';
};

const SongItem = memo(({ item, onPress, onMorePress }: { item: Song; onPress: () => void; onMorePress: () => void }) => (
  <TouchableOpacity style={styles.songItem} onPress={onPress}>
    <Image source={{ uri: getImage(item.image) }} style={styles.songImage} />
    <View style={styles.songInfo}>
      <Text style={styles.songTitle} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.songArtist} numberOfLines={1}>
        {item.primaryArtists} | {Math.floor(parseInt(item.duration || '0') / 60)}:{(parseInt(item.duration || '0') % 60).toString().padStart(2, '0')} mins
      </Text>
    </View>
    <TouchableOpacity style={styles.playButton} onPress={onPress}>
      <Ionicons name="play-circle" size={40} color={COLORS.primary} />
    </TouchableOpacity>
    <TouchableOpacity style={styles.moreButton} onPress={onMorePress}>
      <Ionicons name="ellipsis-vertical" size={20} color={COLORS.text.secondary} />
    </TouchableOpacity>
  </TouchableOpacity>
));

const ArtistItem = memo(({ item, onMorePress }: { item: Artist; onMorePress: () => void }) => (
  <TouchableOpacity style={styles.artistItem} onPress={onMorePress}>
    <Image source={{ uri: getImage(item.image || []) }} style={styles.artistImage} />
    <View style={styles.artistInfo}>
      <Text style={styles.artistName} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.artistMeta} numberOfLines={1}>{item.followerCount || '1M'} followers</Text>
    </View>
    <TouchableOpacity style={styles.moreButton} onPress={onMorePress}>
      <Ionicons name="ellipsis-vertical" size={20} color={COLORS.text.secondary} />
    </TouchableOpacity>
  </TouchableOpacity>
));

const AlbumItem = memo(({ item }: { item: Album }) => (
  <TouchableOpacity style={styles.albumItem}>
    <Image source={{ uri: getImage(item.image || []) }} style={styles.albumImage} />
    <View style={styles.albumInfo}>
      <Text style={styles.albumTitle} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.albumMeta} numberOfLines={1}>
        {item.artists?.primary?.[0]?.name || 'Various'} | {item.year}
      </Text>
      <Text style={styles.albumSongs} numberOfLines={1}>{item.songCount} songs</Text>
    </View>
    <TouchableOpacity style={styles.albumMoreButton}>
      <Ionicons name="ellipsis-vertical" size={20} color={COLORS.text.secondary} />
    </TouchableOpacity>
  </TouchableOpacity>
));

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('Suggested');
  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalResults, setTotalResults] = useState(0);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isArtistSheetVisible, setArtistSheetVisible] = useState(false);
  const [isSongSheetVisible, setSongSheetVisible] = useState(false);
  
  const { playSong } = usePlayer();

  const loadData = useCallback(async (pageNum: number, isInitial: boolean = false) => {
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {
      if (isInitial) {
        const recent = await storageService.getRecentlyPlayed();
        setRecentlyPlayed(recent);
      }

      let response: any = { results: [], total: 0 };
      
      if (activeTab === 'Songs') {
        response = await musicApi.searchSongs('trending', pageNum, LIMIT);
        setSongs(prev => {
          const currentPrev = prev || [];
          if (isInitial) return response.results;
          const existingIds = new Set(currentPrev.map(s => s.id));
          const filtered = response.results.filter((s: any) => !existingIds.has(s.id));
          return [...currentPrev, ...filtered];
        });
      } else if (activeTab === 'Suggested') {
        const [songsRes, artistsRes] = await Promise.all([
          musicApi.searchSongs('arijit singh', 1, 10),
          musicApi.searchArtists('top artists', 1, 10),
        ]);
        setSongs(songsRes.results);
        setArtists(artistsRes.results);
        setHasMore(false);
        return;
      } else if (activeTab === 'Artists') {
        response = await musicApi.searchArtists('popular', pageNum, LIMIT);
        setArtists(prev => {
          const currentPrev = prev || [];
          if (isInitial) return response.results;
          const existingIds = new Set(currentPrev.map(a => a.id));
          const filtered = response.results.filter((a: any) => !existingIds.has(a.id));
          return [...currentPrev, ...filtered];
        });
      } else if (activeTab === 'Albums') {
        response = await musicApi.searchAlbums('trending', pageNum, LIMIT);
        setAlbums(prev => {
          const currentPrev = prev || [];
          if (isInitial) return response.results;
          const existingIds = new Set(currentPrev.map(a => a.id));
          const filtered = response.results.filter((a: any) => !existingIds.has(a.id));
          return [...currentPrev, ...filtered];
        });
      }

      const currentCount = (activeTab === 'Songs' ? songs : activeTab === 'Artists' ? artists : albums).length;
      if (response.results.length < LIMIT || currentCount + response.results.length >= response.total) {
        setHasMore(false);
      }
      setTotalResults(response.total || 0);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [activeTab, songs, artists, albums]);

  useEffect(() => {
    setSongs([]);
    setArtists([]);
    setAlbums([]);
    setPage(1);
    setHasMore(true);
    loadData(1, true);
  }, [activeTab]);

  const handleLoadMore = () => {
    if (!loading && !loadingMore && hasMore && activeTab !== 'Suggested') {
      const nextPage = page + 1;
      setPage(nextPage);
      loadData(nextPage);
    }
  };

  const handleSongPress = (song: Song, index: number) => {
    playSong(song, songs, index);
  };

  const renderItem = useCallback(({ item, index }: { item: any; index: number }) => {
    if (activeTab === 'Songs') {
      return (
        <SongItem 
          item={item} 
          onPress={() => handleSongPress(item, index)} 
          onMorePress={() => {
            setSelectedSong(item);
            setSongSheetVisible(true);
          }} 
        />
      );
    }
    if (activeTab === 'Artists') {
      return (
        <ArtistItem 
          item={item} 
          onMorePress={() => {
            setSelectedArtist(item);
            setArtistSheetVisible(true);
          }}
        />
      );
    }
    if (activeTab === 'Albums') {
      return <AlbumItem item={item} />;
    }
    return null;
  }, [activeTab, songs]);

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={COLORS.primary} />
      </View>
    );
  };

  const renderSuggestedContent = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {recentlyPlayed.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recently Played</Text>
            <TouchableOpacity onPress={() => setActiveTab('Songs')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {recentlyPlayed.slice(0, 5).map((song) => (
              <TouchableOpacity
                key={song.id}
                style={styles.recentItem}
                onPress={() => playSong(song)}
              >
                <Image
                  source={{ uri: getImage(song.image) }}
                  style={styles.recentImage}
                />
                <Text style={styles.recentTitle} numberOfLines={2}>
                  {song.name}
                </Text>
                <Text style={styles.recentArtist} numberOfLines={1}>
                  {song.primaryArtists}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Artists</Text>
          <TouchableOpacity onPress={() => setActiveTab('Artists')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {artists.slice(0, 10).map((artist) => (
            <TouchableOpacity 
              key={artist.id} 
              style={styles.artistCircleItem}
              onPress={() => {
                setSelectedArtist(artist);
                setArtistSheetVisible(true);
              }}
            >
              <Image
                source={{ uri: getImage(artist.image || []) }}
                style={styles.artistCircleImage}
              />
              <Text style={styles.artistCircleName} numberOfLines={1}>
                {artist.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Most Played</Text>
          <TouchableOpacity onPress={() => setActiveTab('Songs')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {songs.slice(0, 10).map((song) => (
            <TouchableOpacity
              key={song.id}
              style={styles.recentItem}
              onPress={() => playSong(song, songs)}
            >
              <Image
                source={{ uri: getImage(song.image) }}
                style={styles.recentImage}
              />
              <Text style={styles.recentTitle} numberOfLines={2}>
                {song.name}
              </Text>
              <Text style={styles.recentArtist} numberOfLines={1}>
                {song.primaryArtists}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <View style={{ height: 100 }} />
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="musical-notes" size={24} color={COLORS.primary} />
          <Text style={styles.headerTitle}>Mume</Text>
        </View>
        <TouchableOpacity>
          <Ionicons name="search" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(['Suggested', 'Songs', 'Artists', 'Albums'] as Tab[]).map((tab) => (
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

      <View style={styles.content}>
        {activeTab === 'Suggested' ? (
          renderSuggestedContent()
        ) : (
          <View style={{ flex: 1 }}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {activeTab === 'Songs' ? `${totalResults} songs` : activeTab === 'Artists' ? `${totalResults} artists` : `${totalResults} albums`}
              </Text>
              <TouchableOpacity>
                <Text style={styles.sortText}>
                  {activeTab === 'Songs' ? 'Ascending ↑' : activeTab === 'Artists' ? 'Date Added ↑' : 'Date Modified ↑'}
                </Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
            ) : (
              <FlatList
                data={activeTab === 'Songs' ? songs : activeTab === 'Artists' ? artists : albums}
                renderItem={renderItem}
                keyExtractor={(item: any) => item.id}
                numColumns={activeTab === 'Albums' ? 2 : 1}
                key={activeTab}
                columnWrapperStyle={activeTab === 'Albums' ? styles.albumRow : null}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                contentContainerStyle={{ paddingBottom: 100 }}
              />
            )}
          </View>
        )}
      </View>

      <ArtistOptionsBottomSheet
        isVisible={isArtistSheetVisible}
        onClose={() => setArtistSheetVisible(false)}
        artist={selectedArtist}
      />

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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: 50,
    paddingBottom: SPACING.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  tabs: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.md,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginVertical: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  seeAll: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  sortText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  recentItem: {
    width: 120,
    marginLeft: SPACING.md,
  },
  recentImage: {
    width: 120,
    height: 120,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  recentTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 2,
  },
  recentArtist: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
  artistCircleItem: {
    alignItems: 'center',
    marginLeft: SPACING.md,
    width: 80,
  },
  artistCircleImage: {
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.sm,
  },
  artistCircleName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text.primary,
    textAlign: 'center',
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
    marginRight: SPACING.sm,
  },
  moreButton: {
    padding: SPACING.sm,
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
  artistMeta: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  albumRow: {
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  albumItem: {
    width: '48%',
  },
  albumImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  albumInfo: {
    marginBottom: SPACING.xs,
  },
  albumTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 2,
  },
  albumMeta: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    marginBottom: 2,
  },
  albumSongs: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
  albumMoreButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    padding: SPACING.xs,
  },
  loader: {
    marginTop: SPACING.xl,
  },
  footerLoader: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
});

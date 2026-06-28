import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { searchItems, searchScenes, Item, Scene } from '../db/database';

type SearchResult = { type: 'item' | 'scene'; data: Item | Scene };

export default function SearchScreen({ navigation }: any) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);

  async function handleSearch(text: string) {
    setQuery(text);
    if (!text.trim()) {
      setResults([]);
      return;
    }
    const [items, scenes] = await Promise.all([
      searchItems(text.trim()),
      searchScenes(text.trim()),
    ]);
    const combined: SearchResult[] = [
      ...scenes.map((s) => ({ type: 'scene' as const, data: s })),
      ...items.map((i) => ({ type: 'item' as const, data: i })),
    ];
    setResults(combined);
  }

  function renderItem({ item }: { item: SearchResult }) {
    if (item.type === 'scene') {
      const scene = item.data as Scene;
      return (
        <TouchableOpacity
          style={styles.resultCard}
          onPress={() => navigation.navigate('ItemDetail', { sceneId: scene.id })}
        >
          <View style={styles.resultIcon}>
            <Text>🏠</Text>
          </View>
          <View style={styles.resultInfo}>
            <Text style={styles.resultName}>{scene.name}</Text>
            <Text style={styles.resultType}>场景 · {scene.item_count ?? 0} 个物品</Text>
          </View>
        </TouchableOpacity>
      );
    }

    const itemData = item.data as Item;
    return (
      <TouchableOpacity
        style={styles.resultCard}
        onPress={() => navigation.navigate('ItemDetail', { itemId: itemData.id })}
      >
        {itemData.photo ? (
          <Image source={{ uri: itemData.photo }} style={styles.resultImage} />
        ) : (
          <View style={styles.resultIcon}>
            <Text>📦</Text>
          </View>
        )}
        <View style={styles.resultInfo}>
          <Text style={styles.resultName}>{itemData.name}</Text>
          <Text style={styles.resultType}>物品 · {itemData.scene_name || '未知场景'}</Text>
          {itemData.location_note ? (
            <Text style={styles.resultLocation} numberOfLines={1}>📍 {itemData.location_note}</Text>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={handleSearch}
          placeholder="搜索物品名称、描述、位置..."
          placeholderTextColor="#9ca3af"
          autoFocus
          clearButtonMode="while-editing"
        />
      </View>

      {query.trim() && results.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyText}>没有找到相关内容</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item, index) => `${item.type}-${index}`}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  searchBar: { padding: 16, paddingBottom: 8, backgroundColor: '#fff' },
  searchInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#1f2937',
  },
  list: { padding: 16 },
  resultCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    padding: 12,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  resultImage: { width: 50, height: 50, borderRadius: 8, resizeMode: 'cover' },
  resultIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultInfo: { flex: 1, marginLeft: 12 },
  resultName: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  resultType: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  resultLocation: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 50, marginBottom: 16 },
  emptyText: { fontSize: 16, color: '#6b7280' },
});

import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getScenes, Scene } from '../db/database';

export default function HomeScreen({ navigation }: any) {
  const [scenes, setScenes] = useState<Scene[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadScenes();
    }, [])
  );

  async function loadScenes() {
    const data = await getScenes();
    setScenes(data);
  }

  function renderScene({ item }: { item: Scene }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('SceneDetail', { sceneId: item.id })}
      >
        {item.photo ? (
          <Image source={{ uri: item.photo }} style={styles.cardImage} />
        ) : (
          <View style={styles.cardPlaceholder}>
            <Text style={styles.placeholderText}>📷</Text>
          </View>
        )}
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubtitle}>{item.item_count ?? 0} 个物品</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {scenes.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyText}>还没有场景</Text>
          <Text style={styles.emptyHint}>点击右下角 + 创建第一个场景</Text>
        </View>
      ) : (
        <FlatList
          data={scenes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderScene}
          contentContainerStyle={styles.list}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddScene')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  list: { padding: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardImage: { width: '100%', height: 160, resizeMode: 'cover' },
  cardPlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: { fontSize: 40 },
  cardBody: { padding: 14 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#1f2937' },
  cardSubtitle: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 60, marginBottom: 16 },
  emptyText: { fontSize: 18, color: '#6b7280', fontWeight: '600' },
  emptyHint: { fontSize: 14, color: '#9ca3af', marginTop: 8 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabText: { fontSize: 28, color: '#fff', marginTop: -2 },
});

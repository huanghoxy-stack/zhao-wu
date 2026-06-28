import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getItemsByScene, getSceneById, deleteScene, deleteItem, Scene, Item } from '../db/database';
import * as FileSystem from 'expo-file-system';

export default function SceneDetail({ navigation, route }: any) {
  const { sceneId } = route.params;
  const [scene, setScene] = useState<Scene | null>(null);
  const [items, setItems] = useState<Item[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [sceneId])
  );

  async function loadData() {
    const s = await getSceneById(sceneId);
    setScene(s);
    if (s) {
      navigation.setOptions({
        title: s.name,
        headerRight: () => (
          <TouchableOpacity
            onPress={() => navigation.navigate('EditScene', { sceneId: sceneId })}
            style={{ marginRight: 16 }}
          >
            <Text style={{ fontSize: 16, color: '#2563eb' }}>编辑</Text>
          </TouchableOpacity>
        ),
      });
    }
    const data = await getItemsByScene(sceneId);
    setItems(data);
  }

  async function handleDeleteScene() {
    Alert.alert('确认删除', `确定要删除场景"${scene?.name}"及其所有物品吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          await deleteScene(sceneId);
          navigation.goBack();
        },
      },
    ]);
  }

  async function handleDeleteItem(item: Item) {
    Alert.alert('确认删除', `确定要删除物品"${item.name}"吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          await deleteItem(item.id);
          loadData();
        },
      },
    ]);
  }

  function renderItem({ item }: { item: Item }) {
    return (
      <TouchableOpacity
        style={styles.itemCard}
        onPress={() => navigation.navigate('ItemDetail', { itemId: item.id })}
        onLongPress={() => handleDeleteItem(item)}
      >
        {item.photo ? (
          <Image source={{ uri: item.photo }} style={styles.itemImage} />
        ) : (
          <View style={styles.itemImagePlaceholder}>
            <Text>📦</Text>
          </View>
        )}
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          {item.location_note ? (
            <Text style={styles.itemLocation} numberOfLines={1}>📍 {item.location_note}</Text>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {scene?.description ? (
        <View style={styles.sceneInfo}>
          <Text style={styles.sceneDesc}>{scene.description}</Text>
        </View>
      ) : null}

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyText}>还没有物品</Text>
          <Text style={styles.emptyHint}>点击右下角 + 添加物品</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteScene}>
          <Text style={styles.deleteBtnText}>删除场景</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddItem', { sceneId: sceneId })}
        >
          <Text style={styles.addBtnText}>+ 添加物品</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  sceneInfo: { padding: 16, paddingBottom: 0 },
  sceneDesc: { fontSize: 15, color: '#6b7280', lineHeight: 22 },
  list: { padding: 16 },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  itemImage: { width: 80, height: 80, resizeMode: 'cover' },
  itemImagePlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: { flex: 1, padding: 12, justifyContent: 'center' },
  itemName: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  itemLocation: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 60, marginBottom: 16 },
  emptyText: { fontSize: 18, color: '#6b7280', fontWeight: '600' },
  emptyHint: { fontSize: 14, color: '#9ca3af', marginTop: 8 },
  bottomBar: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  deleteBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  deleteBtnText: { fontSize: 15, color: '#ef4444', fontWeight: '500' },
  addBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    alignItems: 'center',
  },
  addBtnText: { fontSize: 15, color: '#fff', fontWeight: '600' },
});

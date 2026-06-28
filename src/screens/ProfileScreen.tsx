import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getScenes, getDatabase, clearAllData } from '../db/database';

export default function ProfileScreen() {
  const [sceneCount, setSceneCount] = useState(0);
  const [itemCount, setItemCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  async function loadStats() {
    const scenes = await getScenes();
    setSceneCount(scenes.length);
    let totalItems = 0;
    for (const s of scenes) {
      totalItems += s.item_count ?? 0;
    }
    setItemCount(totalItems);
  }

  async function handleClearData() {
    Alert.alert('清空所有数据', '此操作不可撤销！将删除所有场景和物品数据。', [
      { text: '取消', style: 'cancel' },
      {
        text: '确认清空',
        style: 'destructive',
        onPress: async () => {
          await clearAllData();
          loadStats();
          Alert.alert('完成', '所有数据已清空');
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{sceneCount}</Text>
          <Text style={styles.statLabel}>场景</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{itemCount}</Text>
          <Text style={styles.statLabel}>物品</Text>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.menuItem} onPress={handleClearData}>
          <Text style={styles.menuItemTextDanger}>清空所有数据</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>找物 v1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 32, fontWeight: '700', color: '#2563eb' },
  statLabel: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  statDivider: { width: 1, backgroundColor: '#e5e7eb' },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  menuItemTextDanger: { fontSize: 16, color: '#ef4444' },
  version: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 13,
    marginTop: 30,
  },
});

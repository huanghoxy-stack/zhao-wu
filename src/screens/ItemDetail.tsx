import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getItemById, deleteItem, Item } from '../db/database';

export default function ItemDetail({ navigation, route }: any) {
  const { itemId } = route.params;
  const [item, setItem] = useState<Item | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadItem();
    }, [itemId])
  );

  async function loadItem() {
    const data = await getItemById(itemId);
    setItem(data);
    if (data) {
      navigation.setOptions({
        title: data.name,
        headerRight: () => (
          <TouchableOpacity
            onPress={() => navigation.navigate('EditItem', { itemId: itemId, sceneId: data.scene_id })}
            style={{ marginRight: 16 }}
          >
            <Text style={{ fontSize: 16, color: '#2563eb' }}>编辑</Text>
          </TouchableOpacity>
        ),
      });
    }
  }

  async function handleDelete() {
    Alert.alert('确认删除', `确定要删除物品"${item?.name}"吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          await deleteItem(itemId);
          navigation.goBack();
        },
      },
    ]);
  }

  if (!item) return null;

  return (
    <View style={styles.container}>
      {item.photo ? (
        <Image source={{ uri: item.photo }} style={styles.photo} />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Text style={styles.photoPlaceholderText}>📦</Text>
        </View>
      )}

      <View style={styles.info}>
        <View style={styles.field}>
          <Text style={styles.label}>物品名称</Text>
          <Text style={styles.value}>{item.name}</Text>
        </View>

        {item.scene_name && (
          <View style={styles.field}>
            <Text style={styles.label}>所属场景</Text>
            <Text style={styles.value}>🏠 {item.scene_name}</Text>
          </View>
        )}

        {item.location_note ? (
          <View style={styles.field}>
            <Text style={styles.label}>位置</Text>
            <Text style={styles.value}>📍 {item.location_note}</Text>
          </View>
        ) : null}

        {item.description ? (
          <View style={styles.field}>
            <Text style={styles.label}>描述</Text>
            <Text style={styles.value}>{item.description}</Text>
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>创建时间</Text>
          <Text style={styles.valueSmall}>{item.created_at}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>删除物品</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  photo: { width: '100%', height: 280, resizeMode: 'cover' },
  photoPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: { fontSize: 60 },
  info: { padding: 20 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, color: '#9ca3af', fontWeight: '500', marginBottom: 4 },
  value: { fontSize: 17, color: '#1f2937', lineHeight: 24 },
  valueSmall: { fontSize: 14, color: '#6b7280' },
  deleteBtn: {
    marginHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
    alignItems: 'center',
  },
  deleteBtnText: { fontSize: 15, color: '#ef4444', fontWeight: '500' },
});

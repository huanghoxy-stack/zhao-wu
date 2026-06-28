import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { addItem, updateItem, getItemById, getScenes, Scene, Item } from '../db/database';

export default function AddItem({ navigation, route }: any) {
  const { sceneId: defaultSceneId } = route.params || {};
  const editId = route.params?.itemId;
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [locationNote, setLocationNote] = useState('');
  const [selectedSceneId, setSelectedSceneId] = useState<number | null>(defaultSceneId || null);
  const [scenes, setScenes] = useState<Scene[]>([]);

  useEffect(() => {
    loadScenes();
    if (editId) {
      navigation.setOptions({ title: '编辑物品' });
      loadItem(editId);
    }
  }, [editId]);

  async function loadScenes() {
    const data = await getScenes();
    setScenes(data);
    if (!selectedSceneId && data.length > 0 && !editId) {
      setSelectedSceneId(data[0].id);
    }
  }

  async function loadItem(id: number) {
    const item = await getItemById(id);
    if (item) {
      setName(item.name);
      setDescription(item.description || '');
      setPhoto(item.photo);
      setLocationNote(item.location_note || '');
      setSelectedSceneId(item.scene_id);
    }
  }

  async function pickImage() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('提示', '需要相机权限来拍照');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  }

  async function pickFromLibrary() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('提示', '需要相册权限');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('提示', '请输入物品名称');
      return;
    }
    if (!selectedSceneId) {
      Alert.alert('提示', '请选择所属场景');
      return;
    }
    if (editId) {
      await updateItem(editId, selectedSceneId, name.trim(), description.trim(), photo, locationNote.trim());
    } else {
      await addItem(selectedSceneId, name.trim(), description.trim(), photo, locationNote.trim());
    }
    navigation.goBack();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.field}>
        <Text style={styles.label}>物品名称 *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="例如：充电器、钥匙、证件"
          placeholderTextColor="#9ca3af"
        />
      </View>

      {scenes.length > 1 && (
        <View style={styles.field}>
          <Text style={styles.label}>所属场景 *</Text>
          <View style={styles.sceneSelect}>
            {scenes.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.sceneOption, selectedSceneId === s.id && styles.sceneOptionActive]}
                onPress={() => setSelectedSceneId(s.id)}
              >
                <Text style={[styles.sceneOptionText, selectedSceneId === s.id && styles.sceneOptionTextActive]}>
                  {s.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <View style={styles.field}>
        <Text style={styles.label}>位置备注</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={locationNote}
          onChangeText={setLocationNote}
          placeholder="描述物品在哪，例如：沙发靠垫下面、书柜第二层左边"
          placeholderTextColor="#9ca3af"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>描述</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="物品描述（可选）"
          placeholderTextColor="#9ca3af"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>物品照片</Text>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photoPreview} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>📸</Text>
          </View>
        )}
        <View style={styles.photoButtons}>
          <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
            <Text style={styles.photoBtnText}>拍照</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.photoBtn} onPress={pickFromLibrary}>
            <Text style={styles.photoBtnText}>从相册选</Text>
          </TouchableOpacity>
          {photo && (
            <TouchableOpacity style={[styles.photoBtn, styles.photoBtnDanger]} onPress={() => setPhoto(null)}>
              <Text style={[styles.photoBtnText, { color: '#ef4444' }]}>删除</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>{editId ? '保存修改' : '添加物品'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  field: { marginBottom: 20 },
  label: { fontSize: 15, fontWeight: '600', color: '#374151', marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    color: '#1f2937',
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  sceneSelect: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sceneOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  sceneOptionActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  sceneOptionText: { fontSize: 14, color: '#374151' },
  sceneOptionTextActive: { color: '#fff' },
  photoPreview: { width: '100%', height: 200, borderRadius: 10, resizeMode: 'cover' },
  photoPlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#e5e7eb',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: { fontSize: 40 },
  photoButtons: { flexDirection: 'row', marginTop: 10, gap: 10 },
  photoBtn: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  photoBtnText: { fontSize: 14, color: '#374151' },
  photoBtnDanger: { borderColor: '#fecaca' },
  saveBtn: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: { fontSize: 17, fontWeight: '600', color: '#fff' },
});

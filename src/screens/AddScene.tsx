import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { addScene, updateScene, getSceneById } from '../db/database';

export default function AddScene({ navigation, route }: any) {
  const editId = route.params?.sceneId;
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (editId) {
      navigation.setOptions({ title: '编辑场景' });
      loadScene(editId);
    }
  }, [editId]);

  async function loadScene(id: number) {
    const scene = await getSceneById(id);
    if (scene) {
      setName(scene.name);
      setDescription(scene.description || '');
      setPhoto(scene.photo);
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
      Alert.alert('提示', '请输入场景名称');
      return;
    }
    if (editId) {
      await updateScene(editId, name.trim(), description.trim(), photo);
    } else {
      await addScene(name.trim(), description.trim(), photo);
    }
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <View style={styles.field}>
        <Text style={styles.label}>场景名称 *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="例如：客厅、卧室、车库"
          placeholderTextColor="#9ca3af"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>描述</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="场景描述（可选）"
          placeholderTextColor="#9ca3af"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>场景照片</Text>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photoPreview} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>📷</Text>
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
        <Text style={styles.saveBtnText}>{editId ? '保存修改' : '创建场景'}</Text>
      </TouchableOpacity>
    </View>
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

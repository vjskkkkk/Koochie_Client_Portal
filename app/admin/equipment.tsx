// app/admin/equipment.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  Platform,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { getAllProjects } from '../../src/services/projectService';
import { db } from '../../src/firebase/firebaseConfig';
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  serverTimestamp,
  query,
  where,
  doc,
} from 'firebase/firestore';

export default function EquipmentScreen() {
  const [masterList, setMasterList] = useState<
    { id: string; name: string; category: string; subCategory: string }[]
  >([]);
  const [selectedMasterId, setSelectedMasterId] = useState<string>('');
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [installDate, setInstallDate] = useState<string>('');
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const { projectId: routeProjectId } = useLocalSearchParams();

  useEffect(() => {
    loadMasters();
    loadProjects();
    loadEquipmentAndProjects();
  }, []);

  async function loadMasters() {
    try {
      const snap = await getDocs(collection(db, 'equipmentMaster'));
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      setMasterList(items);
      if (items.length > 0) setSelectedMasterId(items[0].id);
    } catch (err) {
      console.error('Error loading masters:', err);
      Alert.alert('Error', 'Could not load equipment master list.');
    }
  }

  async function loadProjects() {
    try {
      const projs = await getAllProjects();
      setProjects(projs);
      if (routeProjectId && typeof routeProjectId === 'string') {
        setSelectedProjectId(routeProjectId);
      } else if (projs.length > 0) {
        setSelectedProjectId(projs[0].id);
      }
    } catch (err) {
      console.error('Error loading projects:', err);
      Alert.alert('Error', 'Could not load projects.');
    }
  }

  async function loadEquipmentAndProjects() {
    try {
      let eqRef = collection(db, 'equipment');
      if (routeProjectId) {
        eqRef = query(eqRef, where('projectId', '==', routeProjectId));
      }
      const snap = await getDocs(eqRef);
      setEquipmentList(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
    } catch (err) {
      console.error('Error loading equipment:', err);
      Alert.alert('Error', 'Could not load equipment.');
    }
  }

  async function addEquipment() {
    if (!selectedMasterId || !selectedProjectId || !installDate) {
      Alert.alert('Please fill all fields');
      return;
    }
    setIsLoading(true);
    try {
      await addDoc(collection(db, 'equipment'), {
        equipmentMasterId: selectedMasterId,
        projectId: selectedProjectId,
        installDate,
        createdAt: serverTimestamp(),
      });
      Toast.show({ type: 'success', text1: 'Equipment added successfully' });
      setInstallDate('');
      loadEquipmentAndProjects();
    } catch (err: any) {
      console.error('Error adding equipment:', err);
      Alert.alert('Error', err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function removeEquipment(id: string) {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this equipment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await deleteDoc(doc(db, 'equipment', id));
              Toast.show({ type: 'success', text1: 'Equipment deleted' });
              loadEquipmentAndProjects();
            } catch (err: any) {
              console.error('Error deleting equipment:', err);
              Alert.alert('Error', err.message);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Add Equipment</Text>

      <Text style={styles.label}>Select Equipment</Text>
<View style={styles.pickerContainer}>
  <Picker
    style={styles.picker}
    selectedValue={selectedMasterId}
    onValueChange={setSelectedMasterId}
    mode={Platform.OS === 'ios' ? 'dialog' : 'dropdown'}
  >
    {masterList.map(item => (
      <Picker.Item
        key={item.id}
        label={`${item.name} (${item.category} – ${item.subCategory})`}
        value={item.id}
      />
    ))}
  </Picker>
</View>


      <Text style={styles.label}>Select Project</Text>
<View style={styles.pickerContainer}>
  <Picker
    style={styles.picker}
    selectedValue={selectedProjectId}
    onValueChange={setSelectedProjectId}
  >
    {projects.map(proj => (
      <Picker.Item key={proj.id} label={proj.name} value={proj.id} />
    ))}
  </Picker>
</View>

      <Text style={styles.label}>Installation Date</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD"
        value={installDate}
        onChangeText={setInstallDate}
      />

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={addEquipment}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Saving...' : 'Add Equipment'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.header}>Installed Equipment List</Text>
      <FlatList
        data={equipmentList}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No equipment found.</Text>
        }
        renderItem={({ item }) => {
          const master = masterList.find((m) => m.id === item.equipmentMasterId);
          return (
  <View style={styles.itemRow}>
    <View style={{ flex: 1 }}>
      <Text style={styles.itemName}>
        {master ? master.name : 'Unknown Equipment'}
      </Text>
      {master?.specs?.material && (
        <Text style={styles.sub}>
          Material: {master.specs.material}
        </Text>
      )}
      {master?.specs?.dimensions && (
        <Text style={styles.sub}>
          Size: {master.specs.dimensions}
        </Text>
      )}
    </View>
    <TouchableOpacity onPress={() => removeEquipment(item.id)}>
      <Ionicons name="trash" size={24} color="red" />
    </TouchableOpacity>
  </View>
);

        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
    color: '#333',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#555',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
    marginBottom: 20,
    justifyContent: 'center',
  },
  picker: {
    width: '100%',
    height: Platform.OS === 'ios' ? 200 : 50,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    marginBottom: 20,
    fontSize: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 30,
    // shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // elevation for Android
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    // light shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  itemName: {
    fontSize: 16,
    color: '#333',
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
  },
});


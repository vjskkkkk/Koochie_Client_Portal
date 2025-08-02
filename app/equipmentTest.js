// app/equipmentTest.js

import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { db } from '../src/firebase/firebaseConfig';
import {
  collection,
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore';

export default function EquipmentTestScreen() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        // 1. Get all installed-equipment docs
        const eqSnap = await getDocs(collection(db, 'equipment'));
        const dataWithMaster = await Promise.all(
          eqSnap.docs.map(async eqDoc => {
            const eq = eqDoc.data();
            let master = null;
            if (eq.equipmentMasterId) {
              // 2. Fetch its master record
              const masterRef = doc(db, 'equipmentMaster', eq.equipmentMasterId);
              const masterSnap = await getDoc(masterRef);
              master = masterSnap.exists() ? masterSnap.data() : { name: '– missing –' };
            }
            return {
              id: eqDoc.id,
              installDate: eq.installDate || '—',
              masterName: master?.name || 'No master linked'
            };
          })
        );
        setItems(dataWithMaster);
      } catch (err) {
        console.error('Error loading equipment + master:', err);
      }
    }
    fetchData();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Installed Equipment (with Master)</Text>
      <FlatList
        data={items}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.name}>{item.masterName}</Text>
            <Text style={styles.sub}>Installed: {item.installDate}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No equipment found.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, marginBottom: 12 },
  item: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  name: { fontSize: 18 },
  sub: { fontSize: 14, color: '#555' },
  empty: { textAlign: 'center', marginTop: 20 }
});

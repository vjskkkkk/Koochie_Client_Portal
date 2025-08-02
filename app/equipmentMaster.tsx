// app/index.js

import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { db } from '../src/firebase/firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';

export default function EquipmentMasterScreen() {
  const [equipment, setEquipment] = useState([]);

  useEffect(() => {
    async function fetchMaster() {
      try {
        const snapshot = await getDocs(collection(db, 'equipmentMaster'));
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setEquipment(items);
      } catch (err) {
        console.error('Error fetching equipmentMaster:', err);
      }
    }
    fetchMaster();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Equipment Master List</Text>
      <FlatList
        data={equipment}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text>
              {item.type} ({item.brand} – {item.category})
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No equipment found.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, marginBottom: 16 },
  item: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc'
  },
  empty: { textAlign: 'center', marginTop: 20 }
});

import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, ImageBackground, Platform } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';

// Assuming API URL same as in AuthContext - should be centralized but hardcoding for speed/consistency
const API_URL = 'http://10.0.2.2:8000';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const fetchBatches = async () => {
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) return;

      const response = await axios.get(`${API_URL}/batches/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBatches(response.data);
    } catch (e: any) {
      console.log("Error fetching batches", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchBatches();
    }
  }, [user]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchBatches();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: logout }
      ]
    );
  };


  const handleReserve = async (batchId: number) => {
    try {
      const token = await SecureStore.getItemAsync('token');
      await axios.post(`${API_URL}/batches/${batchId}/reserve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      Alert.alert("Success", "You have reserved this batch!");
      fetchBatches(); // Refresh list
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.detail || "Could not reserve batch");
    }
  };

  const renderBatch = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.description}</Text>
        <Text style={styles.cardStatus}>{item.state}</Text>
      </View>
      <Text style={styles.cardDetail}><Text style={styles.label}>Quantity:</Text> {item.quantity_desc}</Text>
      <Text style={styles.cardDetail}><Text style={styles.label}>Location:</Text> {item.location}</Text>
      <Text style={styles.cardDetail}><Text style={styles.label}>Pickup:</Text> {new Date(item.pickup_window_start).toLocaleTimeString()} - {new Date(item.pickup_window_end).toLocaleTimeString()}</Text>

      {user?.role === 'RECIPIENT' && item.state === 'POSTED' && (
        <TouchableOpacity style={styles.actionButton} onPress={() => handleReserve(item.id)}>
          <Text style={styles.actionButtonText}>RESERVE NOW</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.username}>{user?.full_name || 'User'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => router.push('/profile')}>
          <IconSymbol name="person.fill" size={24} color="#fff" />
        </TouchableOpacity>


      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>
          {user?.role === 'DONOR' ? 'Your Donations' : 'Available Food'}
        </Text>

        {loading ? (
          <ActivityIndicator color="#fff" style={{ marginTop: 50 }} />
        ) : (
          <FlatList
            data={batches}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderBatch}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No active food batches found.</Text>
            }
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}
      </View>

      {user?.role === 'DONOR' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => Alert.alert("Coming Soon", "Post Food feature is coming next!")}
        >
          <IconSymbol name="fork.knife" size={28} color="#000" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  greeting: {
    color: '#888',
    fontSize: 16,
  },
  username: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  logoutBtn: {
    padding: 10,
    backgroundColor: '#333',
    borderRadius: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 15,
    borderLeftWidth: 3,
    borderLeftColor: '#fff',
    paddingLeft: 10,
  },
  card: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardStatus: {
    color: '#4ADE80',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  cardDetail: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 4,
  },
  label: {
    color: '#888',
  },
  actionButton: {
    backgroundColor: '#fff',
    marginTop: 15,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
    fontStyle: 'italic',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  }
});

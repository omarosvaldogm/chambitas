import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TextInput, TouchableOpacity, RefreshControl, Text } from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import JobCard from '../components/JobCard';
import { getJobsByLocation } from '../services/jobs';
import { useAuth } from '../context/AuthContext';
import FloatingChatButton from '../components/FloatingChatButton'; // Importa el botón flotante

const HomeScreen = ({ navigation }) => {
  const [jobs, setJobs] = useState([]);
  const [searchLocation, setSearchLocation] = useState('Villahermosa, Tabasco');
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      setRefreshing(true);
      const jobsData = await getJobsByLocation(searchLocation);
      setJobs(jobsData);
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleJobPress = (job) => {
    navigation.navigate('JobDetail', { jobId: job.id });
  };

  const handleSearchSubmit = () => {
    loadJobs();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Encuentra Chambas</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddJob')} style={styles.addButton}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <MaterialIcons name="location-on" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar chambas en..."
            value={searchLocation}
            onChangeText={setSearchLocation}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
          {searchLocation ? (
            <TouchableOpacity onPress={() => setSearchLocation('')} style={styles.clearButton}>
              <MaterialIcons name="close" size={18} color="#6b7280" />
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity onPress={handleSearchSubmit} style={styles.searchButton}>
          <MaterialIcons name="search" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {jobs.length > 0 ? (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <JobCard job={item} onPress={() => handleJobPress(item)} />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={loadJobs}
              tintColor="#3b82f6"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <MaterialIcons name="work-outline" size={48} color="#d1d5db" />
          <Text style={styles.emptyStateText}>No hay chambas disponibles</Text>
          <Text style={styles.emptyStateSubtext}>Intenta con otra ubicación</Text>
          <TouchableOpacity onPress={loadJobs} style={styles.refreshButton}>
            <Text style={styles.refreshButtonText}>Recargar</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Botón flotante del chat - POSICIÓN CORRECTA */}
      <FloatingChatButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 8,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  addButton: {
    backgroundColor: '#344464',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    paddingTop: 0,
    backgroundColor: '#fff',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginRight: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 45,
    fontSize: 15,
    color: '#111827',
  },
  clearButton: {
    padding: 4,
  },
  searchButton: {
    width: 45,
    height: 45,
    borderRadius: 10,
    backgroundColor: '#344464',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  refreshButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 24,
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
  },
  refreshButtonText: {
    color: '#374151',
    fontWeight: '500',
  },
});

export default HomeScreen;
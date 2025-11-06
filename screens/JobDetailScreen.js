import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, Alert, Image, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialIcons, FontAwesome, Ionicons } from '@expo/vector-icons';
import { getJobById, applyToJob } from '../services/jobs';
import { useAuth } from '../context/AuthContext';

const JobDetailScreen = ({ route, navigation }) => {
  const { jobId } = route.params;
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadJob();
  }, []);

  const loadJob = async () => {
    try {
      const jobData = await getJobById(jobId);
      setJob(jobData);
      setHasApplied(jobData.applicants?.includes(user.uid) || false);
      setLoading(false);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo cargar los detalles del trabajo');
      navigation.goBack();
    }
  };

  const handleApply = async () => {
    try {
      await applyToJob(jobId, user.uid);
      setHasApplied(true);
      Alert.alert('¡Aplicación exitosa!', 'Tu solicitud ha sido enviada');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  if (loading || !job) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando detalles...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {job.imageUrl && (
        <Image source={{ uri: job.imageUrl }} style={styles.image} resizeMode="cover" />
      )}
      
      <View style={styles.header}>
        <View style={styles.priceTag}>
          <Text style={styles.price}>${job.price}</Text>
          {job.isHourly && <Text style={styles.priceUnit}>/hora</Text>}
        </View>
        <Text style={styles.category}>{job.category}</Text>
      </View>
      
      <Text style={styles.title}>{job.title}</Text>
      
      <View style={styles.metaContainer}>
        <View style={styles.metaItem}>
          <MaterialIcons name="location-on" size={18} color="#4b5563" />
          <Text style={styles.metaText}>{job.location}</Text>
        </View>
        <View style={styles.metaItem}>
          <FontAwesome name="clock-o" size={16} color="#4b5563" />
          <Text style={styles.metaText}>{job.datePosted}</Text>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Descripción del trabajo</Text>
        <Text style={styles.description}>{job.description}</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Requisitos</Text>
        {job.requirements?.length > 0 ? (
          job.requirements.map((req, index) => (
            <View key={index} style={styles.requirementItem}>
              <Ionicons name="checkmark-circle" size={16} color="#10b981" style={styles.bulletIcon} />
              <Text style={styles.requirementText}>{req}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noRequirements}>No se especificaron requisitos</Text>
        )}
      </View>
      
      <View style={styles.posterSection}>
        <Text style={styles.sectionTitle}>Publicado por</Text>
        <View style={styles.posterInfo}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{job.userName?.charAt(0)?.toUpperCase()}</Text>
          </View>
          <Text style={styles.posterName}>{job.userName}</Text>
        </View>
      </View>
      
      {user.uid !== job.userId && (
        <View style={styles.actionContainer}>
          {hasApplied ? (
            <View style={[styles.button, styles.appliedButton]}>
              <Text style={styles.buttonText}>Ya has aplicado</Text>
            </View>
          ) : (
            <TouchableOpacity style={[styles.button, styles.applyButton]} onPress={handleApply}>
              <Text style={styles.buttonText}>Aplicar ahora</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  image: {
    width: '100%',
    height: 220,
    backgroundColor: '#e5e7eb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
  },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e40af',
  },
  priceUnit: {
    fontSize: 12,
    color: '#1e40af',
    marginLeft: 4,
    opacity: 0.8,
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  metaContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  metaText: {
    fontSize: 14,
    color: '#4b5563',
    marginLeft: 6,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: '#4b5563',
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bulletIcon: {
    marginRight: 8,
    marginTop: 3,
  },
  requirementText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#4b5563',
    flex: 1,
  },
  noRequirements: {
    fontSize: 14,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  posterSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  posterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  posterName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  actionContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyButton: {
    backgroundColor: '#10b981',
  },
  appliedButton: {
    backgroundColor: '#e5e7eb',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default JobDetailScreen;
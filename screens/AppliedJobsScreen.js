// screens/AppliedJobsScreen.js
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Text } from 'react-native';
import JobCard from '../components/JobCard';
import { getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

const AppliedJobsScreen = ({ navigation }) => {
  const [jobs, setJobs] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    loadJobs();
  }, []);

const loadJobs = async () => {
  try {
    console.log("Buscando trabajos para user ID:", user.uid); // Agrega esto
    const jobsRef = collection(db, 'jobs');
    const q = query(jobsRef, where('applicants', 'array-contains', user.uid));
    const querySnapshot = await getDocs(q);
    
    console.log("Número de trabajos encontrados:", querySnapshot.size); // Agrega esto
    
    const jobsData = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    setJobs(jobsData);
  } catch (error) {
    console.error("Error loading applied jobs: ", error);
  }
};

  const handleJobPress = (job) => {
    navigation.navigate('JobDetail', { jobId: job.id });
  };

  return (
    <View style={styles.container}>
      {jobs.length === 0 ? (
        <Text style={styles.emptyText}>No has aplicado a ninguna chamba aún</Text>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <JobCard job={item} onPress={() => handleJobPress(item)} />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  listContent: {
    paddingBottom: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
});

export default AppliedJobsScreen;
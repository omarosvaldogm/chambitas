import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { auth, db } from '../firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ProfileScreen = ({ navigation }) => {
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState({
    jobsPosted: 0,
    jobsApplied: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          // Get user data
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            setUserData(docSnap.data());
          } else {
            setUserData({
              name: user.displayName || user.email.split('@')[0],
              email: user.email,
              phone: '',
              profilePic: 'https://i.imgur.com/3GvwNBf.png'
            });
          }

          // Get stats
          const jobsPostedQuery = query(collection(db, 'jobs'), where('userId', '==', user.uid));
          const jobsAppliedQuery = query(collection(db, 'jobs'), where('applicants', 'array-contains', user.uid));
          
          const [postedSnapshot, appliedSnapshot] = await Promise.all([
            getDocs(jobsPostedQuery),
            getDocs(jobsAppliedQuery)
          ]);
          
          setStats({
            jobsPosted: postedSnapshot.size,
            jobsApplied: appliedSnapshot.size
          });
        }
      } catch (error) {
        Alert.alert('Error', 'Error al cargar los datos del perfil');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro que quieres salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Salir', onPress: async () => {
          try {
            await signOut(auth);
            navigation.replace('Login');
          } catch (error) {
            Alert.alert('Error', error.message);
          }
        }}
      ]
    );
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile', { userData });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.title}>Mi Perfil</Text>
        <TouchableOpacity onPress={handleEditProfile} style={styles.editButton}>
          <Icon name="edit" size={20} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Profile Section */}
      <View style={styles.profileContainer}>
        <View style={styles.profileImageContainer}>
          <Image 
            source={{ uri: userData.profilePic || 'https://i.imgur.com/3GvwNBf.png' }} 
            style={styles.profileImage}
          />
          <TouchableOpacity style={styles.cameraIcon} onPress={handleEditProfile}>
            <Icon name="photo-camera" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <Text style={styles.name}>{userData.name}</Text>
        <Text style={styles.email}>{userData.email}</Text>
        
        {userData.phone && (
          <View style={styles.contactItem}>
            <Icon name="phone" size={18} color="#6b7280" />
            <Text style={styles.contactText}>{userData.phone}</Text>
          </View>
        )}
      </View>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: '#e0f2fe' }]}>
          <Text style={[styles.statNumber, { color: '#0369a1' }]}>{stats.jobsPosted}</Text>
          <Text style={[styles.statLabel, { color: '#0369a1' }]}>Publicadas</Text>
          <Icon name="work" size={24} color="#0369a1" style={styles.statIcon} />
        </View>

        <View style={[styles.statCard, { backgroundColor: '#ecfdf5' }]}>
          <Text style={[styles.statNumber, { color: '#059669' }]}>{stats.jobsApplied}</Text>
          <Text style={[styles.statLabel, { color: '#059669' }]}>Aplicadas</Text>
          <Icon name="check-circle" size={24} color="#059669" style={styles.statIcon} />
        </View>
      </View>

      {/* Menu Options */}
      <View style={styles.menuContainer}>
        <Text style={styles.menuTitle}>Mis Actividades</Text>
        
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('MyJobs')}>
          <View style={[styles.menuIcon, { backgroundColor: '#bfdbfe' }]}>
            <Icon name="work-outline" size={20} color="#1e40af" />
          </View>
          <Text style={styles.menuText}>Mis Chambas</Text>
          <Icon name="chevron-right" size={24} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('AppliedJobs')}>
          <View style={[styles.menuIcon, { backgroundColor: '#bae6fd' }]}>
            <Icon name="list-alt" size={20} color="#0369a1" />
          </View>
          <Text style={styles.menuText}>Mis Aplicaciones</Text>
          <Icon name="chevron-right" size={24} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('SavedJobs')}>
          <View style={[styles.menuIcon, { backgroundColor: '#ddd6fe' }]}>
            <Icon name="bookmark-border" size={20} color="#5b21b6" />
          </View>
          <Text style={styles.menuText}>Guardadas</Text>
          <Icon name="chevron-right" size={24} color="#9ca3af" />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Icon name="logout" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 15,
    paddingBottom: 15,
    backgroundColor: '#ffffffff', // Color sólido en lugar del gradiente
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
  },
  editButton: {
    padding: 8,
  },
  profileContainer: {
    alignItems: 'center',
    marginTop: -50,
    marginBottom: 20,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
  },
  cameraIcon: {
    position: 'absolute',
    right: 5,
    bottom: 5,
    backgroundColor: '#3b82f6',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 5,
  },
  email: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 15,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  contactText: {
    fontSize: 15,
    color: '#4b5563',
    marginLeft: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  statCard: {
    width: '48%',
    borderRadius: 12,
    padding: 20,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  statIcon: {
    position: 'absolute',
    top: 15,
    right: 15,
  },
  menuContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 15,
    paddingLeft: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 10,
    backgroundColor: '#fee2e2',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ef4444',
    marginLeft: 10,
  },
});

export default ProfileScreen;
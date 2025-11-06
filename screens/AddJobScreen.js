import React, { useState } from 'react';
import { View, StyleSheet, TextInput, Alert, Image, TouchableOpacity, Text, ScrollView, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { addJob, uploadImage } from '../services/jobs';
import { useAuth } from '../context/AuthContext';
import * as ImagePicker from 'expo-image-picker';

const AddJobScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    location: 'Villahermosa, Tabasco'
  });
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    const { title, description, price, category, location } = formData;
    
    if (!title || !description || !price || !category) {
      Alert.alert('Campos requeridos', 'Por favor completa todos los campos obligatorios');
      return;
    }

    setUploading(true);
    try {
      let imageUrl = '';
      if (image) {
        imageUrl = await uploadImage(image);
      }

      await addJob({
        ...formData,
        price: parseFloat(price),
        userId: user.uid,
        userName: user.displayName || user.email,
        createdAt: new Date().toISOString(),
        applicants: [],
        imageUrl,
      });
      
      Alert.alert('¡Éxito!', 'Tu trabajo ha sido publicado correctamente');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.message || 'Ocurrió un error al publicar tu trabajo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.header}>Publicar Nueva Chamba</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Título de la chamba*</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Pintor residencial"
          value={formData.title}
          onChangeText={(text) => handleChange('title', text)}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Descripción detallada*</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          placeholder="Describe el trabajo a realizar, materiales necesarios, etc."
          value={formData.description}
          onChangeText={(text) => handleChange('description', text)}
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Precio (MXN)*</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.currencySymbol}>$</Text>
          <TextInput
            style={[styles.input, styles.priceInput]}
            placeholder="500"
            value={formData.price}
            onChangeText={(text) => handleChange('price', text.replace(/[^0-9.]/g, ''))}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Categoría*</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Pintura, Carpintería, Plomería"
          value={formData.category}
          onChangeText={(text) => handleChange('category', text)}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Ubicación</Text>
        <TextInput
          style={styles.input}
          placeholder="Villahermosa, Tabasco"
          value={formData.location}
          onChangeText={(text) => handleChange('location', text)}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Imagen (Opcional)</Text>
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {image ? (
            <>
              <Image source={{ uri: image }} style={styles.imagePreview} />
              <View style={styles.changeImageButton}>
                <Text style={styles.changeImageText}>Cambiar imagen</Text>
              </View>
            </>
          ) : (
            <View style={styles.imagePlaceholder}>
              <MaterialIcons name="add-a-photo" size={32} color="#6b7280" />
              <Text style={styles.imagePickerText}>Agregar foto del trabajo</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={[styles.submitButton, uploading && styles.submitButtonDisabled]} 
        onPress={handleSubmit}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>PUBLICAR CHAMBA</Text>
        )}
      </TouchableOpacity>
      
      <Text style={styles.requiredText}>* Campos obligatorios</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 24,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  multilineInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginRight: 8,
  },
  priceInput: {
    flex: 1,
  },
  imagePicker: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  imagePickerText: {
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
  },
  changeImageText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  submitButtonDisabled: {
    backgroundColor: '#93c5fd',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  requiredText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'right',
  },
});

export default AddJobScreen;
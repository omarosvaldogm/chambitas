// navigation/AppNavigator.js
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Screens
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import AddJobScreen from '../screens/AddJobScreen';
import MyJobsScreen from '../screens/MyJobsScreen';
import AppliedJobsScreen from '../screens/AppliedJobsScreen';
import JobDetailScreen from '../screens/JobDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ChatBotScreen from '../screens/ChatBotScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'AddJob') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'MyJobs') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === 'AppliedJobs') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#344464',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        
      />
      <Tab.Screen 
        name="AddJob" 
        component={AddJobScreen} 
        options={{ title: 'Agregar Chamba' }} 
      />
      <Tab.Screen 
        name="MyJobs" 
        component={MyJobsScreen} 
        options={{ title: 'Mis Chambas' }} 
      />
      <Tab.Screen 
        name="AppliedJobs" 
        component={AppliedJobsScreen} 
        options={{ title: 'Solicitadas' }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: 'Perfil' }} 
      />
    </Tab.Navigator>
  );
};

// Componente para el botón de chat en el header
const ChatHeaderButton = ({ navigation }) => (
  <Ionicons 
    name="chatbubble-ellipses-outline" 
    size={24} 
    color="#344464" 
    style={{ marginRight: 15 }}
    onPress={() => navigation.navigate('ChatBot')}
  />
);

const AppNavigator = () => {
  return (
    <Stack.Navigator initialRouteName="Login">
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="Main" 
        component={MainTabs} 
        options={({ navigation }) => ({
          headerShown: false,
          headerRight: () => <ChatHeaderButton navigation={navigation} />
        })}
      />
      <Stack.Screen 
        name="JobDetail" 
        component={JobDetailScreen} 
        options={({ navigation }) => ({
          title: 'Detalles de la Chamba',
          headerRight: () => <ChatHeaderButton navigation={navigation} />
        })} 
      />
      <Stack.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen} 
        options={({ navigation }) => ({
          title: 'Editar Perfil',
          headerRight: () => <ChatHeaderButton navigation={navigation} />
        })} 
      />
      <Stack.Screen 
        name="ChatBot" 
        component={ChatBotScreen} 
        options={{ 
          title: 'Asistente Virtual',
          headerBackTitle: 'Atrás'
        }} 
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
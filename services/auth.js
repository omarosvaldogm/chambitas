// services/auth.js

import { auth } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';

/**
 * Registra un nuevo usuario con email y contraseña.
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<UserCredential>}
 */
export const register = async (email, password) => {
  try {
    // Intenta crear el usuario
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return userCredential;
  } catch (error) {
    // Si ocurre un error, lo registramos y lo relanzamos para que la pantalla lo maneje
    console.error("Error en registro:", error.code, error.message);
    // Relanzamos el error completo o solo el mensaje (según necesites en la UI)
    throw error; 
  }
};

/**
 * Inicia sesión con email y contraseña.
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<UserCredential>}
 */
export const login = async (email, password) => {
  try {
    // Intenta iniciar sesión
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential;
  } catch (error) {
    // Si ocurre un error, lo registramos y lo relanzamos
    console.error("Error en inicio de sesión:", error.code, error.message);
    throw error;
  }
};

/**
 * Cierra la sesión del usuario actual.
 * @returns {Promise<void>}
 */
export const logout = async () => {
  try {
    // Intenta cerrar la sesión
    await signOut(auth);
  } catch (error) {
    // Aunque el cierre de sesión rara vez falla, es bueno tener el try...catch
    console.error("Error al cerrar sesión:", error.code, error.message);
    throw error;
  }
};
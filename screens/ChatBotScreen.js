import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import ChatBot from '../components/ChatBot/ChatBot';

const ChatBotScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <ChatBot />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
});

export default ChatBotScreen;
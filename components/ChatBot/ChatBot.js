import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { ChatService } from '../../services/chatService';

const ChatBot = () => {
  const [messages, setMessages] = useState([
    {
      id: '1',
      message: '¡Hola! 👋 Soy tu asistente de Chambitas. ¿En qué puedo ayudarte hoy?',
      isUser: false,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef(null);

  const chatService = new ChatService();

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSendMessage = async (messageText) => {
    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      message: messageText,
      isUser: true,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      // Get bot response
      const response = await chatService.sendMessage(messageText, messages);
      
      const botMessage = {
        id: (Date.now() + 1).toString(),
        message: response.message,
        isUser: false,
        timestamp: response.timestamp,
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        message: 'Lo siento, hubo un error. Por favor intenta de nuevo.',
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { id: '1', title: '🔍 Buscar trabajos', intent: 'buscar_trabajo' },
    { id: '2', title: '💼 Publicar servicio', intent: 'publicar_servicio' },
    { id: '3', title: '❓ Cómo funciona', intent: 'ayuda' },
    { id: '4', title: '💰 Precios y comisiones', intent: 'precios' },
  ];

  const handleQuickAction = (intent) => {
    const quickResponse = chatService.getQuickResponse(intent);
    if (quickResponse) {
      handleSendMessage(quickResponse);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.botInfo}>
          <View style={styles.botAvatar}>
            <Ionicons name="chatbubble-ellipses" size={24} color="#007AFF" />
          </View>
          <View>
            <Text style={styles.botName}>Asistente Chambitas</Text>
            <Text style={styles.botStatus}>
              {loading ? 'Escribiendo...' : 'En línea'}
            </Text>
          </View>
        </View>
      </View>

      {/* Chat Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChatMessage
            message={item.message}
            isUser={item.isUser}
            timestamp={item.timestamp}
          />
        )}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContainer}
      />

      {/* Quick Actions */}
      {messages.length <= 2 && (
        <View style={styles.quickActions}>
          <Text style={styles.quickActionsTitle}>¿Qué necesitas?</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.quickActionButton}
                onPress={() => handleQuickAction(action.intent)}
                disabled={loading}
              >
                <Text style={styles.quickActionText}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        disabled={loading}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#F9F9F9',
  },
  botInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  botAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  botName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  botStatus: {
    fontSize: 14,
    color: '#666',
  },
  messagesList: {
    flex: 1,
  },
  messagesContainer: {
    paddingVertical: 10,
  },
  quickActions: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  quickActionsTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    marginBottom: 8,
    minWidth: '48%',
  },
  quickActionText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
});

export default ChatBot;
// ChatService.js
import { GoogleGenerativeAI } from "@google/generative-ai";

// Obtenemos la clave de las variables de entorno usando el prefijo de Expo
const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_AI_API_KEY; 

export class ChatService {
  constructor() {
    // La clave ahora se obtiene de process.env
    this.apiKey = API_KEY;
    
    // Inicializamos genAI solo si la clave está presente
    if (this.apiKey) {
      this.genAI = new GoogleGenerativeAI(this.apiKey);
      console.log("ChatService inicializado con API Key de Gemini.");
    } else {
      // Advertencia si la clave no se carga, lo que activa el modo simulado.
      this.genAI = null;
      console.warn("ADVERTENCIA: La clave API (EXPO_PUBLIC_GOOGLE_AI_API_KEY) no está cargada. Se usarán respuestas simuladas.");
    }
    
    this.context = `
      Eres un asistente virtual para la aplicación "Chambitas", una plataforma de trabajos y servicios locales.
      
      Funcionalidades principales:
      - Ayudar a encontrar trabajos
      - Asistir en la publicación de servicios
      - Resolver dudas sobre el uso de la app
      - Brindar consejos para perfiles
      - Ayudar con búsquedas laborales

      Responde siempre en español de manera amigable y útil.
      Sé conciso pero informativo.
      Máximo 150 palabras por respuesta.
    `;
  }

  async sendMessage(message, chatHistory = []) {
    try {
      // Si this.genAI es null (porque no se encontró la clave), usamos respuestas simuladas
      if (!this.genAI) {
        return await this.getSimulatedResponse(message);
      }

      // Usar el modelo correcto
      const model = this.genAI.getGenerativeModel({ 
        model: "gemini-pro",
        generationConfig: {
          maxOutputTokens: 500,
          temperature: 0.7,
        }
      });

      const prompt = `
${this.context}

Conversación anterior:
${chatHistory.slice(-5).map(chat => `${chat.isUser ? 'Usuario' : 'Asistente'}: ${chat.message}`).join('\n')}

Usuario: ${message}

Asistente:`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      
      return {
        success: true,
        message: response.text(),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error en chatService al usar Gemini:', error);
      // Fallback a respuestas simuladas si hay error de conexión o API
      return await this.getSimulatedResponse(message);
    }
  }

  async getSimulatedResponse(message) {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const lowerMessage = message.toLowerCase();
    
    // Respuestas más inteligentes simuladas
    if (lowerMessage.includes('hola') || lowerMessage.includes('buenas') || lowerMessage.includes('hi')) {
      return {
        success: true,
        message: '¡Hola! 👋 Soy tu asistente de Chambitas. ¿En qué puedo ayudarte hoy? Puedo ayudarte a encontrar trabajos, publicar servicios o resolver dudas sobre la app.',
        timestamp: new Date().toISOString()
      };
    } else if (lowerMessage.includes('buscar') && (lowerMessage.includes('trabajo') || lowerMessage.includes('chamba'))) {
      return {
        success: true,
        message: '🔍 **Para buscar trabajos:**\n\n1. Ve a la pantalla principal "Chambitas"\n2. Usa la barra de búsqueda por ubicación\n3. Filtra por categorías si es necesario\n4. Toca cualquier chamba para ver detalles\n\n¿Qué tipo de trabajo específicamente buscas?',
        timestamp: new Date().toISOString()
      };
    } else if ((lowerMessage.includes('publicar') || lowerMessage.includes('ofertar')) && lowerMessage.includes('servicio')) {
      return {
        success: true,
        message: '💼 **Para publicar un servicio:**\n\n1. Ve a "Agregar Chamba"\n2. Completa los datos:\n   - Título llamativo\n   - Descripción detallada\n   - Precio justo\n   - Categoría correcta\n   - Ubicación\n\n¿Necesitas ayuda con algún paso específico?',
        timestamp: new Date().toISOString()
      };
    } else if (lowerMessage.includes('precio') || lowerMessage.includes('costo') || lowerMessage.includes('comisión')) {
      return {
        success: true,
        message: '💰 **Precios y comisiones:**\n\n• Publicar servicios: **GRATIS**\n• Comisión por trabajo completado: **10%**\n• Precios sugeridos: $50 - $5000 MXN\n• Pagos seguros mediante la app\n\n¿Tienes dudas sobre algún costo específico?',
        timestamp: new Date().toISOString()
      };
    } else if (lowerMessage.includes('ayuda') || lowerMessage.includes('help')) {
      return {
        success: true,
        message: '🤝 **¿En qué puedo ayudarte?**\n\n• 🎯 **Buscar trabajos** - Te ayudo a encontrar chambas\n• 💼 **Publicar servicios** - Guío para crear buenas ofertas\n• 📝 **Mejorar perfil** - Consejos para destacar\n• ❓ **Dudas técnicas** - Problemas con la app\n• 💰 **Precios** - Información de costos\n\n¿Qué necesitas?',
        timestamp: new Date().toISOString()
      };
    } else if (lowerMessage.includes('contacto') || lowerMessage.includes('soporte') || lowerMessage.includes('problema')) {
      return {
        success: true,
        message: '📞 **Contacto y soporte:**\n\n• 📧 Email: soporte@chambitas.com\n• 📱 WhatsApp: +52 55 1234 5678\n• 🕒 Horario: 9:00 - 18:00 hrs\n• ⚡ Respuesta en menos de 24h\n\n¿Cuál es tu problema específico?',
        timestamp: new Date().toISOString()
      };
    } else {
      return {
        success: true,
        message: '🤔 Entiendo que necesitas ayuda. Puedo asistirte con:\n\n• Búsqueda y publicación de trabajos\n• Configuración de tu perfil\n• Información sobre precios y comisiones\n• Resolución de dudas técnicas\n• Consejos para destacar en Chambitas\n\n¿Podrías contarme más específicamente en qué necesitas ayuda?',
        timestamp: new Date().toISOString()
      };
    }
  }

  // Respuestas rápidas para casos comunes
  getQuickResponse(intent) {
    const quickResponses = {
      'saludo': '¡Hola! 👋 Soy tu asistente de Chambitas. ¿En qué puedo ayudarte hoy? Puedo ayudarte a encontrar trabajos, publicar servicios o resolver dudas.',
      'ayuda': '🤝 **¿En qué puedo ayudarte?**\n\n• 🎯 Buscar trabajos\n• 💼 Publicar servicios\n• 📝 Mejorar perfil\n• ❓ Dudas técnicas\n• 💰 Información de precios\n\nElige una opción o cuéntame específicamente qué necesitas.',
      'buscar_trabajo': '🔍 **Buscar trabajos:**\n\n1. Ve a la pantalla principal\n2. Usa la barra de búsqueda\n3. Filtra por ubicación\n4. Explora las chambas disponibles\n\n¿Qué tipo de trabajo te interesa?',
      'publicar_servicio': '💼 **Publicar servicio:**\n\n1. Toca "Agregar Chamba"\n2. Describe tu servicio\n3. Establece un precio justo\n4. Selecciona categoría\n5. ¡Publica y espera clientes!\n\n¿Necesitas ayuda con los detalles?',
      'precios': '💰 **Precios transparentes:**\n\n• Publicar: GRATIS\n• Comisión: 10% por trabajo completado\n• Sin costos ocultos\n• Pagos seguros\n\n¿Tienes dudas específicas?',
      'contacto': '📞 **Contacto directo:**\n\n• Email: soporte@chambitas.com\n• WhatsApp: +52 55 1234 5678\n• Horario: 9:00 - 18:00 hrs\n\nEstamos aquí para ayudarte.'
    };

    return quickResponses[intent] || null;
  }

  // Se mantiene el método, aunque la configuración ahora se recomienda hacerla desde .env al inicio
  setApiKey(apiKey) {
    this.apiKey = apiKey;
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      console.log("API Key reconfigurada con éxito.");
    } else {
      this.genAI = null;
      console.warn("API Key eliminada. Usando respuestas simuladas.");
    }
  }
}
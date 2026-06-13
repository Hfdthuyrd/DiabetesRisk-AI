import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../../components/shared/LoadingSpinner/LoadingSpinner';
import { fakeChatMessages } from '../../utils/fakeData';
import './Chatbot.css';

const Chatbot = () => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Initialize with welcome message
    setMessages([
      {
        id: 1,
        sender: 'bot',
        message: t('chatbot.welcomeMessage'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [t]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!inputValue.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      sender: 'user',
      message: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      const botResponse = getBotResponse(inputValue);
      const botMessage = {
        id: messages.length + 2,
        sender: 'bot',
        message: botResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const getBotResponse = (userInput) => {
    const input = userInput.toLowerCase();

    // Simple keyword-based responses (this would be replaced with actual AI API)
    if (input.includes('diabetes') || input.includes('سكري') || input.includes('سكر')) {
      return 'Diabetes is a chronic condition that affects how your body processes blood sugar (glucose). There are two main types: Type 1 and Type 2. Type 2 diabetes is the most common and is often related to lifestyle factors. Would you like to know more about risk factors or prevention?';
    } else if (input.includes('symptoms') || input.includes('أعراض')) {
      return 'Common symptoms of diabetes include: increased thirst, frequent urination, extreme fatigue, blurred vision, slow-healing wounds, and unexplained weight loss. If you experience these symptoms, please consult a healthcare provider immediately.';
    } else if (input.includes('diet') || input.includes('food') || input.includes('غذاء') || input.includes('طعام')) {
      return 'A healthy diabetes diet includes: plenty of vegetables, whole grains, lean proteins, and healthy fats. Limit refined sugars, processed foods, and saturated fats. Consider the Mediterranean diet as it has shown excellent results for diabetes management.';
    } else if (input.includes('exercise') || input.includes('تمارين') || input.includes('رياضة')) {
      return 'Regular physical activity is crucial for diabetes prevention and management. Aim for at least 150 minutes of moderate exercise per week. This can include brisk walking, swimming, cycling, or any activity you enjoy. Always consult your doctor before starting a new exercise program.';
    } else if (input.includes('test') || input.includes('تحليل') || input.includes('فحص')) {
      return 'Common diabetes tests include: Fasting Blood Glucose (FBG), HbA1c (glycated hemoglobin), and Oral Glucose Tolerance Test (OGTT). Your doctor will recommend which test is appropriate based on your risk factors and symptoms.';
    } else if (input.includes('prevention') || input.includes('وقاية') || input.includes('منع')) {
      return 'Diabetes prevention includes: maintaining a healthy weight, regular physical activity, eating a balanced diet, reducing stress, getting adequate sleep (7-9 hours), avoiding smoking, and regular health checkups. Small lifestyle changes can make a big difference!';
    } else if (input.includes('risk') || input.includes('خطر')) {
      return 'Major diabetes risk factors include: family history, obesity, physical inactivity, age over 45, high blood pressure, abnormal cholesterol levels, and history of gestational diabetes. You can assess your risk using our AI-powered assessment tool!';
    } else if (input.includes('hello') || input.includes('hi') || input.includes('مرحبا') || input.includes('السلام')) {
      return 'Hello! I\'m your AI health assistant specializing in diabetes. I\'m here to answer your questions about diabetes prevention, symptoms, diet, exercise, and more. How can I help you today?';
    } else if (input.includes('thank') || input.includes('شكرا')) {
      return 'You\'re welcome! Feel free to ask me anything about diabetes. I\'m here to help! 😊';
    } else {
      return 'I understand you\'re asking about diabetes-related topics. Could you please be more specific? You can ask me about symptoms, diet, exercise, prevention, risk factors, or testing. I\'m here to help!';
    }
  };

  const quickQuestions = [
    'What are diabetes symptoms?',
    'How can I prevent diabetes?',
    'What diet should I follow?',
    'Why is exercise important?'
  ];

  const handleQuickQuestion = (question) => {
    setInputValue(question);
  };

  return (
    <div className="chatbot-page">
      <div className="chatbot-container">
        <div className="chatbot-header">
          <div className="bot-avatar">🤖</div>
          <div className="bot-info">
            <h2>{t('chatbot.title')}</h2>
            <p>{t('chatbot.subtitle')}</p>
          </div>
        </div>

        <div className="quick-questions">
          <p>Quick questions:</p>
          <div className="quick-questions-grid">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                className="quick-question-btn"
                onClick={() => handleQuickQuestion(question)}
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        <div className="chat-messages">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}
            >
              <div className="message-content">
                <p>{message.message}</p>
                <span className="message-time">{message.timestamp}</span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="message bot-message">
              <div className="message-content typing-indicator">
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <span className="typing-text">{t('chatbot.typing')}</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="chat-input-form">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t('chatbot.placeholder')}
            className="chat-input"
          />
          <button type="submit" className="send-button">
            {t('chatbot.send')} 📤
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chatbot;

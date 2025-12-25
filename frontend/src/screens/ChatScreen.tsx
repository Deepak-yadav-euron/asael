/**
 * Chat Screen
 * Displays chat messages for an accepted enquiry
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  SafeAreaView,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopBar } from '../components/TopBar';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { AppText } from '../components/AppText';
import { useTheme } from '../context/ThemeContext';
import { useAlert } from '../context/AlertContext';
import { theme } from '../theme/theme';
import { Send, ArrowLeft, Trash2, MoreVertical } from 'lucide-react-native';
import { enquiriesApi } from '../utils/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ChatMessage {
  id: string;
  message: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl?: string;
  timestamp: string;
  isSent: boolean;
}

export const ChatScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { isDark } = useTheme();
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();
  const { enquiryId } = route.params || {};
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [otherUserName, setOtherUserName] = useState('User');
  const [otherUserAvatarUrl, setOtherUserAvatarUrl] = useState<string | undefined>();

  const bgColor = isDark ? '#000000' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const borderColor = isDark ? '#38383A' : theme.colors.border;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;

  const saveMessages = useCallback(async (messagesToSave: ChatMessage[]) => {
    if (!enquiryId) return;
    try {
      const storageKey = `chat_messages_${enquiryId}`;
      await AsyncStorage.setItem(storageKey, JSON.stringify(messagesToSave));
    } catch (error) {
      console.error('Error saving messages:', error);
    }
  }, [enquiryId]);

  const loadStoredMessages = useCallback(async () => {
    if (!enquiryId) return;
    try {
      const storageKey = `chat_messages_${enquiryId}`;
      const stored = await AsyncStorage.getItem(storageKey);
      if (stored) {
        const storedMessages: ChatMessage[] = JSON.parse(stored);
        // Ensure isSent is correctly set based on senderId
        const normalizedMessages = storedMessages.map(msg => ({
          ...msg,
          isSent: msg.senderId === 'current' || msg.isSent === true,
        }));
        setMessages(normalizedMessages);
      }
    } catch (error) {
      console.error('Error loading stored messages:', error);
    }
  }, [enquiryId]);

  useEffect(() => {
    if (enquiryId) {
      fetchEnquiryDetails();
      loadStoredMessages();
    }
  }, [enquiryId, loadStoredMessages]);

  const fetchEnquiryDetails = async () => {
    try {
      setLoading(true);
      // Fetch all enquiries to find the one we need
      const response = await enquiriesApi.getAllEnquiries();
      const enquiry = response?.enquiries?.find((e: any) => e.id === enquiryId);

      if (enquiry) {
        setOtherUserName(enquiry.otherUser?.name || 'User');
        setOtherUserAvatarUrl(enquiry.otherUser?.avatarUrl);

        // Initialize with the enquiry message as the first message
        const initialMessage: ChatMessage = {
          id: enquiry.id,
          message: enquiry.message,
          senderId: enquiry.isSent ? 'current' : 'other',
          senderName: enquiry.isSent ? 'You' : enquiry.otherUser?.name || 'User',
          senderAvatarUrl: enquiry.isSent ? undefined : enquiry.otherUser?.avatarUrl,
          timestamp: enquiry.createdAt,
          isSent: enquiry.isSent,
        };

        // Load stored messages first, then add initial enquiry message if not already present
        const storageKey = `chat_messages_${enquiryId}`;
        const stored = await AsyncStorage.getItem(storageKey);
        if (stored) {
          const storedMessages: ChatMessage[] = JSON.parse(stored);
          // Normalize stored messages to ensure isSent is correct
          const normalizedStored = storedMessages.map(msg => ({
            ...msg,
            isSent: msg.senderId === 'current' || msg.isSent === true,
          }));
          // Check if initial message already exists
          const hasInitialMessage = normalizedStored.some(m => m.id === enquiry.id);
          if (hasInitialMessage) {
            setMessages(normalizedStored);
          } else {
            const allMessages = [initialMessage, ...normalizedStored];
            setMessages(allMessages);
            await saveMessages(allMessages);
          }
        } else {
          setMessages([initialMessage]);
          await saveMessages([initialMessage]);
        }
      }
    } catch (error) {
      console.error('Error fetching enquiry details:', error);
      showAlert('Error', 'Failed to load chat', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = useCallback(async () => {
    if (!inputMessage.trim() || !enquiryId) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      message: inputMessage.trim(),
      senderId: 'current',
      senderName: 'You',
      timestamp: new Date().toISOString(),
      isSent: true,
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setInputMessage('');

    // Save to AsyncStorage
    await saveMessages(updatedMessages);

    // Scroll to bottom after sending
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // TODO: Send message to backend when messaging API is implemented
    // await enquiriesApi.sendMessage(enquiryId, inputMessage.trim());
  }, [inputMessage, enquiryId, messages, saveMessages]);

  const handleClearChat = useCallback(() => {
    if (!enquiryId) return;
    
    showAlert(
      'Clear Chat',
      'Are you sure you want to clear all messages in this chat?',
      'warning',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              const storageKey = `chat_messages_${enquiryId}`;
              await AsyncStorage.removeItem(storageKey);
              // Keep only the initial enquiry message
              const enquiryResponse = await enquiriesApi.getAllEnquiries();
              const foundEnquiry = enquiryResponse?.enquiries?.find((e: any) => e.id === enquiryId);
              if (foundEnquiry) {
                const initialMessage: ChatMessage = {
                  id: foundEnquiry.id,
                  message: foundEnquiry.message,
                  senderId: foundEnquiry.isSent ? 'current' : 'other',
                  senderName: foundEnquiry.isSent ? 'You' : foundEnquiry.otherUser?.name || 'User',
                  senderAvatarUrl: foundEnquiry.isSent ? undefined : foundEnquiry.otherUser?.avatarUrl,
                  timestamp: foundEnquiry.createdAt,
                  isSent: foundEnquiry.isSent,
                };
                setMessages([initialMessage]);
                await saveMessages([initialMessage]);
              } else {
                setMessages([]);
              }
            } catch (error) {
              console.error('Error clearing chat:', error);
              showAlert('Error', 'Failed to clear chat. Please try again.', 'error');
            }
          },
        },
      ]
    );
  }, [enquiryId, showAlert, saveMessages]);

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    // Determine if message is sent by current user
    // isSent should be true if senderId is 'current' OR if isSent flag is explicitly true
    const isSent = item.senderId === 'current' || (item.isSent === true && item.senderId !== 'other');
    
    return (
      <View
        style={[
          styles.messageContainer,
          isSent ? styles.sentMessageContainer : styles.receivedMessageContainer,
        ]}
      >
        {!isSent && (
          <InitialsAvatar
            name={item.senderName}
            size={32}
            style={styles.messageAvatar}
          />
        )}
        <View
          style={[
            styles.messageBubble,
            isSent
              ? { backgroundColor: theme.colors.primary }
              : { backgroundColor: surfaceColor, borderColor: borderColor, borderWidth: 1 },
          ]}
        >
          <AppText
            variant="bodySmall"
            style={[styles.messageText, { color: isSent ? '#FFFFFF' : textColor }]}
          >
            {item.message}
          </AppText>
          <AppText
            variant="caption"
            style={[styles.messageTime, { color: isSent ? '#FFFFFF80' : textSecondaryColor }]}
          >
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </AppText>
        </View>
        {isSent && (
          <View style={styles.sentMessageSpacer} />
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <TopBar
          canGoBack={true}
          title={otherUserName}
          showSearch={false}
          showBell={false}
          showAvatar={false}
          rightAction={
            <TouchableOpacity
              onPress={handleClearChat}
              style={[styles.clearButton, { backgroundColor: surfaceColor }]}
              activeOpacity={0.7}
            >
              <Trash2 size={20} color={textSecondaryColor} />
            </TouchableOpacity>
          }
        />
      </SafeAreaView>

      <View style={styles.keyboardView}>
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          inverted={false}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={() => {
            if (messages.length > 0) {
              flatListRef.current?.scrollToEnd({ animated: false });
            }
          }}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <SafeAreaView style={styles.inputSafeArea} edges={['bottom']}>
            <View style={[styles.inputContainer, { backgroundColor: surfaceColor, borderColor }]}>
              <TextInput
                style={[styles.input, { color: textColor, backgroundColor: bgColor, borderColor }]}
                placeholder="Type a message..."
                placeholderTextColor={textSecondaryColor}
                value={inputMessage}
                onChangeText={setInputMessage}
                multiline
                maxLength={500}
                textAlignVertical="top"
              />
              <TouchableOpacity
                onPress={handleSendMessage}
                disabled={!inputMessage.trim()}
                style={[
                  styles.sendButton,
                  { backgroundColor: inputMessage.trim() ? theme.colors.primary : borderColor },
                ]}
                activeOpacity={0.7}
              >
                <Send size={20} color={inputMessage.trim() ? '#FFFFFF' : textSecondaryColor} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    backgroundColor: 'transparent',
  },
  clearButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing.sm,
  },
  keyboardView: {
    flex: 1,
  },
  inputSafeArea: {
    backgroundColor: 'transparent',
  },
  messagesList: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    flexGrow: 1,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
    alignItems: 'flex-end',
    width: '100%',
    paddingHorizontal: theme.spacing.xs,
  },
  sentMessageContainer: {
    justifyContent: 'flex-end',
    paddingLeft: '20%', // Push sent messages to the right
  },
  receivedMessageContainer: {
    justifyContent: 'flex-start',
    paddingRight: '20%', // Push received messages to the left
  },
  messageAvatar: {
    marginRight: theme.spacing.sm,
    marginBottom: 4,
  },
  sentMessageSpacer: {
    width: 40, // Space for avatar on received messages
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  messageText: {
    marginBottom: theme.spacing.xs,
  },
  messageTime: {
    fontSize: 10,
    alignSelf: 'flex-end',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderTopWidth: 1,
    gap: theme.spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    fontSize: 16,
    paddingHorizontal: theme.spacing.md,
    paddingTop: Platform.OS === 'ios' ? theme.spacing.sm : theme.spacing.xs,
    paddingBottom: Platform.OS === 'ios' ? theme.spacing.sm : theme.spacing.xs,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});


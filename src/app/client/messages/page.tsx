
'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Shield } from 'lucide-react'; // Removed User icon as not directly used here
import { mockUserMessages, type UserMessage } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

const translations = {
  en: {
    title: "My Messages with Admin",
    description: "View your conversation and send messages to the administration.",
    sendMessagePlaceholder: "Type your message here...",
    sendButton: "Send",
    adminName: "Admin",
    youName: "You",
    messageSentToast: "Message sent successfully!",
    messageSentErrorToast: "Failed to send message. Please try again.",
    loginPrompt: "Please log in to view and send messages.",
    loginButton: "Login",
    noMessages: "No messages yet. Start a conversation with the admin!",
    loadingMessages: "Loading messages...",
  },
  fr: {
    title: "Mes Messages avec l'Admin",
    description: "Consultez votre conversation et envoyez des messages à l'administration.",
    sendMessagePlaceholder: "Écrivez votre message ici...",
    sendButton: "Envoyer",
    adminName: "Admin",
    youName: "Vous",
    messageSentToast: "Message envoyé avec succès !",
    messageSentErrorToast: "Échec de l'envoi du message. Veuillez réessayer.",
    loginPrompt: "Veuillez vous connecter pour voir et envoyer des messages.",
    loginButton: "Connexion",
    noMessages: "Aucun message pour l'instant. Commencez une conversation avec l'admin !",
    loadingMessages: "Chargement des messages...",
  }
};

export default function ClientMessagesPage() {
  const { user, loading: authLoading, language, refreshUnreadMessages } = useAuth();
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState<UserMessage[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [, forceRender] = useState(0); 

  const t = useCallback((key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  }, [language]);

  useEffect(() => {
    if (user) {
      const userThreadMessages = mockUserMessages
        .filter(msg => msg.threadId === user.id) // Only messages for this user's thread
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      setMessages(userThreadMessages);

      // Mark messages from admin as read
      let markedAsRead = false;
      mockUserMessages.forEach(msg => {
        if (msg.receiverId === user.id && msg.senderId === 'admin' && !msg.isReadByReceiver) {
          msg.isReadByReceiver = true;
          markedAsRead = true;
        }
      });
      if (markedAsRead) {
        refreshUnreadMessages(); // Refresh count in context
        forceRender(c => c + 1); // Force re-render if local display needs update (though it doesn't currently)
      }
    } else {
      setMessages([]);
    }
  }, [user, refreshUnreadMessages]);
  
  useEffect(() => {
    const interval = setInterval(() => {
      if (user) {
        const currentMockMessages = mockUserMessages.filter(msg => msg.threadId === user.id)
          .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        if (JSON.stringify(currentMockMessages) !== JSON.stringify(messages)) {
          setMessages(currentMockMessages);
           // Check for new unread messages from admin upon interval update
          let markedNewAsRead = false;
          mockUserMessages.forEach(msg => {
            if (msg.receiverId === user.id && msg.senderId === 'admin' && !msg.isReadByReceiver) {
              msg.isReadByReceiver = true;
              markedNewAsRead = true;
            }
          });
          if (markedNewAsRead) {
            refreshUnreadMessages();
          }
        }
      }
    }, 2000); // Increased polling interval slightly
    return () => clearInterval(interval);
  }, [user, messages, refreshUnreadMessages]);


  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!user || !newMessage.trim()) return;

    const messageToSend: UserMessage = {
      id: Date.now().toString(),
      threadId: user.id,
      senderId: user.id,
      senderName: user.name || user.email,
      receiverId: 'admin',
      content: newMessage.trim(),
      timestamp: new Date().toISOString(),
      isReadByReceiver: false,
    };

    try {
      mockUserMessages.push(messageToSend);
      // No need to call setMessages directly here, the interval or useEffect above will pick it up
      setNewMessage('');
      toast({ title: t('messageSentToast') });
      forceRender(c => c + 1); 
    } catch (error) {
      toast({ title: t('messageSentErrorToast'), variant: 'destructive' });
      console.error("Error sending message:", error);
    }
  };
  
  if (authLoading) {
    return <div className="text-center py-10">{t('loadingMessages')}</div>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">{t('loginPrompt')}</p>
        <Button asChild><Link href="/auth/login">{t('loginButton')}</Link></Button>
      </div>
    );
  }
  
  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-xl flex flex-col h-[calc(100vh-220px)] md:h-[calc(100vh-250px)]">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">{t('title')}</CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow p-0 overflow-hidden">
          <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
            {messages.length === 0 ? (
              <p className="text-center text-muted-foreground py-10">{t('noMessages')}</p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 mb-4 ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.senderId !== user.id && ( // Message from Admin
                    <Avatar className="h-8 w-8 self-start">
                      <AvatarFallback className="bg-primary text-primary-foreground"><Shield size={16}/></AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-[70%] p-3 rounded-lg text-sm shadow ${
                      msg.senderId === user.id
                        ? 'bg-primary text-primary-foreground rounded-br-none'
                        : 'bg-card text-card-foreground border rounded-bl-none'
                    }`}
                  >
                    <p className="font-semibold text-xs mb-0.5">
                      {msg.senderId === user.id ? t('youName') : msg.senderName || t('adminName')}
                    </p>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <p className="text-xs mt-1 opacity-70 text-right">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  {msg.senderId === user.id && ( // Message from User (self)
                     <Avatar className="h-8 w-8 self-start">
                       <AvatarImage src={user.avatarUrl} alt={user.name || user.email} />
                       <AvatarFallback className="bg-accent text-accent-foreground">{userInitial}</AvatarFallback>
                     </Avatar>
                  )}
                </div>
              ))
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="p-3 border-t bg-background">
          <div className="flex gap-2 items-center w-full">
            <Textarea
              placeholder={t('sendMessagePlaceholder')}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              rows={2}
              className="flex-grow bg-white dark:bg-input"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <Button onClick={handleSendMessage} disabled={!newMessage.trim()} className="self-stretch px-4 bg-primary hover:bg-primary/90 text-primary-foreground">
              <Send size={18} /> <span className="sr-only">{t('sendButton')}</span>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

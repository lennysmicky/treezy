
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, User, Shield } from 'lucide-react';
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
  }
};

export default function ClientMessagesPage() {
  const { user, loading: authLoading, language } = useAuth();
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState<UserMessage[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [, forceRender] = useState(0); // To force re-render for mock data updates

  const t = (key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  };

  useEffect(() => {
    if (user) {
      const userThreadMessages = mockUserMessages.filter(msg => msg.threadId === user.id)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      setMessages(userThreadMessages);
    }
  }, [user]);
  
  // Effect to listen for changes in mockUserMessages and update local state
  // This is a workaround for mock data. In a real app, data fetching/subscriptions would handle this.
  useEffect(() => {
    const interval = setInterval(() => {
      if (user) {
        const currentMockMessages = mockUserMessages.filter(msg => msg.threadId === user.id)
          .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        if (JSON.stringify(currentMockMessages) !== JSON.stringify(messages)) {
          setMessages(currentMockMessages);
        }
      }
    }, 1000); // Check every second
    return () => clearInterval(interval);
  }, [user, messages]);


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
      mockUserMessages.push(messageToSend); // Add to mock data store
      setMessages(prev => [...prev, messageToSend].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
      setNewMessage('');
      toast({ title: t('messageSentToast') });
      forceRender(c => c + 1); // Force re-render of components using mockUserMessages
    } catch (error) {
      toast({ title: t('messageSentErrorToast'), variant: 'destructive' });
      console.error("Error sending message:", error);
    }
  };
  
  if (authLoading) {
    return <div className="text-center py-10">Loading messages...</div>;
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
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">{t('title')}</CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScrollArea className="h-[400px] border rounded-md p-4 bg-muted/30" ref={scrollAreaRef}>
            {messages.length === 0 ? (
              <p className="text-center text-muted-foreground py-10">{t('noMessages')}</p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 mb-4 ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.senderId !== user.id && (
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
                  {msg.senderId === user.id && (
                     <Avatar className="h-8 w-8 self-start">
                       <AvatarImage src={user.avatarUrl} alt={user.name || user.email} />
                       <AvatarFallback className="bg-accent text-accent-foreground">{userInitial}</AvatarFallback>
                     </Avatar>
                  )}
                </div>
              ))
            )}
          </ScrollArea>
          <div className="flex gap-2 items-center pt-2">
            <Textarea
              placeholder={t('sendMessagePlaceholder')}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              rows={2}
              className="flex-grow"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <Button onClick={handleSendMessage} disabled={!newMessage.trim()} className="self-stretch px-4">
              <Send size={18} /> <span className="sr-only">{t('sendButton')}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

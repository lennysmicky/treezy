
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, User, Shield, ArrowLeft, Inbox, Users } from 'lucide-react';
import { mockUserMessages, type UserMessage, initialMockAdminUsersData } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

const translations = {
  en: {
    pageTitle: "Manage User Messages",
    backToAdminDashboard: "Back to Admin Dashboard",
    conversationsTitle: "Conversations",
    noConversations: "No active conversations.",
    selectConversationPrompt: "Select a conversation to view messages.",
    sendMessagePlaceholder: "Type your reply here...",
    sendButton: "Send Reply",
    messageSentToast: "Reply sent successfully!",
    adminName: "Admin (You)",
    characterLimitError: "Message is too long. Max 1000 characters.",
  },
  fr: {
    pageTitle: "Gérer les Messages Utilisateurs",
    backToAdminDashboard: "Retour au Tableau de Bord Admin",
    conversationsTitle: "Conversations",
    noConversations: "Aucune conversation active.",
    selectConversationPrompt: "Sélectionnez une conversation pour voir les messages.",
    sendMessagePlaceholder: "Écrivez votre réponse ici...",
    sendButton: "Envoyer la Réponse",
    messageSentToast: "Réponse envoyée avec succès !",
    adminName: "Admin (Vous)",
    characterLimitError: "Message trop long. Max 1000 caractères.",
  }
};

interface ThreadInfo {
  threadId: string;
  userName: string;
  userAvatar?: string;
  lastMessageTimestamp: string;
  unreadCount: number;
}

export default function AdminMessagesPage() {
  const { user: adminUser, language } = useAuth();
  const { toast } = useToast();
  const [threads, setThreads] = useState<ThreadInfo[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [currentMessages, setCurrentMessages] = useState<UserMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [, forceRender] = useState(0); // For re-rendering after mock data updates

  const t = (key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  };

  useEffect(() => {
    const getThreads = () => {
      const groupedMessages: Record<string, UserMessage[]> = {};
      mockUserMessages.forEach(msg => {
        const threadId = msg.threadId; // Assuming threadId is the user's ID
        if (!groupedMessages[threadId]) {
          groupedMessages[threadId] = [];
        }
        groupedMessages[threadId].push(msg);
      });

      const threadInfos: ThreadInfo[] = Object.entries(groupedMessages).map(([threadId, messagesInThread]) => {
        const userForThread = initialMockAdminUsersData.find(u => u.id === threadId);
        const lastMessage = messagesInThread.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
        const unreadCount = messagesInThread.filter(m => m.receiverId === 'admin' && !m.isReadByReceiver).length;
        
        return {
          threadId,
          userName: userForThread?.name || userForThread?.email || threadId,
          userAvatar: userForThread?.avatarUrl,
          lastMessageTimestamp: lastMessage.timestamp,
          unreadCount
        };
      }).sort((a,b) => new Date(b.lastMessageTimestamp).getTime() - new Date(a.lastMessageTimestamp).getTime());
      setThreads(threadInfos);
    };
    getThreads();
    // Periodically check for new messages to update threads (mock scenario)
    const interval = setInterval(getThreads, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedThreadId) {
      const messagesForSelectedThread = mockUserMessages
        .filter(msg => msg.threadId === selectedThreadId)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      setCurrentMessages(messagesForSelectedThread);

      // Mark messages as read
      let changed = false;
      mockUserMessages.forEach(msg => {
        if (msg.threadId === selectedThreadId && msg.receiverId === 'admin' && !msg.isReadByReceiver) {
          msg.isReadByReceiver = true;
          changed = true;
        }
      });
      if(changed) forceRender(c => c + 1); // Force re-render to update unread counts in thread list

    } else {
      setCurrentMessages([]);
    }
  }, [selectedThreadId]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [currentMessages]);

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
  };

  const handleSendReply = () => {
    if (!adminUser || !selectedThreadId || !replyText.trim()) return;

    if (replyText.trim().length > 1000) {
      toast({ title: t('characterLimitError'), variant: 'destructive' });
      return;
    }

    const newReply: UserMessage = {
      id: Date.now().toString(),
      threadId: selectedThreadId,
      senderId: 'admin', // Admin's ID or a generic 'admin'
      senderName: adminUser.name || t('adminName'),
      receiverId: selectedThreadId, // The user's ID
      content: replyText.trim(),
      timestamp: new Date().toISOString(),
      isReadByReceiver: false, // User hasn't read it yet
    };

    mockUserMessages.push(newReply);
    setCurrentMessages(prev => [...prev, newReply].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
    setReplyText('');
    toast({ title: t('messageSentToast') });
    forceRender(c => c + 1); // Force re-render of parent components if needed
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">{t('backToAdminDashboard')}</span>
          </Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline flex items-center">
          <Inbox className="mr-3 h-7 w-7 text-primary" />
          {t('pageTitle')}
        </h1>
      </div>

      <div className="grid md:grid-cols-[300px_1fr] gap-6 h-[calc(100vh-200px)]">
        <Card className="shadow-md flex flex-col">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="font-headline text-xl flex items-center gap-2"><Users size={20}/> {t('conversationsTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-grow overflow-hidden">
            <ScrollArea className="h-full">
              {threads.length === 0 ? (
                <p className="text-center text-muted-foreground p-6">{t('noConversations')}</p>
              ) : (
                threads.map(thread => (
                  <Button
                    key={thread.threadId}
                    variant="ghost"
                    className={`w-full justify-start p-3 h-auto rounded-none border-b ${selectedThreadId === thread.threadId ? 'bg-accent text-accent-foreground' : ''}`}
                    onClick={() => handleSelectThread(thread.threadId)}
                  >
                    <Avatar className="h-9 w-9 mr-3">
                       <AvatarImage src={thread.userAvatar} alt={thread.userName}/>
                       <AvatarFallback>{thread.userName.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-grow text-left">
                        <p className="font-medium text-sm">{thread.userName}</p>
                        <p className="text-xs text-muted-foreground">
                            {new Date(thread.lastMessageTimestamp).toLocaleDateString([], {month: 'short', day: 'numeric'})}
                        </p>
                    </div>
                    {thread.unreadCount > 0 && (
                        <Badge variant="destructive" className="ml-auto h-5 px-1.5">{thread.unreadCount}</Badge>
                    )}
                  </Button>
                ))
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="shadow-md flex flex-col">
          {selectedThreadId ? (
            <>
              <CardHeader className="border-b">
                <CardTitle className="font-headline text-xl">
                  {threads.find(t => t.threadId === selectedThreadId)?.userName || 'Conversation'}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-grow p-0 overflow-hidden">
                <ScrollArea className="h-[calc(100%-70px)] p-4" ref={scrollAreaRef}>
                  {currentMessages.map(msg => {
                     const isFromAdmin = msg.senderId === 'admin';
                     const sender = isFromAdmin ? 
                                    (adminUser ? (adminUser.name || adminUser.email) : t('adminName')) : 
                                    msg.senderName;
                     const senderInitial = sender?.charAt(0).toUpperCase() || '?';
                     const avatarUrl = isFromAdmin ? adminUser?.avatarUrl : threads.find(t => t.threadId === msg.senderId)?.userAvatar;

                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2 mb-4 ${isFromAdmin ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isFromAdmin && (
                          <Avatar className="h-8 w-8 self-start">
                            <AvatarImage src={avatarUrl} />
                            <AvatarFallback className="bg-primary text-primary-foreground">{senderInitial}</AvatarFallback>
                          </Avatar>
                        )}
                        <div
                          className={`max-w-[70%] p-3 rounded-lg text-sm shadow ${
                            isFromAdmin
                              ? 'bg-primary text-primary-foreground rounded-br-none'
                              : 'bg-card text-card-foreground border rounded-bl-none'
                          }`}
                        >
                          <p className="font-semibold text-xs mb-0.5">{sender}</p>
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                          <p className="text-xs mt-1 opacity-70 text-right">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        {isFromAdmin && (
                          <Avatar className="h-8 w-8 self-start">
                             <AvatarImage src={avatarUrl} />
                             <AvatarFallback className="bg-accent text-accent-foreground">
                                {adminUser?.name ? adminUser.name.charAt(0).toUpperCase() : <Shield size={16}/>}
                             </AvatarFallback>
                           </Avatar>
                        )}
                      </div>
                    );
                  })}
                </ScrollArea>
              </CardContent>
              <CardFooter className="p-3 border-t">
                <div className="flex gap-2 items-center w-full">
                  <Textarea
                    placeholder={t('sendMessagePlaceholder')}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={2}
                    className="flex-grow"
                    maxLength={1000}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendReply();
                      }
                    }}
                  />
                  <Button onClick={handleSendReply} disabled={!replyText.trim()} className="self-stretch px-4 bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Send size={18} /> <span className="sr-only">{t('sendButton')}</span>
                  </Button>
                </div>
              </CardFooter>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center">
              <Inbox size={48} className="mb-4" />
              <p>{t('selectConversationPrompt')}</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}


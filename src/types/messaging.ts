
export interface UserMessage {
  id: string;
  threadId: string; // Typically user.id for user-admin threads
  senderId: string; // user.id or 'admin'
  senderName: string; // For display
  receiverId: string; // user.id or 'admin'
  content: string;
  timestamp: string; // ISO date string
  isReadByReceiver: boolean;
}

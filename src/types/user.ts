export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  isAdmin?: boolean; 
  role?: 'User' | 'Admin'; // Added for consistency with mockData
}

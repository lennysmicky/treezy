
import type { Tree, Species, HealthStatus, TreeNote, TreeImage, Report } from '@/types/plant';
import type { User as AdminUserType } from '@/types/user'; // Renamed to avoid conflict
import type { UserMessage } from '@/types/messaging'; 

export interface AdminUserForMock extends AdminUserType {
  status: 'Active' | 'Suspended';
  joined: string;
}

export const initialMockAdminUsersData: AdminUserForMock[] = [
  { id: '1', name: 'Alice Wonderland', email: 'alice@example.com', role: 'User', status: 'Active', joined: '2023-01-15', avatarUrl: 'https://placehold.co/100x100.png' },
  { id: 'user@example.com', name: 'Test User', email: 'user@example.com', role: 'User', status: 'Active', joined: '2023-02-20', avatarUrl: 'https://placehold.co/100x100.png' },
  { id: 'admin@example.com', name: 'Admin User', email: 'admin@example.com', role: 'Admin', status: 'Active', joined: '2023-03-10', avatarUrl: 'https://placehold.co/100x100.png' },
  { id: '3', name: 'Charlie Brown', email: 'charlie@example.com', role: 'User', status: 'Suspended', joined: '2023-04-05', avatarUrl: 'https://placehold.co/100x100.png' },
];


export const mockSpecies: Species[] = [
  {
    id: 'species-1',
    commonName: 'Oak Tree',
    scientificName: 'Quercus robur',
    description: 'A large deciduous tree, native to most of Europe west of the Caucasus.',
    imageUrl: 'https://placehold.co/300x200.png',
    careTips: {
      watering: 'Water deeply once a week during dry spells.',
      sunlight: 'Full sun to partial shade.',
      soil: 'Well-drained, loamy soil.',
      pruning: 'Prune in late winter to remove dead or crossing branches.',
    },
  },
  {
    id: 'species-2',
    commonName: 'Pine Tree',
    scientificName: 'Pinus sylvestris',
    description: 'An evergreen coniferous tree growing up to 35 m in height.',
    imageUrl: 'https://placehold.co/300x200.png',
    careTips: {
      watering: 'Tolerates drought once established. Water young trees regularly.',
      sunlight: 'Full sun.',
      soil: 'Adaptable to various soil types, prefers acidic and well-drained.',
      pruning: 'Generally requires little pruning.',
    },
  },
  {
    id: 'species-3',
    commonName: 'Maple Tree',
    scientificName: 'Acer platanoides',
    description: 'A species of maple native to eastern and central Europe and western Asia.',
    imageUrl: 'https://placehold.co/300x200.png',
    careTips: {
        watering: 'Keep soil consistently moist, especially for young trees.',
        sunlight: 'Full sun to partial shade. Some varieties prefer more shade.',
        soil: 'Well-drained, slightly acidic to neutral soil.',
        pruning: 'Prune in late summer or early autumn to minimize sap bleeding.',
      },
  }
];

const mockNotes: TreeNote[] = [
    { id: 'note-1', text: 'Leaves look a bit yellow on the north side.', createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: 'note-2', text: 'New growth observed after spring fertilization.', createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
];

const mockImages: TreeImage[] = [
    { id: 'img-1', url: 'https://placehold.co/600x400.png', caption: 'Full view, Summer 2023', uploadedAt: new Date(Date.now() - 86400000 * 10).toISOString(), dataAiHint: 'tree summer' },
    { id: 'img-2', url: 'https://placehold.co/600x400.png', caption: 'Close up of leaves, Autumn 2023', uploadedAt: new Date(Date.now() - 86400000 * 3).toISOString(), dataAiHint: 'tree leaves' },
];

export const mockTrees: Tree[] = [
  {
    id: 'tree-1',
    name: 'Grand Old Oak',
    species: mockSpecies[0].scientificName,
    plantedAt: new Date(new Date().setFullYear(new Date().getFullYear() - 150)).toISOString().split('T')[0], 
    location: { latitude: 40.7128, longitude: -74.0060, address: 'Central Park, New York' },
    description: 'A magnificent oak tree near the pond. Popular spot for picnics.',
    healthStatus: 'Healthy' as HealthStatus,
    images: [
        { ...mockImages[0], id:'img-1-1', dataAiHint: 'oak tree' },
        { ...mockImages[1], id:'img-1-2', dataAiHint: 'oak leaves' }
    ],
    notes: [
        {...mockNotes[0], id: 'note-1-1'},
        {...mockNotes[1], id: 'note-1-2'}
    ],
    userId: '1', 
    lastCheckedAt: new Date(Date.now() - 86400000 * 7).toISOString(), 
  },
  {
    id: 'tree-2',
    name: 'Backyard Pine',
    species: mockSpecies[1].scientificName,
    plantedAt: new Date(new Date().setFullYear(new Date().getFullYear() - 25)).toISOString().split('T')[0], 
    location: { latitude: 34.0522, longitude: -118.2437, address: 'Residential Area, Los Angeles' },
    description: 'Tall pine in the corner of the yard, provides good shade.',
    healthStatus: 'Requires Attention' as HealthStatus,
     images: [
        { ...mockImages[0], id:'img-2-1', dataAiHint: 'pine tree' }
    ],
    notes: [
        {...mockNotes[0], id: 'note-2-1', text: 'Needles are browning at the tips.'}
    ],
    userId: '1',
    lastCheckedAt: new Date(Date.now() - 86400000 * 14).toISOString(), 
  },
  {
    id: 'tree-3',
    name: 'Street Maple',
    species: mockSpecies[2].scientificName,
    plantedAt: new Date(new Date().setFullYear(new Date().getFullYear() - 15)).toISOString().split('T')[0], 
    location: { latitude: 41.8781, longitude: -87.6298, address: 'Michigan Avenue, Chicago' },
    description: 'A vibrant maple tree planted by the city council.',
    healthStatus: 'Diseased' as HealthStatus,
    userId: 'user@example.com', 
    lastCheckedAt: new Date(Date.now() - 86400000 * 30).toISOString(), 
    notes: [{id: 'note-3-1', text: 'Showing signs of tar spot disease on leaves.', createdAt: new Date(Date.now() - 86400000 * 4).toISOString()}]
  },
];

export interface TreeImageWithHint extends TreeImage {
  dataAiHint?: string;
}

mockImages.forEach((img, i) => {
  (img as TreeImageWithHint).dataAiHint = i % 2 === 0 ? 'tree summer' : 'tree leaves';
});

mockTrees.forEach(tree => {
  if (tree.images) {
    tree.images.forEach((img) => {
      (img as TreeImageWithHint).dataAiHint = tree.species.toLowerCase().includes('oak') ? 'oak tree' : tree.species.toLowerCase().includes('pine') ? 'pine tree' : 'maple tree';
    });
  }
});

export interface ReactivationRequest {
  id: string;
  email: string;
  message: string;
  requestedAt: string; 
  status: 'pending' | 'approved' | 'rejected';
}

export let mockReactivationRequests: ReactivationRequest[] = [];

export let mockUserMessages: UserMessage[] = [
  {
    id: 'msg1',
    threadId: '1', // Alice Wonderland
    senderId: 'admin',
    senderName: 'Admin',
    receiverId: '1',
    content: 'Hello Alice, welcome to My Tree! Let us know if you need help.',
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    isReadByReceiver: false,
  },
  {
    id: 'msg2',
    threadId: '1', // Alice Wonderland
    senderId: '1',
    senderName: 'Alice Wonderland',
    receiverId: 'admin',
    content: 'Thank you! I have a question about oaks.',
    timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
    isReadByReceiver: false,
  },
  {
    id: 'msg3',
    threadId: 'user@example.com', // Test User
    senderId: 'admin',
    senderName: 'Admin',
    receiverId: 'user@example.com',
    content: 'Hi Test User, your Maple tree report is ready.',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
    isReadByReceiver: true, // User has read this one
  },
  {
    id: 'msg4',
    threadId: 'user@example.com', // Test User
    senderId: 'admin',
    senderName: 'Admin',
    receiverId: 'user@example.com',
    content: 'Also, a quick tip for your pine tree health.',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    isReadByReceiver: false, // This one is unread by Test User
  },
  {
    id: 'msg5',
    threadId: '3', // Charlie Brown
    senderId: '3',
    senderName: 'Charlie Brown',
    receiverId: 'admin',
    content: 'I cannot access my account, it says suspended.',
    timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
    isReadByReceiver: true, // Admin read this
  },
  {
    id: 'msg6',
    threadId: '3', // Charlie Brown
    senderId: 'admin',
    senderName: 'Admin',
    receiverId: '3',
    content: 'Hello Charlie, we are looking into your account status.',
    timestamp: new Date(Date.now() - 86400000 * 2.5).toISOString(),
    isReadByReceiver: false, // Charlie has not read this
  }
];

export const mockReports: Report[] = [
  { id: 'report-1', treeId: 'tree-1', treeName: 'Grand Old Oak', reportedByUserId: '1', reason: 'Suspicious activity near the tree, possible vandalism.', status: 'pending', createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 'report-2', treeId: 'tree-3', treeName: 'Street Maple', reportedByUserId: 'user@example.com', reason: 'Tree appears to be leaning dangerously towards the road.', status: 'pending', createdAt: new Date(Date.now() - 86400000 * 1).toISOString() },
  { id: 'report-3', treeId: 'tree-2', treeName: 'Backyard Pine', reportedByUserId: '1', reason: 'Large dead branch that might fall.', status: 'resolved', createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), adminNotes: 'Branch removed.' },
  { id: 'report-4', treeId: 'tree-1', treeName: 'Grand Old Oak', reportedByUserId: '3', reason: 'Graffiti on the trunk.', status: 'pending', createdAt: new Date(Date.now() - 3600000 * 6).toISOString() }, // 6 hours ago
];

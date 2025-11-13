export interface Group {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  createdBy: string;
  createdAt: string;
  members: GroupMember[];
  settings: GroupSettings;
}

export interface GroupMember {
  userId: string;
  username: string;
  fullName?: string;
  avatar?: string;
  role: GroupRole;
  joinedAt: string;
  isActive: boolean;
}

export type GroupRole = 'owner' | 'admin' | 'member';

export interface GroupSettings {
  allowMemberInvites: boolean;
  allowMemberPhotos: boolean;
  allowMemberExpenses: boolean;
  requireApprovalForExpenses: boolean;
  currency: string;
}

export interface GroupInvite {
  id: string;
  groupId: string;
  groupName: string;
  invitedBy: string;
  invitedUsername: string;
  invitedAt: string;
  status: 'pending' | 'accepted' | 'declined';
}

export interface SharedWallet {
  id: string;
  groupId: string;
  totalBalance: number;
  currency: string;
  transactions: WalletTransaction[];
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  userId: string;
  username: string;
  type: 'expense' | 'payment' | 'settlement';
  amount: number;
  description: string;
  category: string;
  date: string;
  splitWith?: string[]; // User IDs to split expense with
  receiptPhoto?: string;
  approvedBy?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface GroupPhoto {
  id: string;
  groupId: string;
  uploadedBy: string;
  username: string;
  imageUri: string;
  description?: string;
  tripId?: string;
  uploadedAt: string;
  likes: string[]; // User IDs who liked
  comments: PhotoComment[];
}

export interface PhotoComment {
  id: string;
  photoId: string;
  userId: string;
  username: string;
  comment: string;
  commentedAt: string;
}

export interface GroupItinerary {
  id: string;
  groupId: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  createdBy: string;
  activities: ItineraryActivity[];
  status: 'draft' | 'confirmed' | 'completed' | 'cancelled';
}

export interface ItineraryActivity {
  id: string;
  itineraryId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime?: string;
  location?: string;
  assignedTo?: string[];
  estimatedCost?: number;
  actualCost?: number;
  status: 'planned' | 'in-progress' | 'completed' | 'cancelled';
}
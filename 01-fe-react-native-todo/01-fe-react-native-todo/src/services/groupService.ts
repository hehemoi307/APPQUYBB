import AsyncStorage from '@react-native-async-storage/async-storage';
import { Group, GroupMember, GroupInvite, SharedWallet, WalletTransaction, GroupPhoto, GroupItinerary } from '../types/Group';

class GroupService {
  private readonly GROUPS_KEY = 'groups';
  private readonly GROUP_INVITES_KEY = 'groupInvites';
  private readonly SHARED_WALLETS_KEY = 'sharedWallets';
  private readonly GROUP_PHOTOS_KEY = 'groupPhotos';
  private readonly GROUP_ITINERARIES_KEY = 'groupItineraries';

  // Group Management
  async createGroup(groupData: Omit<Group, 'id' | 'createdAt' | 'members'>): Promise<Group> {
    try {
      const groups = await this.getAllGroups();
      const newGroup: Group = {
        ...groupData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        members: [
          {
            userId: groupData.createdBy,
            username: 'Creator', // This should be filled from auth context
            role: 'owner',
            joinedAt: new Date().toISOString(),
            isActive: true
          }
        ]
      };

      groups.push(newGroup);
      await AsyncStorage.setItem(this.GROUPS_KEY, JSON.stringify(groups));

      // Create shared wallet for group
      await this.createSharedWallet(newGroup.id);

      return newGroup;
    } catch (error) {
      throw new Error('Không thể tạo nhóm');
    }
  }

  async getAllGroups(): Promise<Group[]> {
    try {
      const data = await AsyncStorage.getItem(this.GROUPS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  async getUserGroups(userId: string): Promise<Group[]> {
    try {
      const groups = await this.getAllGroups();
      return groups.filter(group => 
        group.members.some(member => member.userId === userId && member.isActive)
      );
    } catch (error) {
      return [];
    }
  }

  async getGroupById(groupId: string): Promise<Group | null> {
    try {
      const groups = await this.getAllGroups();
      return groups.find(group => group.id === groupId) || null;
    } catch (error) {
      return null;
    }
  }

  async joinGroup(groupId: string, userId: string, username: string): Promise<boolean> {
    try {
      const groups = await this.getAllGroups();
      const groupIndex = groups.findIndex(group => group.id === groupId);
      
      if (groupIndex === -1) {
        throw new Error('Nhóm không tồn tại');
      }

      // Check if user is already a member
      const existingMember = groups[groupIndex].members.find(
        member => member.userId === userId
      );

      if (existingMember) {
        if (existingMember.isActive) {
          throw new Error('Bạn đã là thành viên của nhóm này');
        } else {
          // Reactivate member
          existingMember.isActive = true;
          existingMember.joinedAt = new Date().toISOString();
        }
      } else {
        // Add new member
        groups[groupIndex].members.push({
          userId,
          username,
          role: 'member',
          joinedAt: new Date().toISOString(),
          isActive: true
        });
      }

      await AsyncStorage.setItem(this.GROUPS_KEY, JSON.stringify(groups));
      return true;
    } catch (error) {
      throw error;
    }
  }

  async leaveGroup(groupId: string, userId: string): Promise<boolean> {
    try {
      const groups = await this.getAllGroups();
      const groupIndex = groups.findIndex(group => group.id === groupId);
      
      if (groupIndex === -1) {
        throw new Error('Nhóm không tồn tại');
      }

      const memberIndex = groups[groupIndex].members.findIndex(
        member => member.userId === userId && member.isActive
      );

      if (memberIndex === -1) {
        throw new Error('Bạn không phải là thành viên của nhóm này');
      }

      // Check if user is owner
      if (groups[groupIndex].members[memberIndex].role === 'owner') {
        throw new Error('Chủ nhóm không thể rời khỏi nhóm. Vui lòng chuyển quyền chủ nhóm trước.');
      }

      // Deactivate member instead of removing
      groups[groupIndex].members[memberIndex].isActive = false;

      await AsyncStorage.setItem(this.GROUPS_KEY, JSON.stringify(groups));
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Shared Wallet Management
  async createSharedWallet(groupId: string): Promise<SharedWallet> {
    try {
      const wallets = await this.getAllSharedWallets();
      const newWallet: SharedWallet = {
        id: `wallet_${groupId}`,
        groupId,
        totalBalance: 0,
        currency: 'VND',
        transactions: []
      };

      wallets.push(newWallet);
      await AsyncStorage.setItem(this.SHARED_WALLETS_KEY, JSON.stringify(wallets));
      return newWallet;
    } catch (error) {
      throw new Error('Không thể tạo ví chung');
    }
  }

  async getAllSharedWallets(): Promise<SharedWallet[]> {
    try {
      const data = await AsyncStorage.getItem(this.SHARED_WALLETS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  async getGroupWallet(groupId: string): Promise<SharedWallet | null> {
    try {
      const wallets = await this.getAllSharedWallets();
      return wallets.find(wallet => wallet.groupId === groupId) || null;
    } catch (error) {
      return null;
    }
  }

  async addTransaction(groupId: string, transaction: Omit<WalletTransaction, 'id' | 'walletId'>): Promise<boolean> {
    try {
      const wallets = await this.getAllSharedWallets();
      const walletIndex = wallets.findIndex(wallet => wallet.groupId === groupId);
      
      if (walletIndex === -1) {
        throw new Error('Ví nhóm không tồn tại');
      }

      const newTransaction: WalletTransaction = {
        ...transaction,
        id: Date.now().toString(),
        walletId: wallets[walletIndex].id,
      };

      wallets[walletIndex].transactions.push(newTransaction);

      // Update balance for approved transactions
      if (newTransaction.status === 'approved') {
        if (newTransaction.type === 'expense') {
          wallets[walletIndex].totalBalance -= newTransaction.amount;
        } else if (newTransaction.type === 'payment') {
          wallets[walletIndex].totalBalance += newTransaction.amount;
        }
      }

      await AsyncStorage.setItem(this.SHARED_WALLETS_KEY, JSON.stringify(wallets));
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Group Photos Management
  async uploadGroupPhoto(groupId: string, photo: Omit<GroupPhoto, 'id' | 'uploadedAt' | 'likes' | 'comments'>): Promise<boolean> {
    try {
      const photos = await this.getAllGroupPhotos();
      const newPhoto: GroupPhoto = {
        ...photo,
        id: Date.now().toString(),
        uploadedAt: new Date().toISOString(),
        likes: [],
        comments: []
      };

      photos.push(newPhoto);
      await AsyncStorage.setItem(this.GROUP_PHOTOS_KEY, JSON.stringify(photos));
      return true;
    } catch (error) {
      throw new Error('Không thể upload ảnh');
    }
  }

  async getAllGroupPhotos(): Promise<GroupPhoto[]> {
    try {
      const data = await AsyncStorage.getItem(this.GROUP_PHOTOS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  async getGroupPhotos(groupId: string): Promise<GroupPhoto[]> {
    try {
      const photos = await this.getAllGroupPhotos();
      return photos.filter(photo => photo.groupId === groupId);
    } catch (error) {
      return [];
    }
  }

  // Group Itinerary Management
  async createItinerary(itinerary: Omit<GroupItinerary, 'id' | 'activities'>): Promise<GroupItinerary> {
    try {
      const itineraries = await this.getAllItineraries();
      const newItinerary: GroupItinerary = {
        ...itinerary,
        id: Date.now().toString(),
        activities: []
      };

      itineraries.push(newItinerary);
      await AsyncStorage.setItem(this.GROUP_ITINERARIES_KEY, JSON.stringify(itineraries));
      return newItinerary;
    } catch (error) {
      throw new Error('Không thể tạo lịch trình');
    }
  }

  async getAllItineraries(): Promise<GroupItinerary[]> {
    try {
      const data = await AsyncStorage.getItem(this.GROUP_ITINERARIES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  async getGroupItineraries(groupId: string): Promise<GroupItinerary[]> {
    try {
      const itineraries = await this.getAllItineraries();
      return itineraries.filter(itinerary => itinerary.groupId === groupId);
    } catch (error) {
      return [];
    }
  }

  // Group Invites
  async sendInvite(groupId: string, invitedBy: string, invitedUsername: string): Promise<boolean> {
    try {
      const invites = await this.getAllInvites();
      const group = await this.getGroupById(groupId);
      
      if (!group) {
        throw new Error('Nhóm không tồn tại');
      }

      const newInvite: GroupInvite = {
        id: Date.now().toString(),
        groupId,
        groupName: group.name,
        invitedBy,
        invitedUsername,
        invitedAt: new Date().toISOString(),
        status: 'pending'
      };

      invites.push(newInvite);
      await AsyncStorage.setItem(this.GROUP_INVITES_KEY, JSON.stringify(invites));
      return true;
    } catch (error) {
      throw error;
    }
  }

  async getAllInvites(): Promise<GroupInvite[]> {
    try {
      const data = await AsyncStorage.getItem(this.GROUP_INVITES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  async getUserInvites(username: string): Promise<GroupInvite[]> {
    try {
      const invites = await this.getAllInvites();
      return invites.filter(invite => 
        invite.invitedUsername === username && invite.status === 'pending'
      );
    } catch (error) {
      return [];
    }
  }

  async respondToInvite(inviteId: string, response: 'accepted' | 'declined', userId?: string, username?: string): Promise<boolean> {
    try {
      const invites = await this.getAllInvites();
      const inviteIndex = invites.findIndex(invite => invite.id === inviteId);
      
      if (inviteIndex === -1) {
        throw new Error('Lời mời không tồn tại');
      }

      invites[inviteIndex].status = response;

      // If accepted and user info provided, join the group
      if (response === 'accepted' && userId && username) {
        await this.joinGroup(invites[inviteIndex].groupId, userId, username);
      }

      await AsyncStorage.setItem(this.GROUP_INVITES_KEY, JSON.stringify(invites));
      return true;
    } catch (error) {
      throw error;
    }
  }
}

export const groupService = new GroupService();
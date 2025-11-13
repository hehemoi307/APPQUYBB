import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { groupService } from '../services/groupService';
import { Group, GroupInvite } from '../types/Group';
import { ImageService } from '../services/imageService';

const GroupsScreen: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [invites, setInvites] = useState<GroupInvite[]>([]);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [newGroupForm, setNewGroupForm] = useState({
    name: '',
    description: '',
    avatar: ''
  });
  const [joinGroupId, setJoinGroupId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserData();
    }
  }, [isAuthenticated, user]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      if (user) {
        const userGroups = await groupService.getUserGroups(user.id);
        const userInvites = await groupService.getUserInvites(user.username);
        setGroups(userGroups);
        setInvites(userInvites);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupForm.name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên nhóm');
      return;
    }

    if (!user) {
      Alert.alert('Lỗi', 'Bạn cần đăng nhập để tạo nhóm');
      return;
    }

    try {
      setLoading(true);
      await groupService.createGroup({
        name: newGroupForm.name,
        description: newGroupForm.description,
        avatar: newGroupForm.avatar,
        createdBy: user.id,
        settings: {
          allowMemberInvites: true,
          allowMemberPhotos: true,
          allowMemberExpenses: true,
          requireApprovalForExpenses: false,
          currency: 'VND'
        }
      });

      setNewGroupForm({ name: '', description: '', avatar: '' });
      setCreateModalVisible(false);
      loadUserData();
      Alert.alert('Thành công', 'Tạo nhóm thành công!');
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể tạo nhóm');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!joinGroupId.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập ID nhóm');
      return;
    }

    if (!user) {
      Alert.alert('Lỗi', 'Bạn cần đăng nhập để tham gia nhóm');
      return;
    }

    try {
      setLoading(true);
      await groupService.joinGroup(joinGroupId, user.id, user.username);
      setJoinGroupId('');
      setJoinModalVisible(false);
      loadUserData();
      Alert.alert('Thành công', 'Tham gia nhóm thành công!');
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể tham gia nhóm');
    } finally {
      setLoading(false);
    }
  };

  const handleRespondToInvite = async (inviteId: string, response: 'accepted' | 'declined') => {
    try {
      setLoading(true);
      await groupService.respondToInvite(inviteId, response, user?.id, user?.username);
      loadUserData();
      
      const message = response === 'accepted' ? 'Đã tham gia nhóm!' : 'Đã từ chối lời mời';
      Alert.alert('Thành công', message);
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể phản hồi lời mời');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectGroupAvatar = () => {
    ImageService.showImagePickerOptions(
      async () => {
        const image = await ImageService.takePhoto();
        if (image) {
          setNewGroupForm(prev => ({ ...prev, avatar: image.uri }));
        }
      },
      async () => {
        const image = await ImageService.pickImage();
        if (image) {
          setNewGroupForm(prev => ({ ...prev, avatar: image.uri }));
        }
      }
    );
  };

  const renderGroupItem = ({ item }: { item: Group }) => {
    const userRole = item.members.find(member => member.userId === user?.id)?.role;
    const activeMembersCount = item.members.filter(member => member.isActive).length;

    return (
      <TouchableOpacity 
        style={styles.groupCard}
        onPress={() => {/* Navigate to group detail */}}
      >
        <View style={styles.groupHeader}>
          {item.avatar ? (
            <Image source={{ uri: item.avatar }} style={styles.groupAvatar} />
          ) : (
            <View style={styles.groupAvatarPlaceholder}>
              <Ionicons name="people" size={24} color="#666" />
            </View>
          )}
          
          <View style={styles.groupInfo}>
            <Text style={styles.groupName}>{item.name}</Text>
            <Text style={styles.groupDescription}>{item.description}</Text>
            <Text style={styles.groupStats}>
              {activeMembersCount} thành viên • {userRole === 'owner' ? 'Chủ nhóm' : 
                userRole === 'admin' ? 'Quản trị' : 'Thành viên'}
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color="#999" />
        </View>
      </TouchableOpacity>
    );
  };

  const renderInviteItem = ({ item }: { item: GroupInvite }) => (
    <View style={styles.inviteCard}>
      <View style={styles.inviteInfo}>
        <Text style={styles.inviteTitle}>Lời mời tham gia nhóm</Text>
        <Text style={styles.inviteGroupName}>{item.groupName}</Text>
        <Text style={styles.inviteFrom}>Từ: {item.invitedBy}</Text>
      </View>
      
      <View style={styles.inviteActions}>
        <TouchableOpacity 
          style={[styles.inviteButton, styles.acceptButton]}
          onPress={() => handleRespondToInvite(item.id, 'accepted')}
        >
          <Text style={styles.acceptButtonText}>Chấp nhận</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.inviteButton, styles.declineButton]}
          onPress={() => handleRespondToInvite(item.id, 'declined')}
        >
          <Text style={styles.declineButtonText}>Từ chối</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!isAuthenticated) {
    return (
      <View style={styles.notAuthenticatedContainer}>
        <Ionicons name="people" size={80} color="#ccc" />
        <Text style={styles.notAuthenticatedText}>
          Vui lòng đăng nhập để xem các nhóm
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Nhóm của tôi</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setJoinModalVisible(true)}
          >
            <Ionicons name="enter" size={24} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setCreateModalVisible(true)}
          >
            <Ionicons name="add" size={24} color="#2196F3" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Invites Section */}
      {invites.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lời mời ({invites.length})</Text>
          <FlatList
            data={invites}
            keyExtractor={(item) => item.id}
            renderItem={renderInviteItem}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      )}

      {/* Groups List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Các nhóm ({groups.length})</Text>
        {groups.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={60} color="#ccc" />
            <Text style={styles.emptyStateText}>Chưa có nhóm nào</Text>
            <Text style={styles.emptyStateSubtext}>Tạo nhóm mới hoặc tham gia nhóm có sẵn</Text>
          </View>
        ) : (
          <FlatList
            data={groups}
            keyExtractor={(item) => item.id}
            renderItem={renderGroupItem}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Create Group Modal */}
      <Modal
        visible={createModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tạo nhóm mới</Text>
              <TouchableOpacity onPress={() => setCreateModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              {/* Avatar Selection */}
              <TouchableOpacity 
                style={styles.avatarSelector}
                onPress={handleSelectGroupAvatar}
              >
                {newGroupForm.avatar ? (
                  <Image source={{ uri: newGroupForm.avatar }} style={styles.selectedAvatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="camera" size={30} color="#666" />
                    <Text style={styles.avatarPlaceholderText}>Chọn ảnh nhóm</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Group Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tên nhóm *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Nhập tên nhóm..."
                  value={newGroupForm.name}
                  onChangeText={(text) => setNewGroupForm(prev => ({ ...prev, name: text }))}
                />
              </View>

              {/* Description */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mô tả</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Mô tả về nhóm..."
                  value={newGroupForm.description}
                  onChangeText={(text) => setNewGroupForm(prev => ({ ...prev, description: text }))}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Actions */}
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setCreateModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Hủy</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.createButton]}
                  onPress={handleCreateGroup}
                  disabled={loading}
                >
                  <Text style={styles.createButtonText}>
                    {loading ? 'Đang tạo...' : 'Tạo nhóm'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Join Group Modal */}
      <Modal
        visible={joinModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setJoinModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tham gia nhóm</Text>
              <TouchableOpacity onPress={() => setJoinModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ID Nhóm</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Nhập ID nhóm..."
                  value={joinGroupId}
                  onChangeText={setJoinGroupId}
                />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setJoinModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Hủy</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.createButton]}
                  onPress={handleJoinGroup}
                  disabled={loading}
                >
                  <Text style={styles.createButtonText}>
                    {loading ? 'Đang tham gia...' : 'Tham gia'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  acceptButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  avatarPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderColor: '#ddd',
    borderRadius: 40,
    borderStyle: 'dashed',
    borderWidth: 2,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  avatarPlaceholderText: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  avatarSelector: {
    alignSelf: 'center',
    marginBottom: 20,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '500',
  },
  container: {
    backgroundColor: '#f8f9fa',
    flex: 1,
  },
  createButton: {
    backgroundColor: '#2196F3',
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  declineButton: {
    backgroundColor: '#f0f0f0',
  },
  declineButtonText: {
    color: '#666',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateSubtext: {
    color: '#999',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    color: '#666',
    fontSize: 18,
    marginTop: 16,
  },
  groupAvatar: {
    borderRadius: 25,
    height: 50,
    width: 50,
  },
  groupAvatarPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  groupCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  groupDescription: {
    color: '#666',
    fontSize: 14,
    marginTop: 2,
  },
  groupHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  groupInfo: {
    flex: 1,
    marginLeft: 12,
  },
  groupName: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  groupStats: {
    color: '#999',
    fontSize: 12,
    marginTop: 4,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
  inviteActions: {
    flexDirection: 'row',
    gap: 8,
  },
  inviteButton: {
    alignItems: 'center',
    borderRadius: 6,
    flex: 1,
    paddingVertical: 8,
  },
  inviteCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    marginRight: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: 280,
  },
  inviteFrom: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
  inviteGroupName: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  inviteInfo: {
    marginBottom: 12,
  },
  inviteTitle: {
    color: '#666',
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 12,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    maxWidth: 400,
    width: '90%',
  },
  modalContent: {
    padding: 20,
  },
  modalHeader: {
    alignItems: 'center',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'center',
  },
  modalTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  notAuthenticatedContainer: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    flex: 1,
    justifyContent: 'center',
  },
  notAuthenticatedText: {
    color: '#666',
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  selectedAvatar: {
    borderRadius: 40,
    height: 80,
    width: 80,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  textInput: {
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    color: '#333',
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});

export default GroupsScreen;
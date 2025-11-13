import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Expense {
  id: string;
  title: string;
  amount: number;
  category: 'food' | 'transport' | 'accommodation' | 'entertainment' | 'shopping' | 'other';
  date: string;
  note?: string;
}

const ExpensesScreen: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: '1',
      title: 'Bữa trưa nhà hàng',
      amount: 250000,
      category: 'food',
      date: '2025-10-01',
      note: 'Nhà hàng hải sản'
    },
    {
      id: '2', 
      title: 'Taxi sân bay',
      amount: 180000,
      category: 'transport',
      date: '2025-10-01',
      note: 'Từ sân bay về khách sạn'
    },
    {
      id: '3',
      title: 'Khách sạn 2 đêm',
      amount: 1200000,
      category: 'accommodation',
      date: '2025-09-30',
      note: 'Khách sạn 4 sao trung tâm'
    }
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [newExpense, setNewExpense] = useState({
    title: '',
    amount: '',
    category: 'other' as Expense['category'],
    note: ''
  });

  const categories = {
    food: { name: 'Ăn uống', icon: 'restaurant-outline', color: '#FF9800' },
    transport: { name: 'Di chuyển', icon: 'car-outline', color: '#2196F3' },
    accommodation: { name: 'Lưu trú', icon: 'bed-outline', color: '#9C27B0' },
    entertainment: { name: 'Giải trí', icon: 'game-controller-outline', color: '#E91E63' },
    shopping: { name: 'Mua sắm', icon: 'bag-outline', color: '#4CAF50' },
    other: { name: 'Khác', icon: 'ellipsis-horizontal-outline', color: '#607D8B' }
  };

  const addExpense = () => {
    if (!newExpense.title || !newExpense.amount) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    const expense: Expense = {
      id: Date.now().toString(),
      title: newExpense.title,
      amount: parseInt(newExpense.amount) || 0,
      category: newExpense.category,
      date: new Date().toISOString().split('T')[0],
      note: newExpense.note
    };

    setExpenses([expense, ...expenses]);
    setNewExpense({ title: '', amount: '', category: 'other', note: '' });
    setModalVisible(false);
    Alert.alert('Thành công', 'Đã thêm khoản chi tiêu!');
  };

  const deleteExpense = (id: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa khoản chi này?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: () => setExpenses(expenses.filter(expense => expense.id !== id)) }
      ]
    );
  };

  const getTotalExpense = () => {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  };

  const getCategoryTotal = (category: Expense['category']) => {
    return expenses
      .filter(expense => expense.category === category)
      .reduce((sum, expense) => sum + expense.amount, 0);
  };

  const renderExpense = ({ item }: { item: Expense }) => (
    <View style={styles.expenseCard}>
      <View style={styles.expenseHeader}>
        <View style={styles.expenseMainInfo}>
          <View style={[styles.categoryIcon, { backgroundColor: categories[item.category].color }]}>
            <Ionicons name={categories[item.category].icon as any} size={20} color="white" />
          </View>
          <View style={styles.expenseDetails}>
            <Text style={styles.expenseTitle}>{item.title}</Text>
            <Text style={styles.expenseCategory}>{categories[item.category].name}</Text>
            {item.note && <Text style={styles.expenseNote}>{item.note}</Text>}
          </View>
        </View>
        <View style={styles.expenseRightInfo}>
          <Text style={styles.expenseAmount}>-{item.amount.toLocaleString()} VND</Text>
          <Text style={styles.expenseDate}>{item.date}</Text>
          <TouchableOpacity onPress={() => deleteExpense(item.id)} style={styles.deleteButton}>
            <Ionicons name="trash-outline" size={16} color="#FF5722" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chi tiêu</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Tổng chi tiêu</Text>
        <Text style={styles.summaryAmount}>{getTotalExpense().toLocaleString()} VND</Text>
        
        <View style={styles.categoryStats}>
          {Object.entries(categories).map(([key, category]) => {
            const total = getCategoryTotal(key as Expense['category']);
            if (total === 0) return null;
            
            return (
              <View key={key} style={styles.categoryStatItem}>
                <View style={[styles.categoryStatIcon, { backgroundColor: category.color }]}>
                  <Ionicons name={category.icon as any} size={14} color="white" />
                </View>
                <Text style={styles.categoryStatText}>{category.name}: {total.toLocaleString()} VND</Text>
              </View>
            );
          })}
        </View>
      </View>

      <FlatList
        data={expenses}
        renderItem={renderExpense}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Thêm khoản chi tiêu</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Tên khoản chi"
              value={newExpense.title}
              onChangeText={(text) => setNewExpense({...newExpense, title: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Số tiền (VND)"
              value={newExpense.amount}
              onChangeText={(text) => setNewExpense({...newExpense, amount: text})}
              keyboardType="numeric"
            />

            <View style={styles.categorySelector}>
              <Text style={styles.categoryLabel}>Danh mục:</Text>
              <View style={styles.categoryOptions}>
                {Object.entries(categories).map(([key, category]) => (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.categoryOption,
                      newExpense.category === key && styles.categoryOptionSelected,
                      { borderColor: category.color }
                    ]}
                    onPress={() => setNewExpense({...newExpense, category: key as Expense['category']})}
                  >
                    <Ionicons name={category.icon as any} size={16} color={category.color} />
                    <Text style={[styles.categoryOptionText, { color: category.color }]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <TextInput
              style={[styles.input, styles.noteInput]}
              placeholder="Ghi chú (không bắt buộc)"
              value={newExpense.note}
              onChangeText={(text) => setNewExpense({...newExpense, note: text})}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.saveButton} onPress={addExpense}>
                <Text style={styles.saveButtonText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  addButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    flex: 1,
    padding: 12,
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  categoryIcon: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  categoryLabel: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  categoryOption: {
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryOptionSelected: {
    backgroundColor: '#e3f2fd',
  },
  categoryOptionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  categoryOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categorySelector: {
    marginBottom: 16,
  },
  categoryStatIcon: {
    alignItems: 'center',
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  categoryStatItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  categoryStatText: {
    color: '#666',
    fontSize: 12,
  },
  categoryStats: {
    gap: 8,
  },
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
  },
  deleteButton: {
    marginTop: 4,
    padding: 4,
  },
  expenseAmount: {
    color: '#FF5722',
    fontSize: 16,
    fontWeight: 'bold',
  },
  expenseCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 2,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  expenseCategory: {
    color: '#666',
    fontSize: 12,
    marginBottom: 4,
  },
  expenseDate: {
    color: '#666',
    fontSize: 12,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  expenseMainInfo: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flex: 1,
    gap: 12,
  },
  expenseNote: {
    color: '#999',
    fontSize: 12,
    fontStyle: 'italic',
  },
  expenseRightInfo: {
    alignItems: 'flex-end',
    gap: 4,
  },
  expenseTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  header: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  headerTitle: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
  },
  input: {
    borderColor: '#ddd',
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    marginBottom: 16,
    padding: 12,
  },
  listContainer: {
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  modalContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    maxHeight: '80%',
    padding: 20,
    width: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  noteInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 8,
    flex: 1,
    padding: 12,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  summaryAmount: {
    color: '#FF5722',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 3,
    margin: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryTitle: {
    color: '#666',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default ExpensesScreen;
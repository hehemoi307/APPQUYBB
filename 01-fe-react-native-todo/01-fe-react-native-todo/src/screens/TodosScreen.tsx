import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { getTodos, createTodo, updateTodo, deleteTodo, TodoItem } from '../services/apiService';

const TodosScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<TodoItem[]>([]);
  const [text, setText] = useState('');

  async function load() {
    setLoading(true);
    try {
      const data = await getTodos();
      setItems(data);
    } catch (err) {
      console.warn('load todos failed', err);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function onAdd() {
    if (!text.trim()) return;
    try {
      const created = await createTodo({ title: text.trim() });
      setItems((prev) => [created, ...prev]);
      setText('');
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tạo todo');
    }
  }

  async function onToggle(item: TodoItem) {
    try {
      const updated = await updateTodo(item.id ?? '', { completed: !item.completed });
      setItems((prev) => prev.map((i) => (i.id == item.id ? { ...i, ...(updated || {}) } : i)));
    } catch (err) {
      console.warn('toggle failed', err);
    }
  }

  async function onRemove(item: TodoItem) {
    try {
      await deleteTodo(item.id ?? '');
      setItems((prev) => prev.filter((i) => i.id != item.id));
    } catch (err) {
      console.warn('delete failed', err);
    }
  }

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Todos (sync with backend)</Text>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="New todo..."
          style={styles.input}
        />
        <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
          <Text style={styles.addText}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <TouchableOpacity onPress={() => onToggle(item)}>
              <Text style={[styles.itemText, item.completed ? styles.done : undefined]}>
                {item.title}
              </Text>
            </TouchableOpacity>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => onRemove(item)}>
                <Text style={styles.remove}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={{ padding: 12 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#101828' },
  inputRow: { flexDirection: 'row', padding: 12 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 8, padding: 10, marginRight: 8 },
  addBtn: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addText: { color: '#fff', fontWeight: '600' },
  itemRow: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  itemText: { fontSize: 16 },
  done: { textDecorationLine: 'line-through', color: '#999' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  remove: { color: '#E53935', fontWeight: '600' },
});

export default TodosScreen;

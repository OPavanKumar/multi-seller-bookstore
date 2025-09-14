import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { booksAPI } from '../../services/api';
import { useUser } from '../../context/UserContext';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const BookListingScreen = ({ navigation }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user, logout } = useUser();

  const fetchBooks = useCallback(async () => {
    try {
      const response = await booksAPI.getSellerBooks(user.id);
      setBooks(response.data.books);
    } catch (error) {
      console.error('Error fetching books:', error);
      Alert.alert('Error', 'Failed to fetch your books');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user.id]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchBooks();
    });
    return unsubscribe;
  }, [navigation, fetchBooks]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBooks();
  };

  const handleDeleteBook = (bookId, bookTitle) => {
    Alert.alert(
      'Delete Book',
      `Are you sure you want to delete "${bookTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteBook(bookId) },
      ]
    );
  };

  const deleteBook = async (bookId) => {
    try {
      await booksAPI.deleteBook(bookId);
      Alert.alert('Success', 'Book deleted successfully');
      fetchBooks();
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to delete book';
      Alert.alert('Error', errorMessage);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout },
      ]
    );
  };

  const renderBookCard = ({ item }) => (
    <View style={{
      backgroundColor: colors.white,
      marginHorizontal: spacing.md,
      marginBottom: spacing.md,
      borderRadius: 12,
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    }}>
      <View style={{ flexDirection: 'row', padding: spacing.md }}>
        <Image
          source={{ 
            uri: item.image_url || 'https://via.placeholder.com/80x100?text=No+Image' 
          }}
          style={{
            width: 60,
            height: 80,
            borderRadius: 8,
            backgroundColor: colors.light,
          }}
          resizeMode="cover"
        />
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: colors.dark, marginBottom: 4 }}>
            {item.title}
          </Text>
          <Text numberOfLines={2} style={{ fontSize: 14, color: colors.gray, marginBottom: 8 }}>
            {item.description || 'No description available'}
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: colors.primary }}>
              ${item.price}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Icon name="inventory" size={14} color={colors.gray} />
              <Text style={{ fontSize: 12, color: colors.gray, marginLeft: 2 }}>
                {item.stock}
              </Text>
            </View>
          </View>
        </View>
      </View>
      
      <View style={{
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: colors.light,
      }}>
        <TouchableOpacity
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.md,
            borderRightWidth: 1,
            borderRightColor: colors.light,
          }}
          onPress={() => navigation.navigate('AddBook', { book: item, isEdit: true })}
        >
          <Icon name="edit" size={18} color={colors.primary} />
          <Text style={{ marginLeft: 4, color: colors.primary, fontWeight: '600' }}>Edit</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.md,
          }}
          onPress={() => handleDeleteBook(item.id, item.title)}
        >
          <Icon name="delete" size={18} color={colors.danger} />
          <Text style={{ marginLeft: 4, color: colors.danger, fontWeight: '600' }}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View style={{
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: spacing.md,
      backgroundColor: colors.white,
      borderBottomWidth: 1,
      borderBottomColor: colors.light,
    }}>
      <View>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.dark }}>
          My Books
        </Text>
        <Text style={{ fontSize: 14, color: colors.gray }}>
          {books.length} books listed
        </Text>
      </View>
      <TouchableOpacity onPress={handleLogout}>
        <Icon name="logout" size={24} color={colors.gray} />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={globalStyles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: spacing.md, color: colors.gray }}>Loading your books...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      {renderHeader()}
      {books.length === 0 ? (
        <View style={globalStyles.emptyContainer}>
          <Icon name="book" size={64} color={colors.gray} />
          <Text style={globalStyles.emptyText}>No books listed yet</Text>
          <TouchableOpacity
            style={[globalStyles.button, { marginTop: spacing.lg }]}
            onPress={() => navigation.navigate('AddBook')}
          >
            <Text style={globalStyles.buttonText}>Add Your First Book</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={books}
          renderItem={renderBookCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingTop: spacing.md }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
      
      <TouchableOpacity
        style={{
          position: 'absolute',
          right: spacing.md,
          bottom: spacing.md,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 4.65,
          elevation: 8,
        }}
        onPress={() => navigation.navigate('AddBook')}
      >
        <Icon name="add" size={24} color={colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default BookListingScreen;
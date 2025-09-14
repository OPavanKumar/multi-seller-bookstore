import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { booksAPI } from '../../services/api';
import { useUser } from '../../context/UserContext';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const StorefrontScreen = ({ navigation }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user, logout } = useUser();

  const fetchBooks = useCallback(async () => {
    try {
      const response = await booksAPI.getAllBooks();
      setBooks(response.data.books);
    } catch (error) {
      console.error('Error fetching books:', error);
      Alert.alert('Error', 'Failed to fetch books');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBooks();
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
    <TouchableOpacity
      style={{
        backgroundColor: colors.white,
        marginHorizontal: spacing.md,
        marginBottom: spacing.md,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
      }}
      onPress={() => navigation.navigate('Product', { bookId: item.id })}
    >
      <Image
        source={{ 
          uri: item.image_url || 'https://via.placeholder.com/300x400?text=No+Image' 
        }}
        style={{
          width: '100%',
          height: 200,
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
          backgroundColor: colors.light,
        }}
        resizeMode="cover"
      />
      <View style={{ padding: spacing.md }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: colors.dark, marginBottom: spacing.sm }}>
          {item.title}
        </Text>
        <Text style={{ fontSize: 14, color: colors.gray, marginBottom: spacing.sm }}>
          by {item.seller_name}
        </Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.primary }}>
            ${item.price}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name="inventory" size={16} color={colors.gray} />
            <Text style={{ fontSize: 14, color: colors.gray, marginLeft: 4 }}>
              {item.stock} available
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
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
          BookStore
        </Text>
        <Text style={{ fontSize: 14, color: colors.gray }}>
          Welcome, {user?.name}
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
        <Text style={{ marginTop: spacing.md, color: colors.gray }}>Loading books...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      {renderHeader()}
      {books.length === 0 ? (
        <View style={globalStyles.emptyContainer}>
          <Icon name="book" size={64} color={colors.gray} />
          <Text style={globalStyles.emptyText}>No books available</Text>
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
    </SafeAreaView>
  );
};

export default StorefrontScreen;
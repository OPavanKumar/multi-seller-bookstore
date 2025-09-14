import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { booksAPI, cartAPI } from '../../services/api';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const ProductScreen = ({ navigation, route }) => {
  const { bookId } = route.params;
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    fetchBook();
  }, [bookId]);

  const fetchBook = async () => {
    try {
      const response = await booksAPI.getBook(bookId);
      setBook(response.data.book);
    } catch (error) {
      console.error('Error fetching book:', error);
      Alert.alert('Error', 'Failed to fetch book details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!book || book.stock <= 0) {
      Alert.alert('Error', 'Book is out of stock');
      return;
    }

    setAddingToCart(true);
    try {
      await cartAPI.addToCart({
        book_id: book.id,
        quantity: 1,
      });
      Alert.alert('Success', 'Book added to cart!');
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to add book to cart';
      Alert.alert('Error', errorMessage);
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <View style={globalStyles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: spacing.md, color: colors.gray }}>Loading book details...</Text>
      </View>
    );
  }

  if (!book) {
    return (
      <View style={globalStyles.centerContainer}>
        <Text>Book not found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.light,
      }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={colors.dark} />
        </TouchableOpacity>
        <Text style={{ fontSize: 18, fontWeight: '600', marginLeft: spacing.md, color: colors.dark }}>
          Book Details
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }}>
        <Image
          source={{ 
            uri: book.image_url || 'https://via.placeholder.com/300x400?text=No+Image' 
          }}
          style={{
            width: '100%',
            height: 300,
            backgroundColor: colors.light,
          }}
          resizeMode="cover"
        />

        <View style={{ padding: spacing.md }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.dark, marginBottom: spacing.sm }}>
            {book.title}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
            <Icon name="person" size={16} color={colors.gray} />
            <Text style={{ fontSize: 16, color: colors.gray, marginLeft: 4 }}>
              by {book.seller_name}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg }}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', color: colors.primary }}>
              ${book.price}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Icon name="inventory" size={16} color={book.stock > 0 ? colors.success : colors.danger} />
              <Text style={{ 
                fontSize: 14, 
                color: book.stock > 0 ? colors.success : colors.danger, 
                marginLeft: 4 
              }}>
                {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
              </Text>
            </View>
          </View>

          {book.description && (
            <View style={{ marginBottom: spacing.lg }}>
              <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: spacing.sm, color: colors.dark }}>
                Description
              </Text>
              <Text style={{ fontSize: 16, lineHeight: 24, color: colors.gray }}>
                {book.description}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              globalStyles.button,
              {
                backgroundColor: book.stock > 0 ? colors.primary : colors.gray,
                marginTop: spacing.lg,
              }
            ]}
            onPress={handleAddToCart}
            disabled={addingToCart || book.stock <= 0}
          >
            {addingToCart ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name="add-shopping-cart" size={20} color={colors.white} />
                <Text style={[globalStyles.buttonText, { marginLeft: spacing.sm }]}>
                  {book.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProductScreen;
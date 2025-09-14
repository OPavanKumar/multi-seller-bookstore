import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { booksAPI } from '../../services/api';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const AddBookScreen = ({ navigation, route }) => {
  const { book, isEdit } = route.params || {};
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && book) {
      setTitle(book.title);
      setDescription(book.description || '');
      setPrice(book.price.toString());
      setStock(book.stock.toString());
      setImageUrl(book.image_url || '');
    }
  }, [isEdit, book]);

  const validateForm = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a book title');
      return false;
    }
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return false;
    }
    if (!stock || isNaN(parseInt(stock)) || parseInt(stock) < 0) {
      Alert.alert('Error', 'Please enter a valid stock quantity');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const bookData = {
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
        stock: parseInt(stock),
        image_url: imageUrl.trim() || null,
      };

      if (isEdit && book) {
        await booksAPI.updateBook(book.id, bookData);
        Alert.alert('Success', 'Book updated successfully!');
      } else {
        await booksAPI.addBook(bookData);
        Alert.alert('Success', 'Book added successfully!');
      }
      
      navigation.goBack();
    } catch (error) {
      const errorMessage = error.response?.data?.error || `Failed to ${isEdit ? 'update' : 'add'} book`;
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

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
          {isEdit ? 'Edit Book' : 'Add New Book'}
        </Text>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.md }}>
          <View style={{ marginBottom: spacing.lg }}>
            <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: spacing.sm, color: colors.dark }}>
              Book Title *
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="Enter book title"
              value={title}
              onChangeText={setTitle}
              autoCapitalize="words"
            />
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: spacing.sm, color: colors.dark }}>
              Description
            </Text>
            <TextInput
              style={globalStyles.textArea}
              placeholder="Enter book description"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={{ flexDirection: 'row', marginBottom: spacing.lg }}>
            <View style={{ flex: 1, marginRight: spacing.sm }}>
              <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: spacing.sm, color: colors.dark }}>
                Price ($) *
              </Text>
              <TextInput
                style={globalStyles.input}
                placeholder="0.00"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
              />
            </View>
            
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: spacing.sm, color: colors.dark }}>
                Stock *
              </Text>
              <TextInput
                style={globalStyles.input}
                placeholder="0"
                value={stock}
                onChangeText={setStock}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: spacing.sm, color: colors.dark }}>
              Image URL
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="https://example.com/book-cover.jpg"
              value={imageUrl}
              onChangeText={setImageUrl}
              keyboardType="url"
              autoCapitalize="none"
            />
            <Text style={{ fontSize: 12, color: colors.gray, marginTop: -spacing.sm }}>
              Optional: Enter a URL for the book cover image
            </Text>
          </View>

          <View style={{ marginBottom: spacing.lg, padding: spacing.md, backgroundColor: colors.light, borderRadius: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
              <Icon name="info" size={16} color={colors.primary} />
              <Text style={{ fontSize: 14, fontWeight: '600', marginLeft: 4, color: colors.primary }}>
                Tips for better listings:
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: colors.gray, lineHeight: 16 }}>
              • Use clear, descriptive titles{'\n'}
              • Write detailed descriptions{'\n'}
              • Set competitive prices{'\n'}
              • Use high-quality cover images{'\n'}
              • Keep accurate stock levels
            </Text>
          </View>

          <TouchableOpacity
            style={[globalStyles.button, { backgroundColor: loading ? colors.gray : colors.primary }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={globalStyles.buttonText}>
                {isEdit ? 'Update Book' : 'Add Book'}
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddBookScreen;
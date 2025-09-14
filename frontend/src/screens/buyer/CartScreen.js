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
import { cartAPI, ordersAPI } from '../../services/api';
import { useUser } from '../../context/UserContext';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const CartScreen = ({ navigation }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [total, setTotal] = useState(0);
  const [placingOrder, setPlacingOrder] = useState(false);
  const { user } = useUser();

  const fetchCart = useCallback(async () => {
    try {
      const response = await cartAPI.getCart();
      setCartItems(response.data.cartItems);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Error fetching cart:', error);
      Alert.alert('Error', 'Failed to fetch cart');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchCart();
    });
    return unsubscribe;
  }, [navigation, fetchCart]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCart();
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(itemId);
      return;
    }

    try {
      await cartAPI.updateCartItem(itemId, { quantity: newQuantity });
      fetchCart();
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update quantity';
      Alert.alert('Error', errorMessage);
    }
  };

  const removeItem = async (itemId) => {
    try {
      await cartAPI.removeFromCart(itemId);
      fetchCart();
    } catch (error) {
      Alert.alert('Error', 'Failed to remove item');
    }
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Error', 'Your cart is empty');
      return;
    }

    Alert.alert(
      'Place Order',
      `Are you sure you want to place this order for $${total.toFixed(2)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Place Order', onPress: placeOrder },
      ]
    );
  };

  const placeOrder = async () => {
    setPlacingOrder(true);
    try {
      await ordersAPI.createOrder();
      Alert.alert('Success', 'Order placed successfully!');
      fetchCart(); // Refresh to show empty cart
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to place order';
      Alert.alert('Error', errorMessage);
    } finally {
      setPlacingOrder(false);
    }
  };

  const renderCartItem = ({ item }) => (
    <View style={{
      backgroundColor: colors.white,
      marginHorizontal: spacing.md,
      marginBottom: spacing.sm,
      borderRadius: 12,
      padding: spacing.md,
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    }}>
      <View style={{ flexDirection: 'row' }}>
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
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.dark, marginBottom: 4 }}>
            {item.title}
          </Text>
          <Text style={{ fontSize: 14, color: colors.gray, marginBottom: 8 }}>
            by {item.seller_name}
          </Text>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: colors.primary }}>
            ${item.price}
          </Text>
        </View>
      </View>
      
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: colors.light,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
          >
            <Icon name="remove" size={18} color={colors.dark} />
          </TouchableOpacity>
          
          <Text style={{ fontSize: 16, fontWeight: '600', marginHorizontal: spacing.md, color: colors.dark }}>
            {item.quantity}
          </Text>
          
          <TouchableOpacity
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
            disabled={item.quantity >= item.stock}
          >
            <Icon name="add" size={18} color={colors.white} />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity
          onPress={() => removeItem(item.id)}
          style={{ padding: 4 }}
        >
          <Icon name="delete" size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>
      
      <Text style={{ fontSize: 14, color: colors.gray, marginTop: 4, textAlign: 'right' }}>
        Subtotal: ${(item.price * item.quantity).toFixed(2)}
      </Text>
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
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.dark }}>
        My Cart
      </Text>
      <Text style={{ fontSize: 14, color: colors.gray }}>
        {cartItems.length} items
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (cartItems.length === 0) return null;

    return (
      <View style={{
        backgroundColor: colors.white,
        padding: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.light,
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
          <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.dark }}>
            Total: ${total.toFixed(2)}
          </Text>
        </View>
        
        <TouchableOpacity
          style={[globalStyles.button, { backgroundColor: placingOrder ? colors.gray : colors.success }]}
          onPress={handlePlaceOrder}
          disabled={placingOrder}
        >
          {placingOrder ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Icon name="shopping-cart" size={20} color={colors.white} />
              <Text style={[globalStyles.buttonText, { marginLeft: spacing.sm }]}>
                Place Order
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={globalStyles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: spacing.md, color: colors.gray }}>Loading cart...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      {renderHeader()}
      {cartItems.length === 0 ? (
        <View style={globalStyles.emptyContainer}>
          <Icon name="shopping-cart" size={64} color={colors.gray} />
          <Text style={globalStyles.emptyText}>Your cart is empty</Text>
          <Text style={{ fontSize: 14, color: colors.gray, marginTop: spacing.sm, textAlign: 'center' }}>
            Browse books and add them to your cart
          </Text>
        </View>
      ) : (
        <FlatList
          data={cartItems}
          renderItem={renderCartItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingTop: spacing.md, paddingBottom: spacing.md }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
      {renderFooter()}
    </SafeAreaView>
  );
};

export default CartScreen;
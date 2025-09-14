import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ordersAPI } from '../../services/api';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const OrderManagementScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      const response = await ordersAPI.getSellerOrders();
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      Alert.alert('Error', 'Failed to fetch orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchOrders();
    });
    return unsubscribe;
  }, [navigation, fetchOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return colors.warning;
      case 'shipped': return colors.primary;
      case 'delivered': return colors.success;
      case 'cancelled': return colors.danger;
      default: return colors.gray;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return 'schedule';
      case 'shipped': return 'local-shipping';
      case 'delivered': return 'check-circle';
      case 'cancelled': return 'cancel';
      default: return 'help';
    }
  };

  const getNextStatus = (currentStatus) => {
    switch (currentStatus) {
      case 'pending': return 'shipped';
      case 'shipped': return 'delivered';
      default: return null;
    }
  };

  const getNextStatusText = (currentStatus) => {
    switch (currentStatus) {
      case 'pending': return 'Mark as Shipped';
      case 'shipped': return 'Mark as Delivered';
      default: return null;
    }
  };

  const updateOrderStatus = async (orderId, newStatus, orderTitle) => {
    Alert.alert(
      'Update Order Status',
      `Are you sure you want to mark "${orderTitle}" as ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Update', 
          onPress: async () => {
            setUpdatingStatus(orderId);
            try {
              await ordersAPI.updateOrderStatus(orderId, newStatus);
              Alert.alert('Success', 'Order status updated successfully');
              fetchOrders();
            } catch (error) {
              const errorMessage = error.response?.data?.error || 'Failed to update order status';
              Alert.alert('Error', errorMessage);
            } finally {
              setUpdatingStatus(null);
            }
          }
        },
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  const renderOrderCard = ({ item }) => {
    const nextStatus = getNextStatus(item.status);
    const nextStatusText = getNextStatusText(item.status);
    const isUpdating = updatingStatus === item.id;

    return (
      <View style={{
        backgroundColor: colors.white,
        marginHorizontal: spacing.md,
        marginBottom: spacing.md,
        borderRadius: 12,
        padding: spacing.md,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: colors.dark }}>
              {item.title}
            </Text>
            <Text style={{ fontSize: 14, color: colors.gray, marginTop: 2 }}>
              Order #{item.id}
            </Text>
          </View>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: getStatusColor(item.status) + '20',
            paddingHorizontal: spacing.sm,
            paddingVertical: 4,
            borderRadius: 12,
          }}>
            <Icon name={getStatusIcon(item.status)} size={14} color={getStatusColor(item.status)} />
            <Text style={{ 
              fontSize: 12, 
              color: getStatusColor(item.status), 
              marginLeft: 4,
              fontWeight: '600',
              textTransform: 'capitalize'
            }}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontSize: 14, color: colors.gray }}>Customer:</Text>
            <Text style={{ fontSize: 14, color: colors.dark, fontWeight: '600' }}>
              {item.buyer_name}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontSize: 14, color: colors.gray }}>Quantity:</Text>
            <Text style={{ fontSize: 14, color: colors.dark, fontWeight: '600' }}>
              {item.quantity}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontSize: 14, color: colors.gray }}>Total:</Text>
            <Text style={{ fontSize: 16, color: colors.primary, fontWeight: 'bold' }}>
              ${parseFloat(item.total_price).toFixed(2)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 14, color: colors.gray }}>Order Date:</Text>
            <Text style={{ fontSize: 12, color: colors.gray }}>
              {formatDate(item.created_at)}
            </Text>
          </View>
        </View>

        {nextStatus && nextStatusText && (
          <TouchableOpacity
            style={[
              globalStyles.button,
              { 
                backgroundColor: isUpdating ? colors.gray : colors.primary,
                paddingVertical: spacing.sm,
              }
            ]}
            onPress={() => updateOrderStatus(item.id, nextStatus, item.title)}
            disabled={isUpdating}
          >
            {isUpdating ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name={getStatusIcon(nextStatus)} size={16} color={colors.white} />
                <Text style={[globalStyles.buttonText, { fontSize: 14, marginLeft: 4 }]}>
                  {nextStatusText}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        {item.status === 'delivered' && (
          <View style={{
            backgroundColor: colors.success + '20',
            padding: spacing.sm,
            borderRadius: 8,
            alignItems: 'center',
          }}>
            <Text style={{ color: colors.success, fontSize: 14, fontWeight: '600' }}>
              ✓ Order Completed
            </Text>
          </View>
        )}

        {item.status === 'cancelled' && (
          <View style={{
            backgroundColor: colors.danger + '20',
            padding: spacing.sm,
            borderRadius: 8,
            alignItems: 'center',
          }}>
            <Text style={{ color: colors.danger, fontSize: 14, fontWeight: '600' }}>
              ✗ Order Cancelled
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderHeader = () => (
    <View style={{
      backgroundColor: colors.white,
      padding: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.light,
    }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.dark }}>
        Order Management
      </Text>
      <Text style={{ fontSize: 14, color: colors.gray }}>
        {orders.length} total orders
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={globalStyles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: spacing.md, color: colors.gray }}>Loading orders...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      {renderHeader()}
      {orders.length === 0 ? (
        <View style={globalStyles.emptyContainer}>
          <Icon name="assignment" size={64} color={colors.gray} />
          <Text style={globalStyles.emptyText}>No orders to manage</Text>
          <Text style={{ fontSize: 14, color: colors.gray, marginTop: spacing.sm, textAlign: 'center' }}>
            Customer orders will appear here for you to manage
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingTop: spacing.md, paddingBottom: spacing.md }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

export default OrderManagementScreen;
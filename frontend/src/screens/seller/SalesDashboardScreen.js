import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ordersAPI } from '../../services/api';
import { useUser } from '../../context/UserContext';
import { globalStyles, colors, spacing } from '../../styles/globalStyles';

const SalesDashboardScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    shippedOrders: 0,
  });
  const { user } = useUser();

  const fetchOrders = useCallback(async () => {
    try {
      const response = await ordersAPI.getSellerOrders();
      const ordersData = response.data.orders;
      setOrders(ordersData);
      
      // Calculate stats
      const totalOrders = ordersData.length;
      const totalRevenue = ordersData.reduce((sum, order) => sum + parseFloat(order.total_price), 0);
      const pendingOrders = ordersData.filter(order => order.status === 'pending').length;
      const shippedOrders = ordersData.filter(order => order.status === 'shipped').length;
      
      setStats({
        totalOrders,
        totalRevenue,
        pendingOrders,
        shippedOrders,
      });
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  const renderStatsCard = (title, value, icon, color = colors.primary) => (
    <View style={{
      flex: 1,
      backgroundColor: colors.white,
      padding: spacing.md,
      margin: spacing.sm,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    }}>
      <Icon name={icon} size={32} color={color} />
      <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.dark, marginTop: spacing.sm }}>
        {title === 'Total Revenue' ? `$${value.toFixed(2)}` : value}
      </Text>
      <Text style={{ fontSize: 12, color: colors.gray, textAlign: 'center' }}>
        {title}
      </Text>
    </View>
  );

  const renderOrderCard = ({ item }) => (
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
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm }}>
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

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
        <View>
          <Text style={{ fontSize: 14, color: colors.gray }}>
            Customer: {item.buyer_name}
          </Text>
          <Text style={{ fontSize: 12, color: colors.gray }}>
            {formatDate(item.created_at)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: colors.primary }}>
            ${parseFloat(item.total_price).toFixed(2)}
          </Text>
          <Text style={{ fontSize: 12, color: colors.gray }}>
            Qty: {item.quantity}
          </Text>
        </View>
      </View>

      {item.status === 'pending' && (
        <TouchableOpacity
          style={{
            backgroundColor: colors.primary,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
            borderRadius: 8,
            alignItems: 'center',
            marginTop: spacing.sm,
          }}
          onPress={() => navigation.navigate('Orders')}
        >
          <Text style={{ color: colors.white, fontWeight: '600' }}>
            Manage Order
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderHeader = () => (
    <View style={{
      backgroundColor: colors.white,
      padding: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.light,
    }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.dark, textAlign: 'center' }}>
        Sales Dashboard
      </Text>
      <Text style={{ fontSize: 14, color: colors.gray, textAlign: 'center' }}>
        Welcome back, {user?.name}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={globalStyles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: spacing.md, color: colors.gray }}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      {renderHeader()}
      
      {/* Stats Cards */}
      <View style={{ 
        flexDirection: 'row', 
        flexWrap: 'wrap', 
        padding: spacing.sm,
        backgroundColor: colors.background,
      }}>
        {renderStatsCard('Total Orders', stats.totalOrders, 'shopping-bag', colors.primary)}
        {renderStatsCard('Total Revenue', stats.totalRevenue, 'attach-money', colors.success)}
      </View>
      
      <View style={{ 
        flexDirection: 'row', 
        flexWrap: 'wrap', 
        paddingHorizontal: spacing.sm,
        paddingBottom: spacing.md,
        backgroundColor: colors.background,
      }}>
        {renderStatsCard('Pending', stats.pendingOrders, 'schedule', colors.warning)}
        {renderStatsCard('Shipped', stats.shippedOrders, 'local-shipping', colors.primary)}
      </View>

      {/* Recent Orders */}
      <View style={{ flex: 1 }}>
        <Text style={{ 
          fontSize: 18, 
          fontWeight: 'bold', 
          color: colors.dark, 
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          backgroundColor: colors.background,
        }}>
          Recent Orders
        </Text>
        
        {orders.length === 0 ? (
          <View style={globalStyles.emptyContainer}>
            <Icon name="receipt" size={64} color={colors.gray} />
            <Text style={globalStyles.emptyText}>No orders yet</Text>
            <Text style={{ fontSize: 14, color: colors.gray, marginTop: spacing.sm, textAlign: 'center' }}>
              Orders will appear here when customers purchase your books
            </Text>
          </View>
        ) : (
          <FlatList
            data={orders.slice(0, 10)} // Show only recent 10 orders
            renderItem={renderOrderCard}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: spacing.md }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {orders.length > 0 && (
        <View style={{ 
          backgroundColor: colors.white, 
          padding: spacing.md,
          borderTopWidth: 1,
          borderTopColor: colors.light,
        }}>
          <TouchableOpacity
            style={globalStyles.secondaryButton}
            onPress={() => navigation.navigate('Orders')}
          >
            <Text style={globalStyles.secondaryButtonText}>View All Orders</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

export default SalesDashboardScreen;
          
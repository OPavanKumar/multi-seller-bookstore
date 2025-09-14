import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Auth Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';

// Buyer Screens
import StorefrontScreen from './src/screens/buyer/StorefrontScreen';
import ProductScreen from './src/screens/buyer/ProductScreen';
import CartScreen from './src/screens/buyer/CartScreen';

// Seller Screens
import BookListingScreen from './src/screens/seller/BookListingScreen';
import AddBookScreen from './src/screens/seller/AddBookScreen';
import SalesDashboardScreen from './src/screens/seller/SalesDashboardScreen';
import OrderManagementScreen from './src/screens/seller/OrderManagementScreen';

import { UserProvider, useUser } from './src/context/UserContext';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Buyer Tab Navigator
const BuyerTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ color, size }) => {
        let iconName;
        if (route.name === 'Storefront') iconName = 'store';
        else if (route.name === 'Cart') iconName = 'shopping-cart';
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#007AFF',
      tabBarInactiveTintColor: 'gray',
      headerShown: false,
    })}>
    <Tab.Screen name="Storefront" component={StorefrontScreen} />
    <Tab.Screen name="Cart" component={CartScreen} />
  </Tab.Navigator>
);

// Seller Tab Navigator
const SellerTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ color, size }) => {
        let iconName;
        if (route.name === 'Books') iconName = 'book';
        else if (route.name === 'Dashboard') iconName = 'dashboard';
        else if (route.name === 'Orders') iconName = 'list';
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#007AFF',
      tabBarInactiveTintColor: 'gray',
      headerShown: false,
    })}>
    <Tab.Screen name="Books" component={BookListingScreen} />
    <Tab.Screen name="Dashboard" component={SalesDashboardScreen} />
    <Tab.Screen name="Orders" component={OrderManagementScreen} />
  </Tab.Navigator>
);

// Auth Stack
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

// Main App Stack
const AppStack = () => {
  const { user } = useUser();

  return (
    <Stack.Navigator>
      {user ? (
        user.role === 'buyer' ? (
          <>
            <Stack.Screen name="BuyerTabs" component={BuyerTabs} options={{ headerShown: false }} />
            <Stack.Screen name="Product" component={ProductScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="SellerTabs" component={SellerTabs} options={{ headerShown: false }} />
            <Stack.Screen name="AddBook" component={AddBookScreen} />
          </>
        )
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
};

// Main App Component
const App = () => {
  return (
    <UserProvider>
      <NavigationContainer>
        <AppStack />
      </NavigationContainer>
    </UserProvider>
  );
};

export default App;
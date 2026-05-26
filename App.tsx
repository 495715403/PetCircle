import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { NotificationProvider } from './src/context/NotificationContext';
import LoginScreen from './src/screens/auth/LoginScreen';
import HomeScreen from './src/screens/home/HomeScreen';
import PetDetailScreen from './src/screens/home/PetDetailScreen';
import PetEditScreen from './src/screens/home/PetEditScreen';
import HealthDashboardScreen from './src/screens/home/HealthDashboardScreen';
import DiaryEditScreen from './src/screens/home/DiaryEditScreen';
import TransferScreen from './src/screens/home/TransferScreen';
import AddPartnerScreen from './src/screens/home/AddPartnerScreen';
import MessagesScreen from './src/screens/messages/MessagesScreen';
import DiscoverScreen from './src/screens/discover/DiscoverScreen';
import PostCreateScreen from './src/screens/community/PostCreateScreen';
import PostDetailScreen from './src/screens/community/PostDetailScreen';
import ProfileScreen from './src/screens/profile/ProfileScreen';
import ProfileEditScreen from './src/screens/profile/ProfileEditScreen';
import FriendsListScreen from './src/screens/friends/FriendsListScreen';
import AddFriendScreen from './src/screens/friends/AddFriendScreen';
import FriendRequestsScreen from './src/screens/friends/FriendRequestsScreen';
import SellerDashboardScreen from './src/screens/seller/SellerDashboardScreen';
import SellerInquiriesScreen from './src/screens/seller/SellerInquiriesScreen';
import SellerStoreScreen from './src/screens/seller/SellerStoreScreen';
import QRCodeScreen from './src/screens/profile/QRCodeScreen';
import SettingsScreen from './src/screens/profile/SettingsScreen';
import LegalScreen from './src/screens/profile/LegalScreen';
import FeedbackScreen from './src/screens/profile/FeedbackScreen';
import PetArchiveScreen from './src/screens/home/PetArchiveScreen';
import ScanScreen from './src/screens/scan/ScanScreen';
import ScanResultScreen from './src/screens/scan/ScanResultScreen';
import ScanLogsScreen from './src/screens/scan/ScanLogsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const HomeStack = createNativeStackNavigator();
const DiscoverStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const ScanStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeList" component={HomeScreen} />
      <HomeStack.Screen
        name="PetDetail"
        component={PetDetailScreen}
        options={{ headerShown: true, title: 'Pet Details', headerTintColor: '#FF8A65' }}
      />
      <HomeStack.Screen
        name="PetEdit"
        component={PetEditScreen}
        options={({ route }: any) => ({
          headerShown: true,
          title: route.params?.pet ? 'Edit Pet' : 'New Pet',
          headerTintColor: '#FF8A65',
        })}
      />
      <HomeStack.Screen
        name="HealthDashboard"
        component={HealthDashboardScreen}
        options={{ headerShown: true, title: 'Health Archive', headerTintColor: '#FF8A65' }}
      />
      <HomeStack.Screen
        name="DiaryEdit"
        component={DiaryEditScreen}
        options={{ headerShown: true, title: 'New Diary', headerTintColor: '#FF8A65' }}
      />
      <HomeStack.Screen
        name="Transfer"
        component={TransferScreen}
        options={{ headerShown: true, title: 'Change Owner', headerTintColor: '#FF8A65' }}
      />
      <HomeStack.Screen
        name="AddPartner"
        component={AddPartnerScreen}
        options={{ headerShown: true, title: 'Add Care Partner', headerTintColor: '#FF8A65' }}
      />
    </HomeStack.Navigator>
  );
}

function DiscoverStackNavigator() {
  return (
    <DiscoverStack.Navigator screenOptions={{ headerShown: false }}>
      <DiscoverStack.Screen name="DiscoverMain" component={DiscoverScreen} />
      <DiscoverStack.Screen
        name="PostCreate"
        component={PostCreateScreen}
        options={{ headerShown: true, title: 'New Post', headerTintColor: '#FF8A65' }}
      />
      <DiscoverStack.Screen
        name="PostDetail"
        component={PostDetailScreen}
        options={{ headerShown: true, title: 'Post', headerTintColor: '#FF8A65' }}
      />
    </DiscoverStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
      <ProfileStack.Screen
        name="ProfileEdit"
        component={ProfileEditScreen}
        options={{ headerShown: true, title: 'Edit Profile', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="FriendsList"
        component={FriendsListScreen}
        options={{ headerShown: true, title: 'Friends', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="AddFriend"
        component={AddFriendScreen}
        options={{ headerShown: true, title: 'Add Friend', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="FriendRequests"
        component={FriendRequestsScreen}
        options={{ headerShown: true, title: 'Friend Requests', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="SellerDashboard"
        component={SellerDashboardScreen}
        options={{ headerShown: true, title: 'Seller Dashboard', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="SellerInquiries"
        component={SellerInquiriesScreen}
        options={{ headerShown: true, title: 'Inquiries', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="SellerStore"
        component={SellerStoreScreen}
        options={{ headerShown: true, title: 'My Shop', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="QRCode"
        component={QRCodeScreen}
        options={{ headerShown: true, title: 'My QR Code', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="ScanLogs"
        component={ScanLogsScreen}
        options={{ headerShown: true, title: 'Scan History', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ headerShown: true, title: 'Settings', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="Legal"
        component={LegalScreen}
        options={{ headerShown: true, title: 'Legal', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="Feedback"
        component={FeedbackScreen}
        options={{ headerShown: true, title: 'Feedback', headerTintColor: '#FF8A65' }}
      />
      <ProfileStack.Screen
        name="PetArchive"
        component={PetArchiveScreen}
        options={{ headerShown: true, title: 'Pet Archives', headerTintColor: '#FF8A65' }}
      />
    </ProfileStack.Navigator>
  );
}

function ScanStackNavigator() {
  return (
    <ScanStack.Navigator screenOptions={{ headerShown: false }}>
      <ScanStack.Screen name="ScanMain" component={ScanScreen} />
      <ScanStack.Screen
        name="ScanResult"
        component={ScanResultScreen}
        options={{ headerShown: true, title: 'Scan Result', headerTintColor: '#FF8A65' }}
      />
    </ScanStack.Navigator>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{ tabBarLabel: 'Pets', tabBarIcon: ({ color }) => <Text style={{ color }}>🐾</Text> }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesScreen}
        options={{ tabBarLabel: 'Messages', tabBarIcon: ({ color }) => <Text style={{ color }}>✉️</Text> }}
      />
      <Tab.Screen
        name="Scan"
        component={ScanStackNavigator}
        options={{ tabBarLabel: 'Scan', tabBarIcon: ({ color }) => <Text style={{ color }}>📷</Text> }}
      />
      <Tab.Screen
        name="Discover"
        component={DiscoverStackNavigator}
        options={{ tabBarLabel: 'Discover', tabBarIcon: ({ color }) => <Text style={{ color }}>🔍</Text> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={{ tabBarLabel: 'Me', tabBarIcon: ({ color }) => <Text style={{ color }}>👤</Text> }}
      />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { isLoggedIn, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#FF8A65" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isLoggedIn ? (
        <Stack.Screen name="Main" component={TabNavigator} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
        <StatusBar style="auto" />
      </NotificationProvider>
    </AuthProvider>
  );
}

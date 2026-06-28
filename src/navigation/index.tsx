import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import HomeScreen from '../screens/HomeScreen';
import SceneDetail from '../screens/SceneDetail';
import AddScene from '../screens/AddScene';
import AddItem from '../screens/AddItem';
import ItemDetail from '../screens/ItemDetail';
import SearchScreen from '../screens/SearchScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const SearchStack = createNativeStackNavigator();

function HomeStackScreen() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="SceneList" component={HomeScreen} options={{ title: '找物' }} />
      <HomeStack.Screen name="SceneDetail" component={SceneDetail} options={{ title: '场景详情' }} />
      <HomeStack.Screen name="AddScene" component={AddScene} options={{ title: '添加场景' }} />
      <HomeStack.Screen name="EditScene" component={AddScene} options={{ title: '编辑场景' }} />
      <HomeStack.Screen name="AddItem" component={AddItem} options={{ title: '添加物品' }} />
      <HomeStack.Screen name="EditItem" component={AddItem} options={{ title: '编辑物品' }} />
      <HomeStack.Screen name="ItemDetail" component={ItemDetail} options={{ title: '物品详情' }} />
    </HomeStack.Navigator>
  );
}

function SearchStackScreen() {
  return (
    <SearchStack.Navigator>
      <SearchStack.Screen name="SearchMain" component={SearchScreen} options={{ title: '搜索' }} />
      <SearchStack.Screen name="ItemDetail" component={ItemDetail} options={{ title: '物品详情' }} />
    </SearchStack.Navigator>
  );
}

export default function AppNavigation() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#2563eb',
          tabBarInactiveTintColor: '#9ca3af',
          headerShown: false,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStackScreen}
          options={{
            title: '首页',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🏠</Text>,
          }}
        />
        <Tab.Screen
          name="Search"
          component={SearchStackScreen}
          options={{
            title: '搜索',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🔍</Text>,
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            title: '我的',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>👤</Text>,
            headerShown: true,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator } from 'react-native';

// Import screens
import HomeScreen from './screens/HomeScreen';
import JournalScreen from './screens/journal/JournalScreen';
import LearnScreen from './screens/learn/LearnScreen';
import RoutineListScreen from './screens/wellness/RoutineListScreen';
import RoutineFlowScreen from './screens/wellness/RoutineFlowScreen';
import RoutineSummaryScreen from './screens/wellness/RoutineSummaryScreen';
import SettingsScreen from './screens/settings/SettingsScreen';
import LoginScreen from './screens/auth/LoginScreen';
import React, { useState, useEffect } from 'react';
import ModuleOverviewScreen from './screens/learn/ModuleOverviewScreen';
import ModuleFlowScreen from './screens/learn/ModuleFlowScreen';
import ModuleSummaryScreen from './screens/learn/ModuleSummaryScreen';

// Import colors
import colors from './constants/colors';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './constants/firebaseConfig';
import { initializeUserDocument } from './utils/firestoreService';

const Tab = createBottomTabNavigator();
const WellnessStack = createStackNavigator();
const LearnStack = createStackNavigator();

// Wrapper components to pass userId to stack screens
function WellnessStackScreen({ userId }) {
  return (
    <WellnessStack.Navigator>
      <WellnessStack.Screen 
        name="RoutineList"
        component={RoutineListScreen}
        options={{ title: 'Wellness Routines' }}
        initialParams={{ userId }}
      />
      <WellnessStack.Screen 
        name="RoutineFlow" 
        component={RoutineFlowScreen} 
        options={{ title: 'Routine' }}
        initialParams={{ userId }}
      />
      <WellnessStack.Screen 
        name="RoutineSummary" 
        component={RoutineSummaryScreen} 
        options={{ title: 'Routine Complete' }}
        initialParams={{ userId }}
      />
    </WellnessStack.Navigator>
  );
}

function LearnStackScreen({ userId }) {
  return (
    <LearnStack.Navigator>
      <LearnStack.Screen 
        name="LearnList" 
        component={LearnScreen} 
        options={{ title: 'Learning Modules' }}
        initialParams={{ userId }}
      />
      <LearnStack.Screen 
        name="ModuleOverview" 
        component={ModuleOverviewScreen} 
        options={{ title: 'Module Overview' }}
        initialParams={{ userId }}
      />
      <LearnStack.Screen 
        name="ModuleFlow" 
        component={ModuleFlowScreen} 
        options={{ title: 'Learning Module' }}
        initialParams={{ userId }}
      />
      <LearnStack.Screen 
        name="ModuleSummary" 
        component={ModuleSummaryScreen} 
        options={{ title: 'Module Complete' }}
        initialParams={{ userId }}
      />
    </LearnStack.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authInitializing, setAuthInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      // Initialize user document in Firestore when user signs in
      if (firebaseUser) {
        try {
          await initializeUserDocument(firebaseUser.uid);
        } catch (error) {
          console.error('Error initializing user document:', error);
        }
      }
      
      setAuthInitializing(false);
    });
    return unsubscribe;
  }, []);

  if (authInitializing) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!user) {
    return (
      <NavigationContainer>
        <LoginScreen />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Journal') {
              iconName = focused ? 'journal' : 'journal-outline';
            } else if (route.name === 'Learn') {
              iconName = focused ? 'book' : 'book-outline';
            } else if (route.name === 'Wellness') {
              iconName = focused ? 'fitness' : 'fitness-outline';
            } else if (route.name === 'Settings') {
              iconName = 'settings-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.text,
          headerShown: true,
          headerStyle: {
            backgroundColor: colors.primary,
          },
          headerTintColor: colors.background,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          tabBarStyle: {
            backgroundColor: colors.background,
            borderTopColor: colors.secondaryBackground,
          },
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          initialParams={{ userId: user.uid }}
        />
        <Tab.Screen 
          name="Journal" 
          component={JournalScreen}
          initialParams={{ userId: user.uid }}
        />
        <Tab.Screen 
          name="Learn" 
          children={() => <LearnStackScreen userId={user.uid} />}
        />
        <Tab.Screen
          name="Wellness"
          children={() => <WellnessStackScreen userId={user.uid} />}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          initialParams={{ userId: user.uid }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

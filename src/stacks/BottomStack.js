import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { Dimensions, Keyboard } from 'react-native';
import { getFocusedRouteNameFromRoute, useNavigation } from '@react-navigation/native';

import HomeStack from './HomeStack';
import DocumentStack from './DocumentStack';
import ResumeStack from './ResumeStack';
import ScanStack from './ScanStack';
import MoreStack from './MoreStack';


const Tab = createBottomTabNavigator();
const { height } = Dimensions.get('window');

const TabBarIcon = (name: string, focused: boolean) => (
  <Icon name={name} size={focused ? 32 : 26} color={focused ? 'white' : 'grey'} />
);

export default function BottomTabs() {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);



  return (
    <>
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={({ route }) => {

           contentStyle: { backgroundColor: 'red' }

          const routeName = getFocusedRouteNameFromRoute(route) ?? '';
          const hideTabScreens = ['Profile','DocumentView','SeriesDetails','Player','Login'];

          const shouldHideTabBar =
            (route.name === 'Home' || route.name === 'Document' || route.name === 'Scan' || route.name === 'Resume' || route.name === 'More') &&
            hideTabScreens.includes(routeName);

          return {
            tabBarStyle: shouldHideTabBar || isKeyboardVisible
              ? { display: 'none' }
              : {
                backgroundColor: '#1D1D4F',
                height:height*0.067,
                elevation: 10,
              
              },
            tabBarItemStyle: {
              paddingTop: 2
            },
            tabBarLabelStyle: {
              fontSize: 13,
              fontWeight: 'bold',
              paddingTop:3
            },
            tabBarIcon: ({ focused }) => {
              let iconName = '';
              switch (route.name) {
                case 'Home':
                  iconName = 'home';
                  break;
                case 'Document':
                  iconName = 'documents';
                  break;
                case 'Scan':
                  iconName = 'scan-sharp';
                  break;
                case 'Resume':
                  iconName = 'newspaper';
                  break;
                case 'More':
                  iconName = 'settings-sharp';
                  break;
              }
              return TabBarIcon(iconName, focused);
            },
            tabBarActiveTintColor: 'white',
            tabBarInactiveTintColor: 'grey',
          };
        }}
      >
        <Tab.Screen name="Home" component={HomeStack} options={{ headerShown: false }} />
        <Tab.Screen name="Document" component={DocumentStack} options={{ headerShown: false }} />
        <Tab.Screen name="Scan" component={ScanStack} options={{ headerShown: false }} />
        <Tab.Screen name="Resume" component={ResumeStack} options={{ headerShown: false }} />
        <Tab.Screen name="More" component={MoreStack} options={{ headerShown: false }} />
      </Tab.Navigator>
    </>
  );
}

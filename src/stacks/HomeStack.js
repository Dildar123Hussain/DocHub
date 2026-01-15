import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from '../screens/Home'
import Profile from '../screens/Profile'
import DocumentView from '../components/DocumentViewer'
import scan from '../screens/Scan'
import BuildResume from '../components/BuildResume'
const HomeStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="HomeScreen" component={Home} options={{ headerShown: false }} />
      <HomeStack.Screen name="Profile" component={Profile} options={{ headerShown: false }} />
      <HomeStack.Screen name="DocumentView" component={DocumentView} options={{ headerShown: false }} />
      <HomeStack.Screen name="scan" component={scan} options={{ headerShown: false }} />
      <HomeStack.Screen name="BuildResume" component={BuildResume} options={{ headerShown: false }} />
    </HomeStack.Navigator>
  );
}
export default HomeStackNavigator
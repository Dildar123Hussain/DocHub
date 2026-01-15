import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Doc from '../screens/Doc'

const HomeStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="Doc" component={Doc} options={{ headerShown: false }} />
    </HomeStack.Navigator>
  );
}
export default HomeStackNavigator


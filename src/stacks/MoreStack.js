import { createNativeStackNavigator } from '@react-navigation/native-stack';
import More from '../screens/More'

const MoreStack = createNativeStackNavigator();

function MoreStackNavigator() {
  return (
    <MoreStack.Navigator>
      <MoreStack.Screen name="MoreScreen" component={More} options={{ headerShown: false }} />
    </MoreStack.Navigator>
  );
}
export default MoreStackNavigator
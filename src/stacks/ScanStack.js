import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Scan from '../screens/Scan'

const ScanStack = createNativeStackNavigator();

function ScanStackNavigator() {
  return (
    <ScanStack.Navigator>
      <ScanStack.Screen name="ScanScreen" component={Scan} options={{ headerShown: false }} />
    </ScanStack.Navigator>
  );
}
export default ScanStackNavigator
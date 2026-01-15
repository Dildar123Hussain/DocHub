import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Resume from '../screens/Resume'

const ResumeStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <ResumeStack.Navigator>
      <ResumeStack.Screen name="ResumeScreen" component={Resume} options={{ headerShown: false }} />
    </ResumeStack.Navigator>
  );
}
export default HomeStackNavigator
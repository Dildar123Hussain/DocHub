import React from "react";
import { Text, View } from "react-native";
import { NavigationContainer } from '@react-navigation/native';

import BottomStack from './src/stacks/BottomStack'
const App = () => {
  return (
    <View style ={{flex:1,backgroundColor:'#FFFFFF'}}>
      <NavigationContainer>
        <BottomStack />
      </NavigationContainer>
    </View>
  )
}
export default App
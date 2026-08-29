# Mobile React Native (Expo) Yuka App Code

Yahan React Native Expo ke mobile app files maujood hain:
- `App.js`: Navigation container (Stack Navigator)
- `HomeScreen.js`: Mobile landing screen with big camera scan button
- `ScannerScreen.js`: Expo Camera barcode scanner implementation for EAN-13
- `ResultScreen.js`: Yuka 0-100 Score display & additives screen
- `ScoreCircle.js`: Circular score badge component for React Native
- `scoreCalculator.js`: Health score calculation helper logic

## How to run on your Mobile Phone:
1. `npx create-expo-app YukaMobileApp`
2. Install camera & navigation dependencies:
   `npx expo install expo-camera @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context`
3. Copy these files into `YukaMobileApp/` and run `npx expo start`!

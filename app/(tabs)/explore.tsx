import { StyleSheet, Image, Platform, View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function TabTwoScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>Activity</Text>
      <Text style={styles.text}>Global rescue stats and activity map coming soon.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  text: {
    color: '#666',
    textAlign: 'center',
  },
});

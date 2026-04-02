import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

const tiles = ['Courses', 'Attendance', 'Performance', 'Payments'];

export default function DashboardScreen() {
  const router = useRouter();
  const { studentId } = useLocalSearchParams<{ studentId?: string }>();
  const formattedStudentId = studentId ?? '00';

  const handleTilePress = (name: string) => {
    console.log(name);

    if (name === 'Courses') {
      router.push({
        pathname: '/courses',
        params: { studentId: formattedStudentId },
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hi, Student {formattedStudentId}</Text>

      <View style={styles.grid}>
        {tiles.map((tile) => (
          <TouchableOpacity
            key={tile}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => handleTilePress(tile)}>
            <Text style={styles.cardText}>{tile}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 24,
    textAlign: 'center',
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
  },
  card: {
    width: '45%',
    minHeight: 110,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d9d9d9',
    backgroundColor: '#f7f7f7',
    padding: 16,
  },
  cardText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
});

import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

const courses = [
  { title: 'DBMS Lab', subtitle: 'Database Management Systems' },
  { title: 'Operating Systems', subtitle: 'System Concepts and Processes' },
  { title: 'Mathematics', subtitle: 'Applied Engineering Mathematics' },
  { title: 'OOP', subtitle: 'Object Oriented Programming' },
];

export default function CoursesScreen() {
  const router = useRouter();
  const { studentId } = useLocalSearchParams<{ studentId?: string }>();

  const handleCoursePress = (title: string, subtitle: string) => {
    router.push({
      pathname: '/course-detail',
      params: { title, subtitle, studentId: studentId ?? '00' },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Courses</Text>

      <View style={styles.grid}>
        {courses.map((course) => (
          <TouchableOpacity
            key={course.title}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => handleCoursePress(course.title, course.subtitle)}>
            <Text style={styles.cardTitle}>{course.title}</Text>
            <Text style={styles.cardSubtitle}>{course.subtitle}</Text>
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
    minHeight: 140,
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d9d9d9',
    backgroundColor: '#f7f7f7',
    padding: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#555',
  },
});

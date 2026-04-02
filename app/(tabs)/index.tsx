import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';

type StudentRecord = {
  prn: string;
  password: string;
  student_id: string;
};

const students: StudentRecord[] = require('@/data/students').students;

export default function HomeScreen() {
  const router = useRouter();
  const [prn, setPrn] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handlePrnChange = (value: string) => {
    const numbersOnly = value.replace(/\D/g, '');
    setPrn(numbersOnly);
  };

  const handleLogin = () => {
    const student = students.find((item) => item.prn === prn);

    if (!student) {
      setMessage('User not found');
      return;
    }

    if (student.password !== password) {
      setMessage('Invalid password');
      return;
    }

    const formattedStudentId = student.student_id.padStart(2, '0').slice(-2);
    setMessage('');

    router.push({
      pathname: '/dashboard',
      params: { studentId: formattedStudentId },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Student Login</Text>

      <TextInput
        value={prn}
        onChangeText={handlePrnChange}
        placeholder="Enter PRN"
        keyboardType="number-pad"
        style={styles.input}
      />

      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Enter password"
        secureTextEntry
        style={styles.input}
      />

      <Button title="Login" onPress={handleLogin} />

      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  message: {
    fontSize: 18,
    textAlign: 'center',
    color: '#cc0000',
  },
});

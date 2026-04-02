import { useEffect, useRef, useState } from 'react';
import { Button, PermissionsAndroid, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BleManager } from 'react-native-ble-plx';

type TabName = 'Announcements' | 'Materials' | 'Attendance';
const bleManager = new BleManager();
const ATTENDANCE_API_URL = 'http://<YOUR_BACKEND_IP>:5000/api/attendance';

export default function CourseDetailScreen() {
  const { title, subtitle, studentId } = useLocalSearchParams<{
    title?: string;
    subtitle?: string;
    studentId?: string;
  }>();
  const [selectedTab, setSelectedTab] = useState<TabName>('Announcements');
  const [status, setStatus] = useState('');
  const [hasMarked, setHasMarked] = useState(false);
  const hasMarkedRef = useRef(false);
  const formattedStudentId = studentId ?? '00';

  useEffect(() => {
    return () => {
      bleManager.stopDeviceScan();
    };
  }, []);

  const markAttendance = async (currentStudentId: string, classroom: string) => {
    try {
      const response = await fetch(ATTENDANCE_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          student_id: currentStudentId,
          classroom,
        }),
      });

      const responseText = await response.text();
      console.log('API response:', response.status, responseText);

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      setStatus('Attendance marked \u2705');
      setHasMarked(true);
      hasMarkedRef.current = true;
    } catch (error) {
      console.log('Attendance API Error:', error);
      setStatus('Error marking attendance');
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    const permissions =
      Platform.Version >= 31
        ? [
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          ]
        : [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];

    const results = await PermissionsAndroid.requestMultiple(permissions);
    console.log('Permission results:', results);

    return permissions.every(
      (permission) => results[permission] === PermissionsAndroid.RESULTS.GRANTED
    );
  };

  const handleStartAttendance = async () => {
    if (hasMarked) {
      setStatus('Attendance marked \u2705');
      return;
    }

    setStatus('Scanning...');

    const permissionsGranted = await requestPermissions();

    if (!permissionsGranted) {
      console.log('BLE Scan Error:', 'Permissions not granted');
      setStatus('Error marking attendance');
      return;
    }

    let bluetoothState = await bleManager.state();
    console.log('Bluetooth state:', bluetoothState);

    if (bluetoothState !== 'PoweredOn' && Platform.OS === 'android') {
      console.log('Turning Bluetooth ON');

      try {
        await bleManager.enable();
        bluetoothState = await bleManager.state();
        console.log('Bluetooth state:', bluetoothState);
      } catch (error) {
        console.log('BLE Scan Error:', error);
        setStatus('Error marking attendance');
        return;
      }
    }

    if (bluetoothState !== 'PoweredOn') {
      console.log('BLE Scan Error:', `Bluetooth is ${bluetoothState}`);
      setStatus('Error marking attendance');
      return;
    }

    bleManager.stopDeviceScan();
    setHasMarked(false);
    hasMarkedRef.current = false;

    bleManager.startDeviceScan(null, null, (error, device) => {
      if (error) {
        console.log('BLE Scan Error:', error);
        setStatus('Error marking attendance');
        return;
      }

      const deviceName = device?.name || device?.localName;

      console.log('Device:', device?.name, device?.localName);

      if (deviceName?.includes('CLASSROOM')) {
        console.log('Classroom detected');
        console.log(deviceName);
        bleManager.stopDeviceScan();

        if (hasMarkedRef.current) {
          return;
        }

        setStatus('Classroom detected');
        void markAttendance(formattedStudentId, deviceName);
      }
    });
  };

  const handleStopAttendance = () => {
    bleManager.stopDeviceScan();
    setStatus('');
    setHasMarked(false);
    hasMarkedRef.current = false;
    console.log('BLE Stopped');
  };

  const renderTabContent = () => {
    if (selectedTab === 'Announcements') {
      return <Text style={styles.contentText}>No announcements</Text>;
    }

    if (selectedTab === 'Materials') {
      return <Text style={styles.contentText}>No materials</Text>;
    }

    return (
      <View style={styles.attendanceContainer}>
        <View style={styles.buttonGroup}>
          <Button title="Start Attendance" onPress={handleStartAttendance} />
          <Button title="Stop" onPress={handleStopAttendance} />
        </View>

        {status ? <Text style={styles.contentText}>{status}</Text> : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title ?? 'Course'}</Text>
      <Text style={styles.subtitle}>{subtitle ?? 'Course details'}</Text>

      <View style={styles.tabRow}>
        {(['Announcements', 'Materials', 'Attendance'] as TabName[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, selectedTab === tab ? styles.activeTabButton : null]}
            activeOpacity={0.8}
            onPress={() => setSelectedTab(tab)}>
            <Text style={[styles.tabText, selectedTab === tab ? styles.activeTabText : null]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.contentBox}>{renderTabContent()}</View>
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
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#555',
    textAlign: 'center',
    marginBottom: 24,
  },
  tabRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d9d9d9',
    backgroundColor: '#f7f7f7',
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: '#e6f0ff',
    borderColor: '#7aa7ff',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  activeTabText: {
    color: '#1f5fd1',
  },
  contentBox: {
    width: '100%',
    minHeight: 180,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d9d9d9',
    backgroundColor: '#fafafa',
    padding: 20,
    justifyContent: 'center',
  },
  contentText: {
    fontSize: 16,
    textAlign: 'center',
  },
  attendanceContainer: {
    gap: 16,
  },
  buttonGroup: {
    gap: 12,
  },
});

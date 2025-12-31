import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { Mic, MicOff } from '@/components/ui/icons';
import { FocusAwareStatusBar, SafeAreaView, ScrollView } from '@/components/ui';

export const VoiceAgent = () => {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const intervalRef = useRef<number | null>(null); // Changed to number for setInterval

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const checkPermissions = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    setHasPermission(status === 'granted');
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please grant microphone permission to record voice');
    }
    return status === 'granted';
  };

  const startRecording = async () => {
    try {
      const permission = await checkPermissions();
      if (!permission) return;

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(recording);
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000) as unknown as number; // Type assertion to handle setInterval return type
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    try {
      if (recording) {
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        console.log('Recording URI:', uri);

        // Here you would typically send the audio to your backend or process it
        // For now, we'll just show an alert
        Alert.alert('Recording Complete', 'Your voice message has been recorded');

        setRecording(null);
        setIsRecording(false);
        setRecordingTime(0);

        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View className="flex-1 justify-center items-center p-4">
      <Text className="text-2xl font-bold mb-8">Voice Agent</Text>

      <View className="items-center mb-8">
        <TouchableOpacity
          onPress={isRecording ? stopRecording : startRecording}
          className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 ${
            isRecording ? 'bg-red-500' : 'bg-blue-500'
          }`}
        >
          {isRecording ? <MicOff color="white" width={40} height={40} /> : <Mic color="white" width={40} height={40} />}
        </TouchableOpacity>

        <Text className="text-xl font-semibold">
          {isRecording ? 'Tap to stop' : 'Tap to start recording'}
        </Text>

        {isRecording && (
          <Text className="text-2xl font-bold mt-2 text-red-500">
            {formatTime(recordingTime)}
          </Text>
        )}
      </View>

      <Text className="text-gray-500 text-center mb-4">
        {isRecording
          ? 'Recording... Release to stop'
          : 'Press the button to start voice recording'}
      </Text>

      <Text className="text-gray-400 text-sm text-center">
        Your voice agent will listen and respond to your voice commands
      </Text>
    </View>
  );
};

export default VoiceAgent;
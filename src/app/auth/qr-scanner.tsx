import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Alert, View, Text, StyleSheet, TouchableOpacity, Image as RNImage, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import jsQR from 'jsqr';

import { Button, FocusAwareStatusBar } from '@/components/ui';
import { CameraSwitch } from '@/components/ui/icons';
import { storeConnectionData } from '@/lib/auth/secure-storage';

const QRScannerScreen = () => {
  const router = useRouter();
  const [facing, setFacing] = useState<'front' | 'back'>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [permissionRequested, setPermissionRequested] = useState(false);

  useEffect(() => {
    if (!permission?.granted && !permissionRequested) {
      requestPermission();
      setPermissionRequested(true);
    }
  }, [permission, permissionRequested]);

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned) return; // جلوگیری از اسکن مجدد
    
    setScanned(true);
    setScannedData(data);
    processScannedData(data);
  };

  const processScannedData = async (data: string) => {
    try {
      // Parse the JSON data from QR code
      const parsedData = JSON.parse(data);
      
      if (parsedData.url && parsedData.secret_key) {
        // Store the connection data securely
        await storeConnectionData(parsedData.url, parsedData.secret_key);
        
        // Navigate to the main app after successful connection
        router.replace('/chat' as any);
      } else {
        Alert.alert('Invalid QR Code', 'The QR code does not contain valid connection data.');
        setScanned(false);
        setScannedData(null);
      }
    } catch (error) {
      console.error('Error parsing QR code data:', error);
      Alert.alert('Invalid QR Code', 'The QR code does not contain valid JSON data.');
      setScanned(false);
      setScannedData(null);
    }
  };

  const handleSelectFromGallery = async () => {
    try {
      // Request permission to access media library
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Permission to access media library is required to select images.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setScanned(true);
        const imageUri = result.assets[0].uri;
        
        try {
          // Fetch the image and decode QR code using jsQR for web compatibility
          const response = await fetch(imageUri);
          const blob = await response.blob();
          
          const reader = new FileReader();
          reader.onload = async (event) => {
            const arrayBuffer = event.target?.result as ArrayBuffer;
            if (!arrayBuffer) {
              Alert.alert('Error', 'Failed to read the selected image.');
              setScanned(false);
              return;
            }

            // Create an Image element to decode the QR code
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');
              if (!context) {
                Alert.alert('Error', 'Failed to create canvas context for QR scanning.');
                setScanned(false);
                return;
              }

              canvas.width = img.width;
              canvas.height = img.height;
              context.drawImage(img, 0, 0, img.width, img.height);
              const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
              
              const code = jsQR(imageData.data, imageData.width, imageData.height);
              if (code) {
                processScannedData(code.data);
              } else {
                Alert.alert('No QR Code Found', 'No QR code was detected in the selected image.');
                setScanned(false);
              }
            };
            
            img.onerror = () => {
              Alert.alert('Error', 'Failed to load the selected image.');
              setScanned(false);
            };
            
            img.src = URL.createObjectURL(new Blob([arrayBuffer]));
          };
          
          reader.onerror = () => {
            Alert.alert('Error', 'Failed to read the selected image.');
            setScanned(false);
          };
          
          reader.readAsArrayBuffer(blob);
        } catch (error) {
          console.error('Error scanning image:', error);
          Alert.alert('Error', 'Failed to scan the selected image. Please ensure the image contains a clear QR code.');
          setScanned(false);
        }
      } else {
        setScanned(false);
      }
    } catch (error) {
      console.error('Error selecting image from gallery:', error);
      Alert.alert('Error', 'Failed to select image from gallery. Please try again.');
      setScanned(false);
    }
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  if (!permission) {
    return <View className="flex-1 bg-black" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 justify-center items-center bg-black p-4">
        <RNImage
          source={require('../../../assets/bg.jpg')}
          className="absolute w-full h-full opacity-30"
        />
        <View className="items-center justify-center">
          <Text className="text-white text-2xl font-bold mb-4 text-center">
            Camera Permission Required
          </Text>
          <Text className="text-white text-center mb-8 px-4">
            We need your permission to use the camera to scan QR codes. This allows you to connect to your box securely.
          </Text>
          <Button
            label="Grant Camera Permission"
            onPress={requestPermission}
            className="w-full max-w-xs"
          />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <FocusAwareStatusBar />
      
      {scanned ? (
        <View className="flex-1 justify-center items-center bg-black">
          <RNImage
            source={require('../../../assets/bg.jpg')}
            className="absolute w-full h-full opacity-30"
          />
          <View className="items-center justify-center">
            <Text className="text-white text-2xl font-bold mb-4">Processing...</Text>
            <Text className="text-white text-center px-4 mb-4">
              Successfully scanned. Connecting to your box...
            </Text>
            <ActivityIndicator size="large" color="#fff" />
          </View>
        </View>
      ) : (
        <>
          <View className="flex-1">
            <CameraView
              facing={facing}
              onBarcodeScanned={handleBarCodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ['qr'],
              }}
              style={StyleSheet.absoluteFillObject}
            />
            
            {/* Scanner overlay with frame */}
            <View className="absolute inset-0 flex items-center justify-center">
              <View className="w-4/5 aspect-square border-4 border-white rounded-xl">
                {/* Corner indicators */}
                <View className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-500" />
                <View className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-500" />
                <View className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-500" />
                <View className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-500" />
              </View>
            </View>
            
            <View className="absolute top-0 left-0 right-0 flex-row justify-between p-4 pt-12">
              <TouchableOpacity
                onPress={() => router.back()}
                className="bg-black bg-opacity-50 rounded-full p-3"
              >
                <Text className="text-white text-xl">✕</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={toggleCameraFacing}
                className="bg-black bg-opacity-50 rounded-full p-3"
              >
                <CameraSwitch color="#FFF" />
              </TouchableOpacity>
            </View>
            
            <View className="absolute bottom-32 left-0 right-0 items-center px-4">
              <View className="bg-black bg-opacity-70 rounded-2xl p-4 mb-4">
                <Text className="text-white text-center text-base">
                  Point your camera at the QR code
                </Text>
                <Text className="text-gray-300 text-center text-sm mt-2">
                  It will scan automatically
                </Text>
              </View>
            </View>
          </View>
          
          <View className="absolute bottom-0 left-0 right-0 p-4 pb-8">
            <Button
              label="Select QR from Gallery"
              onPress={handleSelectFromGallery}
              variant="outline"
              className="py-4"
            />
          </View>
        </>
      )}
    </View>
  );
};

export default QRScannerScreen;
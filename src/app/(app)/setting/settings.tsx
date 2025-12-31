/* eslint-disable react/react-in-jsx-scope */
import { Env } from '@env';
import { useColorScheme } from 'nativewind';
import { useRouter } from 'expo-router';
import React, { useEffect, useState, useRef } from 'react';
import { Alert } from 'react-native';

import { Item } from '@/components/settings/item';
import { ItemsContainer } from '@/components/settings/items-container';
import { LanguageItem } from '@/components/settings/language-item';
import { ThemeItem } from '@/components/settings/theme-item';
import { ChatStorageItem } from '@/components/settings/chat-storage-item';
import { ImportExportItem } from '@/components/settings/import-export-item';
import {
  colors,
  FocusAwareStatusBar,
  ScrollView,
  Text,
  View,
  Button,
  Input
} from '@/components/ui';
import { useModal } from '@/components/ui/modal';
import {
  Wallet,
  Github,
  Rate,
  Share,
  Support,
  Website,
  X
} from '@/components/ui/icons';
import { translate, useAuth } from '@/lib';
import { walletConnectService } from '@/lib/wallet-connect-service';
import { getConnectionData, removeConnectionData } from '@/lib/auth/secure-storage';
import { checkPassword, storePassword } from '@/lib/password-utils';
import { PasswordChangeModal } from '@/components/settings/password-change-modal';

export default function Settings() {
  const router = useRouter();
 const signOut = useAuth.use.signOut();
  const { colorScheme } = useColorScheme();
  const iconColor =
    colorScheme === 'dark' ? colors.neutral[400] : colors.neutral[500];
  const [wallet, setWallet] = useState<any>(null);
  const [boxConnection, setBoxConnection] = useState<{ url: string; secretKey: string } | null>(null);
  const [ethereumBalance, setEthereumBalance] = useState<string | null>(null);
  // Password state variables have been moved to PasswordChangeModal component
  
  const ref = React.useRef<any>(null);

  useEffect(() => {
    // Get wallet connection data
    const walletData = walletConnectService.getConnectionData();
    setWallet(walletData);

    // Get box connection data
    const boxData = getConnectionData();
    if (boxData) {
      boxData.then(setBoxConnection);
    }
  }, []);

  const handleDisconnectWallet = async () => {
    try {
      await walletConnectService.disconnect();
      setWallet(null);
      Alert.alert('Success', 'Wallet disconnected successfully');
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
      Alert.alert('Error', 'Failed to disconnect wallet');
    }
 };

  const handleRemoveBoxConnection = async () => {
   
            try {
              await removeConnectionData();
              setBoxConnection(null);
              // Navigate to box connection screen after removal
              router.push('/auth/connected-to-box' as any);
              Alert.alert('Success', 'Box connection removed successfully');
            } catch (error) {
              console.error('Error removing box connection:', error);
              Alert.alert('Error', 'Failed to remove box connection');
            }

  };

  const handleNavigateToBoxConnection = () => {
    // Navigate to box connection screen
    router.push('/other/setting-box-modal' as any);
  };

  const openPasswordChangeModal = () => {
    if (ref.current && ref.current.present) {
      ref.current.present();
    }
 };

  return (
    <>
      <FocusAwareStatusBar />

      <ScrollView>
        <View className="flex-1 px-4 pt-4">
          <Text className="text-xl font-bold">
            {translate('settings.title')}
          </Text>

          <ItemsContainer title="settings.account">
            <Item
              text={wallet ? "settings.connected_wallet" : "settings.connect_wallet"}
              value={wallet ? `${wallet.address.substring(0, 6)}...${wallet.address.substring(wallet.address.length - 4)}` : translate('settings.not_connected')}
              icon={<Wallet color={iconColor} />}
              onPress={() => {
                if (!wallet) {
                  // Navigate to wallet connection screen
                  router.push('/auth/wallet-connect' as any);
                }
              }}
            />
            {wallet && (
              <Item
                text="settings.ethereum_balance"
                value={ethereumBalance || translate('settings.loading')}
                onPress={() => {
                  // TODO: Implement balance fetching
                  // This would require integrating with a blockchain provider
                  // to fetch the wallet's ETH balance
                }}
              />
            )}
            {wallet && (
              <Item
                text="settings.disconnect_wallet"
                icon={<X color={iconColor} />}
                onPress={handleDisconnectWallet}
              />
            )}
          </ItemsContainer>

          <ItemsContainer title="settings.box_connection">
            <Item
              text={boxConnection ? "settings.connected_to_box" : "settings.connect_to_box"}
              value={boxConnection ? translate('settings.connected') : translate('settings.not_connected')}
              onPress={handleNavigateToBoxConnection}
            />
            {boxConnection && (
              <Item
                text="settings.remove_box_connection"
                onPress={handleRemoveBoxConnection}
              />
            )}
          </ItemsContainer>

          <ItemsContainer title="settings.security">
            <Item
              text="settings.change_password"
              onPress={openPasswordChangeModal}
            />
          </ItemsContainer>

          <ItemsContainer title="settings.generale">
            <LanguageItem />
            <ThemeItem />
            <ChatStorageItem />
            <ImportExportItem />
          </ItemsContainer>

          <ItemsContainer title="settings.about">
            <Item text="settings.app_name" value={Env.NAME} />
            <Item text="settings.version" value={Env.VERSION} />
          </ItemsContainer>

          
          
          <ItemsContainer title="settings.links">
            <Item
              text="settings.github"
              icon={<Github color={iconColor} />}
              onPress={() => {
                // Open GitHub link
                const githubUrl = 'https://github.com/Egregore-ai';
                // Assuming there's a function to open external links
                // If using Expo, you can use Linking.openURL
                if (typeof window !== 'undefined' && window.open) {
                  window.open(githubUrl, '_blank');
                } else {
                  // Fallback for native apps if using Expo
                  // import { Linking } from 'expo-linking' at the top of the file
                  import('expo-linking').then((module) => {
                    module.default.openURL(githubUrl);
                  }).catch(() => {
                    // If Linking fails, you might want to show an error
                    Alert.alert('Error', 'Could not open the GitHub link');
                  });
                }
              }}
            />
       
          </ItemsContainer>

        </View>
      </ScrollView>

      {/* Password Change Modal */}
      <PasswordChangeModal ref={ref} />
    </>
  );
}

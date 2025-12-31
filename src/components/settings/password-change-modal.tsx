import React, { useState, useImperativeHandle } from 'react';
import { Alert } from 'react-native';
import { useColorScheme } from 'nativewind';

import { Button, Input, View, colors } from '@/components/ui';
import { Modal, useModal } from '@/components/ui/modal';
import { translate } from '@/lib';
import { checkPassword, storePassword } from '@/lib/password-utils';

type PasswordChangeModalProps = {
  ref: React.Ref<any>;
};

export const PasswordChangeModal = React.forwardRef<any, {}>((props, ref) => {
  const [step, setStep] = useState<number>(1);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [currentPasswordError, setCurrentPasswordError] = useState('');
  const [newPasswordError, setNewPasswordError] = useState('');
  const [confirmNewPasswordError, setConfirmNewPasswordError] = useState('');
  const [passwordChangeLoading, setPasswordChangeLoading] = useState(false);

  const { colorScheme } = useColorScheme();
  
  const validateCurrentPassword = async (): Promise<boolean> => {
    if (!currentPassword) {
      setCurrentPasswordError(translate('settings.current_password_required'));
      return false;
    }

    const isCurrentPasswordValid = await checkPassword(currentPassword);
    if (!isCurrentPasswordValid) {
      setCurrentPasswordError(translate('settings.current_password_incorrect'));
      return false;
    }

    setCurrentPasswordError('');
    return true;
 };

  const validateNewPassword = (): boolean => {
    let isValid = true;

    // Validate new password
    if (!newPassword) {
      setNewPasswordError(translate('settings.new_password_required'));
      isValid = false;
    } else if (newPassword.length < 6) {
      setNewPasswordError(translate('settings.password_length_error'));
      isValid = false;
    } else {
      setNewPasswordError('');
    }

    // Validate confirm new password
    if (!confirmNewPassword) {
      setConfirmNewPasswordError(translate('settings.confirm_password_required'));
      isValid = false;
    } else if (newPassword !== confirmNewPassword) {
      setConfirmNewPasswordError(translate('settings.passwords_do_not_match'));
      isValid = false;
    } else {
      setConfirmNewPasswordError('');
    }

    return isValid;
  };

  const handleNextStep = async () => {
    if (await validateCurrentPassword()) {
      setStep(2);
    }
  };

 const handleChangePassword = async () => {
    if (!validateNewPassword()) {
      return;
    }

    setPasswordChangeLoading(true);

    try {
      // Change the password
      await storePassword(newPassword);

      // Dismiss the modal after password change
      handleDismiss();
      
      Alert.alert(
        translate('settings.success') || 'Success',
        translate('settings.password_changed_successfully') || 'Password changed successfully',
        [
          {
            text: translate('settings.ok') || 'OK',
            onPress: () => {
              // Fields are already reset by handleDismiss()
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('Error changing password:', error);
      Alert.alert(
        translate('settings.error') || 'Error',
        translate('settings.password_change_failed') || 'Password change failed',
        [
          {
            text: translate('settings.ok') || 'OK',
            onPress: () => {},
          }
        ]
      );
    } finally {
      setPasswordChangeLoading(false);
    }
  };

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setCurrentPasswordError('');
    setNewPasswordError('');
    setConfirmNewPasswordError('');
    setStep(1);
  };

 const { ref: modalRef, present, dismiss } = useModal();

  const handleDismiss = () => {
    resetForm();
    if (dismiss) {
      dismiss();
    }
  };

  const handlePresent = () => {
    resetForm();
    present();
  };

  // Expose the present function via the ref
  React.useImperativeHandle(ref, () => ({
    present: handlePresent,
    dismiss: handleDismiss,
  }));

  return (
    <Modal
      ref={modalRef}
      title={step === 1 ? translate('settings.verify_current_password') : translate('settings.change_password')}
      snapPoints={['40%']}
      backgroundStyle={{
        backgroundColor: colorScheme === 'dark' ? colors.charcoal[950] : colors.white,
      }}
    >
      <View className="flex-1 px-4 py-2">
        {step === 1 ? (
          <>
            <Input
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                if (currentPasswordError) setCurrentPasswordError('');
              }}
              label={translate('settings.current_password')}
              placeholder={translate('settings.enter_current_password')}
              secureTextEntry={true}
              error={currentPasswordError}
              className="mb-4 rounded-lg px-3 py-2"
            />

            <View className="flex-row justify-end mt-4 space-x-2">
              <Button
                label={translate('settings.cancel')}
                onPress={handleDismiss}
                variant="outline"
                className="flex-1"
              />
              <Button
                label={translate('settings.next')}
                onPress={handleNextStep}
                className="flex-1"
              />
            </View>
          </>
        ) : (
          <>
            <Input
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (newPasswordError) setNewPasswordError('');
              }}
              label={translate('settings.new_password')}
              placeholder={translate('settings.enter_new_password')}
              secureTextEntry={true}
              error={newPasswordError}
              className="mb-4 rounded-lg px-3 py-2"
            />

            <Input
              value={confirmNewPassword}
              onChangeText={(text) => {
                setConfirmNewPassword(text);
                if (confirmNewPasswordError) setConfirmNewPasswordError('');
              }}
              label={translate('settings.confirm_new_password')}
              placeholder={translate('settings.enter_confirm_password')}
              secureTextEntry={true}
              error={confirmNewPasswordError}
              className="mb-4 rounded-lg px-3 py-2"
            />

            <View className="flex-row justify-end mt-4 space-x-2">
              <Button
                label={translate('settings.back')}
                onPress={() => setStep(1)}
                variant="outline"
                className="flex-1"
              />
              <Button
                label={passwordChangeLoading ? translate('settings.changing') : translate('settings.change')}
                onPress={handleChangePassword}
                disabled={passwordChangeLoading}
                className="flex-1"
              />
            </View>
          </>
        )}
      </View>
    </Modal>
  );
});

PasswordChangeModal.displayName = 'PasswordChangeModal';
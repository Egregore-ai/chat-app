import * as React from 'react';

import type { OptionType } from '@/components/ui';
import { Options, useModal } from '@/components/ui';
import { useChatStorageType } from '@/lib';
import { translate } from '@/lib';

import { Item } from './item';

export const ChatStorageItem = () => {
  const { chatStorageType, setChatStorageType } = useChatStorageType();
  const modal = useModal();
  const onSelect = React.useCallback(
    (option: OptionType) => {
      setChatStorageType(option.value as 'local' | 'ipfs' | 'fula');
      modal.dismiss();
    },
    [setChatStorageType, modal]
 );

  const storageOptions = React.useMemo(
    () => [
      { label: translate('settings.local_storage'), value: 'local' },
      { label: translate('settings.ipfs_storage'), value: 'ipfs' },
      { label: translate('settings.fula_storage'), value: 'fula' },
    ],
    []
  );

  const selectedStorage = React.useMemo(
    () => storageOptions.find((option) => option.value === chatStorageType),
    [chatStorageType, storageOptions]
  );

  return (
    <>
      <Item
        text="settings.chat_storage"
        value={selectedStorage?.label}
        onPress={modal.present}
      />
      <Options
        ref={modal.ref}
        options={storageOptions}
        onSelect={onSelect}
        value={selectedStorage?.value}
      />
    </>
  );
};
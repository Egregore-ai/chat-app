import type { SvgProps } from 'react-native-svg';
import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const Wallet = ({ color = 'black', size = 24, ...props }: SvgProps) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <Path d="M21 12H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h17" />
    <Path d="M21 6h-8m8 4h-8M5 12v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8" />
    <Path d="M12 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
  </Svg>
);
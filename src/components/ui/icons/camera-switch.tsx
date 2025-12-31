import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const CameraSwitch = ({ color = '#FFF', ...props }: SvgProps) => (
  <Svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    {...props}
  >
    <Path
      d="M7 4H4a2 2 0 0 0-2 2v3m0 6v-3a2 2 0 0 0 2-2H4m16 0h3a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3m-5 13H6a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h12a2 0 0 0 2-2v-1a2 2 0 0 0-2-2Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="m16 10 2-2 2 2m-2-2v6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
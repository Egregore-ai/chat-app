import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const Mic = ({ color, ...props }: SvgProps) => (
  <Svg width={24} height={24} fill="none" viewBox="0 0 24 24" {...props}>
    <Path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 1v6m5 3a5 5 0 0 1-10 0v-2a5 5 0 0 1 10 0v2ZM7 10v2a7 7 0 0 0 10 0v-2M9 21h6"
    />
  </Svg>
);
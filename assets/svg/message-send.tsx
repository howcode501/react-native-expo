import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface MessageSendProps {
  color?: string;
  width?: number;
  height?: number;
}

const MessageSend: React.FC<MessageSendProps> = ({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}) => (
  <Svg
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3.97432 4.05334C3.84747 4.00191 3.70309 3.98476 3.56311 4.01476C3.4275 4.04047 3.30066 4.10905 3.20005 4.20762C3.10382 4.30618 3.0338 4.43045 3.01193 4.56759C2.98569 4.70473 3.00318 4.84189 3.06004 4.96617L5.94717 11.3174H13.0336C13.2173 11.3174 13.3966 11.3903 13.5279 11.5188C13.6591 11.6474 13.7335 11.8231 13.7335 12.0031C13.7335 12.1831 13.6591 12.3588 13.5279 12.4874C13.3966 12.6159 13.2173 12.6888 13.0336 12.6888H5.94717L3.06004 19.04C3.00318 19.1643 2.98569 19.3057 3.01193 19.4386C3.03818 19.5757 3.10382 19.7 3.20005 19.7943C3.29629 19.8929 3.42313 19.9614 3.56311 19.9871C3.70309 20.0129 3.84309 20 3.97432 19.9486L20.9993 12.0502C21.1262 11.9988 3.97432 4.05334 3.97432 4.05334Z"
      fill={color}
    />
  </Svg>
);

export default MessageSend;

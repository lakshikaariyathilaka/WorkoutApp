import { Image, type ImageStyle, type StyleProp } from 'react-native';

// Flat dumbbell silhouette (assets/images/logo.svg is the editable source).
// The PNG is solid black on transparent, so tintColor can recolor it.
const LOGO = require('../../assets/images/logo.png');
const ASPECT_RATIO = 1000 / 440;

type Props = {
  width: number;
  color: string;
  style?: StyleProp<ImageStyle>;
  /** Hide from screen readers when the logo is only decoration. */
  decorative?: boolean;
};

export default function AppLogo({ width, color, style, decorative = false }: Props) {
  return (
    <Image
      source={LOGO}
      resizeMode="contain"
      style={[{ width, height: width / ASPECT_RATIO, tintColor: color }, style]}
      accessible={!decorative}
      accessibilityRole="image"
      accessibilityLabel="WorkoutApp"
    />
  );
}

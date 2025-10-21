import React from 'react';
import { Text as RNText, StyleSheet } from 'react-native';
import { Colors } from '../../constants/Colors';

interface TextProps {
  children: React.ReactNode;
  variant?: 'title' | 'subtitle' | 'body' | 'caption' | 'label';
  color?: string;
  style?: object;
  numberOfLines?: number;
}

export const Text: React.FC<TextProps> = ({
  children,
  variant = 'body',
  color,
  style,
  numberOfLines,
}) => {
  const getTextStyle = () => {
    switch (variant) {
      case 'title':
        return [styles.title, { color: color || Colors.text }];
      case 'subtitle':
        return [styles.subtitle, { color: color || Colors.textLight }];
      case 'body':
        return [styles.body, { color: color || Colors.text }];
      case 'caption':
        return [styles.caption, { color: color || Colors.textLight }];
      case 'label':
        return [styles.label, { color: color || Colors.text }];
      default:
        return [styles.body, { color: color || Colors.text }];
    }
  };

  return (
    <RNText
      style={[getTextStyle(), style]}
      numberOfLines={numberOfLines}
    >
      {children}
    </RNText>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  body: {
    fontSize: 16,
  },
  caption: {
    fontSize: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme } from '@/context/theme-context';

type Props = {
  label: string;
  options: string[];
  selectedValue: string;
  onSelect: (value: string) => void;
  style?: StyleProp<ViewStyle>;
  /** Display text for an option value (defaults to the value itself). */
  getLabel?: (value: string) => string;
};

export default function Dropdown({
  label,
  options,
  selectedValue,
  onSelect,
  style,
  getLabel = (value) => value,
}: Props) {
  const { theme } = useAppTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>

      <Pressable
        style={[
          styles.dropdown,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text style={[styles.optionText, { color: theme.text }]}>
          {getLabel(selectedValue)}
        </Text>
        <Ionicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={theme.muted}
        />
      </Pressable>

      {isOpen && (
        <View
          style={[
            styles.optionsContainer,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {options.map((option) => (
            <Pressable
              key={option}
              style={[styles.option, { borderBottomColor: theme.border }]}
              onPress={() => {
                onSelect(option);
                setIsOpen(false);
              }}
            >
              <Text style={[styles.optionText, { color: theme.text }]}>
                {getLabel(option)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '90%',
    marginBottom: 25,
  },
  label: {
    fontSize: 18,
    marginBottom: 8,
  },
  dropdown: {
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionsContainer: {
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 5,
    overflow: 'hidden',
  },
  option: {
    padding: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionText: {
    fontSize: 16,
  },
});

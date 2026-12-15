import { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { parseDate, toISODate } from '@/utils/workout';

type Props = {
  /** Date in YYYY-MM-DD format. */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

// Date selector: text input on web, native calendar on Android,
// spinner in a modal on iOS.
export default function DateField({ value, onChange, disabled }: Props) {
  const { theme, themeMode } = useAppTheme();
  const { t, locale, formatDate } = useTranslation();
  const [showPicker, setShowPicker] = useState(false);

  if (Platform.OS === 'web') {
    return (
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={theme.muted}
        editable={!disabled}
        style={[
          styles.input,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.text,
          },
        ]}
      />
    );
  }

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    // The Android dialog closes itself, so unmount it after any result.
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }

    if (event.type === 'set' && selected) {
      onChange(toISODate(selected));
    }
  }

  const picker = (
    <DateTimePicker
      value={parseDate(value)}
      mode="date"
      display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
      themeVariant={themeMode}
      locale={locale}
      onChange={handleChange}
    />
  );

  return (
    <>
      <Pressable
        style={[
          styles.calendarBox,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
        onPress={() => setShowPicker(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={t('date.select')}
      >
        <Ionicons name="calendar-outline" size={25} color={theme.muted} />
        <Text style={[styles.dateText, { color: theme.text }]}>
          {formatDate(value)}
        </Text>
        <Text style={[styles.hint, { color: theme.muted }]}>
          {t('date.tapToSelect')}
        </Text>
      </Pressable>

      {showPicker && Platform.OS === 'android' && picker}

      {Platform.OS === 'ios' && (
        <Modal
          visible={showPicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPicker(false)}
        >
          <View style={[styles.modalBackground, { backgroundColor: theme.overlay }]}>
            <View
              style={[styles.pickerContainer, { backgroundColor: theme.surface }]}
            >
              <Text style={[styles.pickerTitle, { color: theme.text }]}>
                {t('date.select')}
              </Text>

              {picker}

              <Pressable
                style={[styles.doneButton, { backgroundColor: theme.accent }]}
                onPress={() => setShowPicker(false)}
              >
                <Text style={{ color: theme.onAccent, fontWeight: '700' }}>
                  {t('common.done')}
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 42,
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 10,
    fontSize: 14,
  },
  calendarBox: {
    height: 100,
    borderWidth: 1,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
  },
  hint: {
    fontSize: 11,
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  pickerContainer: {
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
  doneButton: {
    minWidth: 100,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
});

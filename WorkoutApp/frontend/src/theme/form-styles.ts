import { StyleSheet } from 'react-native';

// Layout shared by the workout and movement form screens (new/edit workout,
// new/edit movement, new movement type). Colors are not set here: screens add
// them from the theme (useAppTheme), so the forms follow light/dark mode.
export const formStyles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 24,
  },
  /** Scrollable or flexible area between the title and the footer. */
  body: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  /** Extra space above a label that follows another field. */
  fieldLabel: {
    marginTop: 24,
  },
  nameLabel: {
    marginTop: 18,
  },
  input: {
    height: 42,
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 10,
    fontSize: 14,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  /** Movement type picker button. */
  dropdown: {
    height: 42,
    borderRadius: 7,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addTypeButton: {
    height: 42,
    borderRadius: 7,
    marginTop: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeList: {
    borderWidth: 1,
    borderRadius: 7,
    marginTop: 4,
  },
  typeOption: {
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  /** Bottom bar with the back (left) and confirm (right) buttons. */
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  actionButton: {
    width: 42,
    height: 42,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

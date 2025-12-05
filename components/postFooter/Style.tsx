import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingTop: 4,
    alignItems: 'center',
  },
  leftSection: {
    flexDirection: 'row',
    gap: 4,
  },
  rightSection: {
    gap: 20,
    flexDirection: 'row',
  },
  actionButton: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    paddingVertical: 8,
  },
  commentButton: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  countText: {
    fontWeight: '400',
    fontSize: 12,
    letterSpacing: 0.5,
  },
});

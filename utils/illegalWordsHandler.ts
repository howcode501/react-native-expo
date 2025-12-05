
export const handleIllegalWordsError = (
  illegalWordsArray: string[],
  setIllegalWords: (words: string[]) => void,
  warningRef: any,
  KeyboardModule: any
) => {
  setIllegalWords(illegalWordsArray);
  // Dismiss keyboard before showing warning
  KeyboardModule.dismiss();
  warningRef.current?.open();
};
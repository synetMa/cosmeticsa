/** Keeps « », ? ! : and ; on the same line as their word, whatever spaces were typed. */
export const frenchSpaces = (text: string): string =>
  text.replace(/\s+([?!:;»])/g, '\u00a0$1').replace(/«\s+/g, '«\u00a0')

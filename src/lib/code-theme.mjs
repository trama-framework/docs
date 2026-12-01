// Syntax colours limited to the brand: bone, grey and the one accent.
// The same palette the website uses for its code examples.
export const codeTheme = {
  name: 'trama',
  type: 'dark',
  colors: {
    'editor.background': '#171717',
    'editor.foreground': '#F2F2F0',
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#A3A3A3' } },
    {
      scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.other'],
      settings: { foreground: '#C8F03C' },
    },
    {
      scope: ['variable', 'variable.other', 'punctuation.definition.variable', 'keyword.operator'],
      settings: { foreground: '#A3A3A3' },
    },
    // In JSON the keys are the structure, so they take the accent.
    { scope: ['support.type.property-name.json'], settings: { foreground: '#C8F03C' } },
  ],
};

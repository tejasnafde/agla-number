// The one place the app's name and contact address live. "Nabbe" is a working title (see docs/name-check.md).
export const BRAND = {
  name: 'Nabbe', email: 'review@tn07.dev', version: '0.1.0', privacy: 'https://tn07.dev/privacy',
  /** Store listings. Empty until the store records exist; Settings then hides "Rate the app". */
  play: '', appStore: '',
} as const;

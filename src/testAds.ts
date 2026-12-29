// True makes a release build use Google's test ad units. scripts/dock-gate.ps1 turns it on in "apk" mode (test phones);
// it stays false here, so store bundles always carry the real units.
export const TEST_ADS: boolean = false;

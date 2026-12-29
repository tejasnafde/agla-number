import type { Route } from './store';
// Each part of the evening is a cloth. Changing cloth floods the screen from the tap (App.tsx).
export const C = {
  haldi: '#FFB71B', rani: '#B5124F', raniD: '#8C0A3A', raniDD: '#6A062B', pista: '#CDE2AE', teal: '#0B5559', tealD: '#083F43', genda: '#F9871A',
  ink: '#2A0A20', ivory: '#FFF6E3', leaf: '#1C6B43',
} as const;
export const F = { num: 'YatraOne_400Regular', t5: 'AnekDevanagari_500Medium', t6: 'AnekDevanagari_600SemiBold', t7: 'AnekDevanagari_700Bold', t8: 'AnekDevanagari_800ExtraBold' } as const;
export const PAPER = ['#FFE588', '#F9C3D2', '#C4E3F2', '#D3E8BE', '#F8CFA2', '#E2D2F0'];
export const CLOTH: Record<Route, string> = {
  first: C.haldi, home: C.haldi, setup: C.haldi, settings: C.haldi, help: C.haldi, licences: C.haldi, results: C.haldi, call: C.rani,
  claim: C.teal, who: C.teal, check: C.teal, paper: C.teal, win: C.genda, tickets: C.pista, ticket: C.pista, code: C.pista, play: C.pista,
};

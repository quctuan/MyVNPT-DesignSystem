import { createContext, useContext } from 'react';
import { defaultNavigator, type SUINavigator } from './tokens';

/**
 * SUINavigator trong SwiftUI đi qua environment. Bản React dùng context tương đương:
 * app chủ bọc cây bằng <SUINavigatorContext.Provider value={...}>.
 */
export const SUINavigatorContext = createContext<SUINavigator>(defaultNavigator);

export function useSUINavigator(): SUINavigator {
  return useContext(SUINavigatorContext);
}

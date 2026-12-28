import { useMemo } from "react";
import type { ReactNode } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import { useAppearanceStore } from "../stores/appearance.store";

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const primaryColor = useAppearanceStore((state) => state.primaryColor);
  const compact = useAppearanceStore((state) => state.compact);
  const borderRadius = useAppearanceStore((state) => state.borderRadius);

  const themeConfig = useMemo(
    () => ({
      algorithm: compact
        ? antdTheme.compactAlgorithm
        : antdTheme.defaultAlgorithm,
      token: { colorPrimary: primaryColor, borderRadius },
    }),
    [compact, primaryColor, borderRadius],
  );

  return <ConfigProvider theme={themeConfig}>{children}</ConfigProvider>;
}

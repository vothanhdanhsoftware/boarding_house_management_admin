import React from "react";
import { Badge, theme } from "antd";
import type { SettingTabKey, SettingTabMeta } from "../../constants";

interface SettingNavProps {
  tabs: SettingTabMeta[];
  activeKey: SettingTabKey;
  /** Các tab đang có thay đổi chưa lưu */
  dirtyKeys: SettingTabKey[];
  onChange: (key: SettingTabKey) => void;
}

// Mobile: thanh cuộn ngang. Desktop (lg+): menu dọc bên trái.
export const SettingNav: React.FC<SettingNavProps> = ({
  tabs,
  activeKey,
  dirtyKeys,
  onChange,
}) => {
  const { token } = theme.useToken();
  return (
  <nav
    aria-label="Nhóm cài đặt"
    className="flex gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1.5 lg:flex-col lg:overflow-visible"
  >
    {tabs.map((tab) => {
      const active = tab.key === activeKey;
      return (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          aria-current={active ? "page" : undefined}
          style={
            active
              ? { background: token.colorPrimaryBg, color: token.colorPrimary }
              : undefined
          }
          className={[
            "flex shrink-0 cursor-pointer items-center gap-3 rounded-md border-0 px-3 py-2.5 text-left transition-colors",
            active ? "" : "bg-transparent text-slate-600 hover:bg-slate-50",
          ].join(" ")}
        >
          <span className="text-base leading-none">{tab.icon}</span>
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-sm font-semibold">
              {tab.label}
              {dirtyKeys.includes(tab.key) && <Badge status="warning" />}
            </span>
            <span className="hidden text-xs font-normal text-slate-400 lg:block">
              {tab.description}
            </span>
          </span>
        </button>
      );
    })}
  </nav>
  );
};

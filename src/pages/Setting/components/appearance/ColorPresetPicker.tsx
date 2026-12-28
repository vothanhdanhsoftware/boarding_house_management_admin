import React from "react";
import { ColorPicker, Flex, Tooltip } from "antd";
import { CheckOutlined } from "@ant-design/icons";
import { PRIMARY_COLOR_PRESETS } from "../../constants";

interface ColorPresetPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export const ColorPresetPicker: React.FC<ColorPresetPickerProps> = ({
  value,
  onChange,
}) => {
  const isPreset = PRIMARY_COLOR_PRESETS.some(
    (preset) => preset.value.toLowerCase() === value.toLowerCase(),
  );

  return (
    <Flex align="center" gap={10} wrap>
      {PRIMARY_COLOR_PRESETS.map((preset) => {
        const active = preset.value.toLowerCase() === value.toLowerCase();
        return (
          <Tooltip key={preset.value} title={preset.label}>
            <button
              type="button"
              aria-label={preset.label}
              aria-pressed={active}
              onClick={() => onChange(preset.value)}
              style={{ background: preset.value }}
              className={[
                "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 text-white transition-transform hover:scale-110",
                active ? "border-slate-800" : "border-white shadow-sm ring-1 ring-slate-200",
              ].join(" ")}
            >
              {active && <CheckOutlined className="text-xs" />}
            </button>
          </Tooltip>
        );
      })}
      <Tooltip title="Màu tùy chọn">
        <span>
          <ColorPicker
            value={value}
            disabledAlpha
            onChangeComplete={(color) => onChange(color.toHexString())}
          >
            <button
              type="button"
              aria-label="Chọn màu tùy chọn"
              className={[
                "h-8 cursor-pointer rounded-full border-2 bg-white px-3 text-xs font-medium text-slate-600",
                isPreset ? "border-slate-200" : "border-slate-800",
              ].join(" ")}
            >
              Tùy chọn
            </button>
          </ColorPicker>
        </span>
      </Tooltip>
    </Flex>
  );
};

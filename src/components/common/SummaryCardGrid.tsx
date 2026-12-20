import React from "react";
import { Card, Flex, Skeleton, Typography } from "antd";
import { createStyles } from "antd-style";

export interface SummaryCardItem {
  key: string;
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  isActive?: boolean;
  onClick?: () => void;
}

interface SummaryCardGridProps {
  items: SummaryCardItem[];
  loading?: boolean;
  clickable?: boolean;
  minCardWidth?: number;
}

const useGridStyles = createStyles((_, minCardWidth: number) => ({
  grid: {
    display: "grid",
    gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${minCardWidth}px), 1fr))`,
    gap: 16,
    marginBottom: 16,
  },
}));

const useCardStyles = createStyles((_, color: string) => ({
  active: {
    borderColor: color,
    backgroundColor: `${color}08`,
    boxShadow: `0 4px 12px ${color}1f`,
  },
  value: { color },
  icon: { color, backgroundColor: `${color}18` },
}));

function SummaryCard({ item, loading, clickable }: {
  item: SummaryCardItem;
  loading?: boolean;
  clickable?: boolean;
}) {
  const { styles } = useCardStyles(item.color);
  return (
    <Card
      className={item.isActive ? styles.active : undefined}
      classNames={{ body: "!px-5 !py-4" }}
      hoverable={clickable && Boolean(item.onClick)}
      onClick={item.onClick}
      role={item.onClick ? "button" : undefined}
      tabIndex={item.onClick ? 0 : undefined}
      aria-pressed={item.onClick ? item.isActive : undefined}
      onKeyDown={(event) => {
        if (item.onClick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          item.onClick();
        }
      }}
    >
      {loading ? (
        <Skeleton active paragraph={{ rows: 1 }} title={false} />
      ) : (
        <Flex align="center" justify="space-between" gap="small">
          <div>
            <Typography.Text type="secondary" className="mb-1 block text-[13px] font-medium">
              {item.title}
            </Typography.Text>
            <div className={`${styles.value} text-[26px] font-bold leading-tight`}>{item.value}</div>
          </div>
          <div className={`${styles.icon} flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl`}>
            {item.icon}
          </div>
        </Flex>
      )}
    </Card>
  );
}

export function SummaryCardGrid({ items, loading, clickable, minCardWidth = 180 }: SummaryCardGridProps) {
  const { styles } = useGridStyles(minCardWidth);
  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <SummaryCard key={item.key} item={item} loading={loading} clickable={clickable} />
      ))}
    </div>
  );
}

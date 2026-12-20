export interface StatusSummary<Status extends string> {
  total: number;
  counts: Record<Status, number>;
}

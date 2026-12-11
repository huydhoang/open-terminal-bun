export type ShortVolumeRow = {
  date: string;
  shortVolume: number;
  shortExemptVolume: number;
  totalVolume: number;
};

export type ShortVolumeQuote = ShortVolumeRow & {
  shortVolumePercent: number;
};

export type InsiderTransaction = {
  filingDate: string;
  transactionDate: string;
  ownerName: string;
  ownerTitle: string | null;
  isDirector: boolean;
  isOfficer: boolean;
  isTenPercentOwner: boolean;
  transactionCode: string;
  acquiredDisposed: "A" | "D" | null;
  shares: number | null;
  pricePerShare: number | null;
  value: number | null;
  sharesOwnedAfter: number | null;
};

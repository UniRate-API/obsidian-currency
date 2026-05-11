export interface UniRateSettings {
	apiKey: string;
	defaultBaseCurrency: string;
	rateDecimals: number;
	moneyDecimals: number;
	cacheTtlMinutes: number;
	historicalCacheTtlHours: number;
	showCurrencyCode: boolean;
}

export const DEFAULT_SETTINGS: UniRateSettings = {
	apiKey: "",
	defaultBaseCurrency: "USD",
	rateDecimals: 4,
	moneyDecimals: 2,
	cacheTtlMinutes: 60,
	historicalCacheTtlHours: 24,
	showCurrencyCode: true,
};

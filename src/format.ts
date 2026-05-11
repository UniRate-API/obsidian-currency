export function formatRate(value: number, decimals: number): string {
	if (!Number.isFinite(value)) return String(value);
	if (decimals < 0) decimals = 0;
	if (decimals > 10) decimals = 10;
	return value.toLocaleString("en-US", {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
		useGrouping: false,
	});
}

export function formatMoney(value: number, currency: string, decimals: number): string {
	const rendered = formatRate(value, decimals);
	return `${rendered} ${currency}`;
}

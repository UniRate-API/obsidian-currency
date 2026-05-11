import { App, PluginSettingTab, Setting } from "obsidian";
import type UniRateCurrencyPlugin from "./main";

export class UniRateSettingTab extends PluginSettingTab {
	constructor(app: App, private plugin: UniRateCurrencyPlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("API key")
			.setDesc("Get a free key at unirateapi.com. Historical rates and commodities require Pro.")
			.addText((t) =>
				t
					.setPlaceholder("ur_…")
					.setValue(this.plugin.settings.apiKey)
					.onChange(async (v) => {
						this.plugin.settings.apiKey = v.trim();
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Default base currency")
			.setDesc("Used when only one currency is given to a command.")
			.addText((t) =>
				t
					.setPlaceholder("USD")
					.setValue(this.plugin.settings.defaultBaseCurrency)
					.onChange(async (v) => {
						this.plugin.settings.defaultBaseCurrency =
							(v || "USD").toUpperCase().trim();
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Rate decimals")
			.setDesc("Decimal places when displaying a rate like 0.9234.")
			.addSlider((s) =>
				s
					.setLimits(0, 8, 1)
					.setValue(this.plugin.settings.rateDecimals)
					.setDynamicTooltip()
					.onChange(async (v) => {
						this.plugin.settings.rateDecimals = v;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Money decimals")
			.setDesc("Decimal places when displaying a converted amount.")
			.addSlider((s) =>
				s
					.setLimits(0, 6, 1)
					.setValue(this.plugin.settings.moneyDecimals)
					.setDynamicTooltip()
					.onChange(async (v) => {
						this.plugin.settings.moneyDecimals = v;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Show currency code")
			.setDesc("Append the target currency code (e.g. '92.34 EUR' vs. '92.34').")
			.addToggle((t) =>
				t
					.setValue(this.plugin.settings.showCurrencyCode)
					.onChange(async (v) => {
						this.plugin.settings.showCurrencyCode = v;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Live-rate cache (minutes)")
			.setDesc("How long to keep a fetched rate before re-fetching. Default 60.")
			.addText((t) =>
				t
					.setPlaceholder("60")
					.setValue(String(this.plugin.settings.cacheTtlMinutes))
					.onChange(async (v) => {
						const n = parseInt(v, 10);
						this.plugin.settings.cacheTtlMinutes = Number.isFinite(n) && n > 0 ? n : 60;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Historical-rate cache (hours)")
			.setDesc(
				"How long to keep a fetched historical rate. Historical rates don't change once a day closes, so 24h is fine.",
			)
			.addText((t) =>
				t
					.setPlaceholder("24")
					.setValue(String(this.plugin.settings.historicalCacheTtlHours))
					.onChange(async (v) => {
						const n = parseInt(v, 10);
						this.plugin.settings.historicalCacheTtlHours =
							Number.isFinite(n) && n > 0 ? n : 24;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Clear cache")
			.setDesc("Force-refresh all rates on next render.")
			.addButton((b) =>
				b.setButtonText("Clear").onClick(() => {
					this.plugin.clearCache();
				}),
			);
	}
}

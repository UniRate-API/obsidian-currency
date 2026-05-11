import { App, Modal, Notice, Setting } from "obsidian";
import type UniRateCurrencyPlugin from "./main";
import { formatMoney, formatRate } from "./format";

export class InsertRateModal extends Modal {
	private from: string;
	private to: string;
	private amount: string = "";
	private dateStr: string = "";

	constructor(
		app: App,
		private plugin: UniRateCurrencyPlugin,
		private onInsert: (markdown: string) => void,
	) {
		super(app);
		this.from = plugin.settings.defaultBaseCurrency || "USD";
		this.to = "EUR";
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl("h3", { text: "Insert exchange rate" });

		new Setting(contentEl).setName("From").addText((t) =>
			t
				.setPlaceholder("USD")
				.setValue(this.from)
				.onChange((v) => {
					this.from = v.toUpperCase().trim();
				}),
		);

		new Setting(contentEl).setName("To").addText((t) =>
			t
				.setPlaceholder("EUR")
				.setValue(this.to)
				.onChange((v) => {
					this.to = v.toUpperCase().trim();
				}),
		);

		new Setting(contentEl)
			.setName("Amount (optional)")
			.setDesc("Leave blank to insert just the rate; otherwise inserts the converted amount.")
			.addText((t) =>
				t.setPlaceholder("100").onChange((v) => {
					this.amount = v.trim();
				}),
			);

		new Setting(contentEl)
			.setName("Date (optional, YYYY-MM-DD)")
			.setDesc("Historical rates require a UniRate Pro plan.")
			.addText((t) =>
				t.setPlaceholder("2024-01-15").onChange((v) => {
					this.dateStr = v.trim();
				}),
			);

		new Setting(contentEl).addButton((b) =>
			b
				.setButtonText("Insert")
				.setCta()
				.onClick(async () => {
					await this.doInsert();
				}),
		);
	}

	private async doInsert(): Promise<void> {
		if (!this.from || !this.to) {
			new Notice("Both 'from' and 'to' currencies are required");
			return;
		}
		const amount = this.amount ? parseFloat(this.amount.replace(",", ".")) : null;
		if (this.amount && !Number.isFinite(amount as number)) {
			new Notice("Amount is not a valid number");
			return;
		}
		const date = this.dateStr || null;

		try {
			const rate = await this.plugin.getRateCached(this.from, this.to, date);
			const settings = this.plugin.settings;
			let md: string;
			if (amount !== null) {
				const result = amount * rate;
				const rendered = settings.showCurrencyCode
					? formatMoney(result, this.to, settings.moneyDecimals)
					: formatRate(result, settings.moneyDecimals);
				md = rendered;
			} else {
				md = formatRate(rate, settings.rateDecimals);
			}
			this.onInsert(md);
			this.close();
		} catch (err) {
			new Notice(`UniRate: ${(err as Error).message}`);
		}
	}

	onClose(): void {
		this.contentEl.empty();
	}
}

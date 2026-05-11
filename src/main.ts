import {
	Editor,
	MarkdownPostProcessorContext,
	MarkdownView,
	Notice,
	Plugin,
} from "obsidian";

import { TTLCache } from "./cache";
import { UniRateClient } from "./client";
import { formatMoney, formatRate } from "./format";
import { InsertRateModal } from "./modals";
import { parseCurrencyExpr } from "./parser";
import { DEFAULT_SETTINGS, UniRateSettings } from "./settings";
import { UniRateSettingTab } from "./settings-tab";

const PENDING_LABEL = "…";

export default class UniRateCurrencyPlugin extends Plugin {
	settings!: UniRateSettings;
	client!: UniRateClient;
	private rateCache = new TTLCache<number>();
	private pending = new Map<string, Promise<number>>();

	async onload(): Promise<void> {
		await this.loadSettings();
		this.client = new UniRateClient(this.settings.apiKey);

		this.addSettingTab(new UniRateSettingTab(this.app, this));

		this.registerMarkdownPostProcessor((el, ctx) => this.processInline(el, ctx));

		this.addCommand({
			id: "insert-rate",
			name: "Insert exchange rate",
			editorCallback: (editor: Editor) => {
				new InsertRateModal(this.app, this, (markdown) => {
					editor.replaceSelection(markdown);
				}).open();
			},
		});

		this.addCommand({
			id: "convert-selection",
			name: "Convert selection (e.g. `100 USD to EUR`)",
			editorCheckCallback: (checking, editor: Editor, _view: MarkdownView) => {
				const sel = editor.getSelection().trim();
				if (!sel) return false;
				const expr = parseCurrencyExpr(sel.replace(/\s+to\s+/i, ":"));
				if (!expr) return false;
				if (checking) return true;
				this.convertAndReplace(editor, expr.from, expr.to, expr.amount ?? 1);
				return true;
			},
		});

		this.addCommand({
			id: "clear-cache",
			name: "Clear rate cache",
			callback: () => this.clearCache(),
		});
	}

	onunload(): void {
		this.rateCache.clear();
		this.pending.clear();
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		this.client.setApiKey(this.settings.apiKey);
	}

	clearCache(): void {
		this.rateCache.clear();
		this.pending.clear();
		new Notice("UniRate: cache cleared");
	}

	async getRateCached(from: string, to: string, date: string | null = null): Promise<number> {
		const key = cacheKey(from, to, date);
		const hit = this.rateCache.get(key);
		if (hit !== undefined) return hit;

		const inflight = this.pending.get(key);
		if (inflight) return inflight;

		const ttlMs = (date
			? this.settings.historicalCacheTtlHours * 60 * 60
			: this.settings.cacheTtlMinutes * 60) * 1000;

		const p = this.client
			.getRate(from, to, date)
			.then((rate) => {
				this.rateCache.set(key, rate, ttlMs);
				return rate;
			})
			.finally(() => {
				this.pending.delete(key);
			});
		this.pending.set(key, p);
		return p;
	}

	private async convertAndReplace(
		editor: Editor,
		from: string,
		to: string,
		amount: number,
	): Promise<void> {
		try {
			const rate = await this.getRateCached(from, to, null);
			const value = amount * rate;
			const rendered = this.settings.showCurrencyCode
				? formatMoney(value, to, this.settings.moneyDecimals)
				: formatRate(value, this.settings.moneyDecimals);
			editor.replaceSelection(rendered);
		} catch (err) {
			new Notice(`UniRate: ${(err as Error).message}`);
		}
	}

	private processInline(el: HTMLElement, _ctx: MarkdownPostProcessorContext): void {
		const codes = el.querySelectorAll("code");
		codes.forEach((code) => {
			if (code.closest("pre")) return;
			if (code.hasAttribute("data-unirate")) return;
			const text = code.textContent ?? "";
			const expr = parseCurrencyExpr(text);
			if (!expr) return;

			const span = document.createElement("span");
			span.addClass("unirate-rate", "unirate-rate--pending");
			span.setText(PENDING_LABEL);
			span.setAttr("title", `UniRate: ${expr.from}→${expr.to}`);
			code.replaceWith(span);
			span.setAttr("data-unirate", "1");

			this.getRateCached(expr.from, expr.to, null)
				.then((rate) => {
					span.removeClass("unirate-rate--pending");
					if (expr.amount !== null) {
						const value = expr.amount * rate;
						span.setText(
							this.settings.showCurrencyCode
								? formatMoney(value, expr.to, this.settings.moneyDecimals)
								: formatRate(value, this.settings.moneyDecimals),
						);
						span.setAttr(
							"title",
							`${expr.amount} ${expr.from} × ${formatRate(rate, this.settings.rateDecimals)} = ${formatRate(value, this.settings.moneyDecimals)} ${expr.to}`,
						);
					} else {
						span.setText(
							this.settings.showCurrencyCode
								? `${formatRate(rate, this.settings.rateDecimals)} ${expr.to}/${expr.from}`
								: formatRate(rate, this.settings.rateDecimals),
						);
						span.setAttr(
							"title",
							`1 ${expr.from} = ${formatRate(rate, this.settings.rateDecimals)} ${expr.to}`,
						);
					}
				})
				.catch((err: Error) => {
					span.removeClass("unirate-rate--pending");
					span.addClass("unirate-rate--error");
					span.setText("⚠");
					span.setAttr("title", `UniRate error: ${err.message}`);
				});
		});
	}
}

function cacheKey(from: string, to: string, date: string | null): string {
	return `${from.toUpperCase()}|${to.toUpperCase()}|${date ?? ""}`;
}

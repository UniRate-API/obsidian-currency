export const requestUrl = jest.fn(async (_opts: unknown) => ({
	status: 200,
	headers: {},
	arrayBuffer: new ArrayBuffer(0),
	text: "{}",
	json: {},
}));

export class Notice {
	constructor(_message: string) {}
}

export class Modal {
	app: unknown;
	contentEl = { empty: () => undefined, createEl: () => undefined };
	constructor(app: unknown) {
		this.app = app;
	}
	open(): void {}
	close(): void {}
}

export class Plugin {
	app: unknown;
	manifest: unknown;
	constructor(app?: unknown, manifest?: unknown) {
		this.app = app;
		this.manifest = manifest;
	}
}

export class PluginSettingTab {
	app: unknown;
	plugin: unknown;
	containerEl: { empty: () => void } = { empty: () => undefined };
	constructor(app: unknown, plugin: unknown) {
		this.app = app;
		this.plugin = plugin;
	}
	display(): void {}
}

export class Setting {
	constructor(_containerEl: unknown) {}
	setName(): this {
		return this;
	}
	setDesc(): this {
		return this;
	}
	addText(): this {
		return this;
	}
	addToggle(): this {
		return this;
	}
	addSlider(): this {
		return this;
	}
	addButton(): this {
		return this;
	}
}

export type App = unknown;
export type Editor = unknown;
export type MarkdownView = unknown;
export type MarkdownPostProcessorContext = unknown;

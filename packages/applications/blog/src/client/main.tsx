import { Layout } from "../ui/components/Layout/Layout";
import { Activity } from "../ui/pages/Activity/Activity";
import {
	item as activityItem,
	link as activityLink,
	list as activityList,
	repository as activityRepository,
	state as activityState,
} from "../ui/pages/Activity/Activity.module.css";
import { Home } from "../ui/pages/Home/Home";
import { Post } from "../ui/pages/Post/Post";
import { PostIndex } from "../ui/pages/PostIndex/PostIndex";
import { Profile } from "../ui/pages/Profile/Profile";
import { FleetDetail } from "../ui/pages/fleet-detail";
import { FleetIndex } from "../ui/pages/fleet-index";

/* oxlint-disable no-unused-expressions -- Referencing each page component keeps
   it in the client bundle, which is what pulls its CSS import into the
   extracted stylesheet. */
Layout;
Activity;
Home;
Post;
Profile;
PostIndex;
FleetDetail;
FleetIndex;
/* oxlint-enable no-unused-expressions */

class ThemeManager {
	private theme: "light" | "dark" | "system" = "system";

	constructor() {
		this.init();
	}

	private init() {
		const savedTheme = localStorage.getItem("theme") as
			| "light"
			| "dark"
			| "system";
		if (savedTheme && ["light", "dark", "system"].includes(savedTheme)) {
			this.theme = savedTheme;
		}

		this.applyTheme();

		window
			.matchMedia("(prefers-color-scheme: dark)")
			.addEventListener("change", () => {
				if (this.theme === "system") {
					this.applyTheme();
				}
			});

		this.setupToggleButtons();

		this.setupAlterEgoFrameSync();
	}

	private getAlterEgoFrame(): HTMLIFrameElement | null {
		return document.querySelector<HTMLIFrameElement>("[data-alterego-frame]");
	}

	private setupAlterEgoFrameSync() {
		const frame = this.getAlterEgoFrame();
		if (!frame) return;
		frame.addEventListener("load", () => this.postThemeToAlterEgo());
		try {
			const url = new URL(frame.src, window.location.href);
			if (url.searchParams.get("theme") !== this.getResolvedTheme()) {
				url.searchParams.set("theme", this.getResolvedTheme());
				frame.src = url.toString();
			}
		} catch {}
	}

	private postThemeToAlterEgo() {
		this.getAlterEgoFrame()?.contentWindow?.postMessage(
			{ type: "alterego:set-theme", theme: this.getResolvedTheme() },
			"https://alterego.shinyaigeek.dev",
		);
	}

	private applyTheme() {
		const resolvedTheme = this.getResolvedTheme();
		document.documentElement.setAttribute("data-theme", resolvedTheme);

		this.updateToggleButtons();

		this.postThemeToAlterEgo();
	}

	private getResolvedTheme(): "light" | "dark" {
		if (this.theme === "system") {
			return window.matchMedia("(prefers-color-scheme: dark)").matches
				? "dark"
				: "light";
		}
		return this.theme;
	}

	private setupToggleButtons() {
		document.addEventListener("click", (event) => {
			const target = event.target as HTMLElement;
			if (
				target.matches("[data-theme-toggle]") ||
				target.closest("[data-theme-toggle]")
			) {
				event.preventDefault();
				this.toggleTheme();
			}
		});
	}

	private updateToggleButtons() {
		const resolvedTheme = this.getResolvedTheme();
		const buttons = document.querySelectorAll("[data-theme-toggle]");

		for (const button of buttons) {
			const iconElement = button.querySelector("[data-theme-icon]");
			if (iconElement) {
				iconElement.textContent = resolvedTheme === "dark" ? "🌙" : "☀️";
			}

			const ariaLabel =
				resolvedTheme === "dark"
					? "Switch to light mode"
					: "Switch to dark mode";
			button.setAttribute("aria-label", ariaLabel);
			button.setAttribute("title", ariaLabel);
		}
	}

	private toggleTheme() {
		if (this.theme === "system") {
			const currentResolved = this.getResolvedTheme();
			this.theme = currentResolved === "dark" ? "light" : "dark";
		} else {
			this.theme = this.theme === "dark" ? "light" : "dark";
		}

		localStorage.setItem("theme", this.theme);
		this.applyTheme();
	}
}

class MobileMenuManager {
	private hamburgerButton: HTMLElement | null = null;
	private mobileMenu: HTMLElement | null = null;
	private isOpen = false;

	constructor() {
		this.init();
	}

	private init() {
		this.hamburgerButton = document.querySelector("[data-hamburger-menu]");
		this.mobileMenu = document.querySelector("[data-mobile-menu]");

		if (!this.hamburgerButton || !this.mobileMenu) {
			return;
		}

		this.hamburgerButton.addEventListener("click", () => {
			this.toggleMenu();
		});

		document.addEventListener("click", (event) => {
			if (
				this.isOpen &&
				!this.hamburgerButton?.contains(event.target as Node) &&
				!this.mobileMenu?.contains(event.target as Node)
			) {
				this.closeMenu();
			}
		});

		document.addEventListener("keydown", (event) => {
			if (event.key === "Escape" && this.isOpen) {
				this.closeMenu();
			}
		});
	}

	private toggleMenu() {
		if (this.isOpen) {
			this.closeMenu();
		} else {
			this.openMenu();
		}
	}

	private openMenu() {
		this.isOpen = true;
		this.hamburgerButton?.classList.add("open");
		this.hamburgerButton?.setAttribute("aria-expanded", "true");
		this.hamburgerButton?.setAttribute("aria-label", "メニューを閉じる");
		if (this.mobileMenu) {
			this.mobileMenu.style.display = "block";
		}
	}

	private closeMenu() {
		this.isOpen = false;
		this.hamburgerButton?.classList.remove("open");
		this.hamburgerButton?.setAttribute("aria-expanded", "false");
		this.hamburgerButton?.setAttribute("aria-label", "メニューを開く");
		if (this.mobileMenu) {
			this.mobileMenu.style.display = "none";
		}
	}
}

class LanguageDropdownManager {
	private trigger: HTMLElement | null = null;
	private dropdown: HTMLElement | null = null;
	private isOpen = false;

	constructor() {
		this.init();
	}

	private init() {
		this.trigger = document.querySelector("[data-language-trigger]");
		this.dropdown = document.querySelector("[data-language-dropdown]");

		if (!this.trigger || !this.dropdown) {
			return;
		}

		this.trigger.addEventListener("click", (event) => {
			event.preventDefault();
			this.toggleDropdown();
		});

		document.addEventListener("click", (event) => {
			if (
				this.isOpen &&
				!this.trigger?.contains(event.target as Node) &&
				!this.dropdown?.contains(event.target as Node)
			) {
				this.closeDropdown();
			}
		});

		document.addEventListener("keydown", (event) => {
			if (event.key === "Escape" && this.isOpen) {
				this.closeDropdown();
			}
		});
	}

	private toggleDropdown() {
		if (this.isOpen) {
			this.closeDropdown();
		} else {
			this.openDropdown();
		}
	}

	private openDropdown() {
		this.isOpen = true;
		this.trigger?.classList.add("open");
		this.trigger?.setAttribute("aria-expanded", "true");
		if (this.dropdown) {
			this.dropdown.style.display = "block";
		}
	}

	private closeDropdown() {
		this.isOpen = false;
		this.trigger?.classList.remove("open");
		this.trigger?.setAttribute("aria-expanded", "false");
		if (this.dropdown) {
			this.dropdown.style.display = "none";
		}
	}
}

class ReferenceScrollManager {
	private readonly HEADER_HEIGHT = 72;
	private readonly ADDITIONAL_PADDING = 16;
	private readonly SCROLL_OFFSET = this.HEADER_HEIGHT + this.ADDITIONAL_PADDING;

	constructor() {
		this.init();
	}

	private init() {
		document.addEventListener("click", this.handleReferenceClick.bind(this));

		window.addEventListener("hashchange", this.handleHashChange.bind(this));

		if (document.readyState === "loading") {
			document.addEventListener(
				"DOMContentLoaded",
				this.handleHashChange.bind(this),
			);
		} else {
			this.handleHashChange();
		}
	}

	private scrollToElementWithOffset(target: Element) {
		if (!target) return;

		const targetPosition = target.getBoundingClientRect().top + window.scrollY;
		const offsetPosition = targetPosition - this.SCROLL_OFFSET;

		window.scrollTo({
			top: Math.max(0, offsetPosition),
			behavior: "smooth",
		});
	}

	private handleReferenceClick(event: Event) {
		const link = (event.target as Element)?.closest(
			'a[href^="#"]',
		) as HTMLAnchorElement;
		if (!link) return;

		const href = link.getAttribute("href");
		if (!href || !href.startsWith("#")) return;

		event.preventDefault();

		const targetId = href.slice(1);
		const target = document.getElementById(targetId);

		if (target) {
			this.scrollToElementWithOffset(target);

			if (history.pushState) {
				history.pushState(null, "", href);
			} else {
				window.location.hash = href;
			}
		}
	}

	private handleHashChange() {
		const hash = window.location.hash;
		if (hash) {
			const target = document.getElementById(hash.slice(1));
			if (target) {
				setTimeout(() => {
					this.scrollToElementWithOffset(target);
				}, 100);
			}
		}
	}
}

class FleetManager {
	private currentSlide = 0;
	private totalSlides = 0;
	private viewer: HTMLElement | null = null;
	private container: HTMLElement | null = null;
	private prevButton: HTMLButtonElement | null = null;
	private nextButton: HTMLButtonElement | null = null;
	private fullscreenButton: HTMLButtonElement | null = null;
	private slideIndicator: HTMLElement | null = null;
	private slides: HTMLElement[] = [];
	private segments: HTMLButtonElement[] = [];

	constructor() {
		this.init();
	}

	private init() {
		this.viewer = document.querySelector("[data-fleet-viewer]");
		if (!this.viewer) return;

		this.container = this.viewer.querySelector("[data-fleet-container]");
		this.prevButton = this.viewer.querySelector("[data-fleet-prev]");
		this.nextButton = this.viewer.querySelector("[data-fleet-next]");
		this.fullscreenButton = this.viewer.querySelector(
			"[data-fleet-fullscreen]",
		);
		this.slideIndicator = this.viewer.querySelector("[data-fleet-indicator]");
		this.slides = Array.from(
			this.viewer.querySelectorAll("[data-fleet-slide]"),
		);
		this.segments = Array.from(
			this.viewer.querySelectorAll<HTMLButtonElement>("[data-fleet-goto]"),
		);

		if (this.slides.length === 0) return;

		this.totalSlides = this.slides.length;
		this.currentSlide = this.slideFromHash() ?? 0;

		this.container?.addEventListener("click", (event) => {
			if ((event.target as HTMLElement).closest("a, button")) return;
			if (window.getSelection()?.toString()) return;

			const rect = this.container?.getBoundingClientRect();
			if (!rect) return;
			if (event.clientX - rect.left < rect.width / 3) {
				this.prevSlide();
			} else {
				this.nextSlide();
			}
		});

		this.prevButton?.addEventListener("click", () => this.prevSlide());
		this.nextButton?.addEventListener("click", () => this.nextSlide());
		for (const segment of this.segments) {
			segment.addEventListener("click", () =>
				this.goTo(Number(segment.dataset.fleetGoto)),
			);
		}

		if (this.fullscreenButton && document.fullscreenEnabled) {
			this.fullscreenButton.hidden = false;
			this.fullscreenButton.addEventListener("click", () =>
				this.toggleFullscreen(),
			);
			document.addEventListener("fullscreenchange", () => {
				this.fullscreenButton?.setAttribute(
					"aria-pressed",
					String(document.fullscreenElement === this.viewer),
				);
			});
		}

		document.addEventListener("keydown", (event) => {
			const target = event.target;
			if (
				target instanceof HTMLElement &&
				target.closest("input, textarea, select, [contenteditable]")
			) {
				return;
			}
			if (event.altKey || event.ctrlKey || event.metaKey) return;

			switch (event.key) {
				case "ArrowLeft":
				case "PageUp":
					event.preventDefault();
					this.prevSlide();
					break;
				case "ArrowRight":
				case "PageDown":
					event.preventDefault();
					this.nextSlide();
					break;
				case "Home":
					event.preventDefault();
					this.goTo(0);
					break;
				case "End":
					event.preventDefault();
					this.goTo(this.totalSlides - 1);
					break;
				case "f":
				case "F":
					if (document.fullscreenEnabled) {
						event.preventDefault();
						this.toggleFullscreen();
					}
					break;
				default:
					break;
			}
		});

		this.setupSwipe();

		window.addEventListener("hashchange", () => {
			const slide = this.slideFromHash();
			if (slide !== null) this.goTo(slide, { updateHash: false });
		});

		this.updateView({ updateHash: false });
	}

	private toggleFullscreen() {
		if (document.fullscreenElement) {
			void document.exitFullscreen();
		} else {
			void this.viewer?.requestFullscreen();
		}
	}

	private slideFromHash(): number | null {
		const match = /^#slide-(\d+)$/.exec(window.location.hash);
		if (!match) return null;
		const index = Number(match[1]) - 1;
		return index >= 0 && index < this.totalSlides ? index : null;
	}

	private setupSwipe() {
		if (!this.container) return;
		let startX = 0;
		let startY = 0;

		this.container.addEventListener(
			"touchstart",
			(event) => {
				const touch = event.changedTouches[0];
				if (!touch) return;
				startX = touch.clientX;
				startY = touch.clientY;
			},
			{ passive: true },
		);

		this.container.addEventListener(
			"touchend",
			(event) => {
				const touch = event.changedTouches[0];
				if (!touch) return;
				const deltaX = touch.clientX - startX;
				const deltaY = touch.clientY - startY;
				if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY))
					return;
				if (deltaX < 0) {
					this.nextSlide();
				} else {
					this.prevSlide();
				}
			},
			{ passive: true },
		);
	}

	private prevSlide() {
		this.goTo(this.currentSlide - 1);
	}

	private nextSlide() {
		this.goTo(this.currentSlide + 1);
	}

	private goTo(index: number, options: { updateHash?: boolean } = {}) {
		if (index < 0 || index >= this.totalSlides || index === this.currentSlide) {
			return;
		}
		this.currentSlide = index;
		this.updateView(options);
	}

	private stateOf(index: number) {
		if (index < this.currentSlide) return "past";
		if (index > this.currentSlide) return "future";
		return "current";
	}

	private updateView({ updateHash = true }: { updateHash?: boolean } = {}) {
		this.slides.forEach((slide, index) => {
			const state = this.stateOf(index);
			slide.dataset.state = state;
			if (state === "current") {
				slide.removeAttribute("aria-hidden");
				slide.scrollTop = 0;
			} else {
				slide.setAttribute("aria-hidden", "true");
			}
		});

		this.segments.forEach((segment, index) => {
			const state = this.stateOf(index);
			segment.dataset.state = state;
			if (state === "current") {
				segment.setAttribute("aria-current", "step");
			} else {
				segment.removeAttribute("aria-current");
			}
		});

		if (this.prevButton) {
			this.prevButton.disabled = this.currentSlide === 0;
		}
		if (this.nextButton) {
			this.nextButton.disabled = this.currentSlide === this.totalSlides - 1;
		}

		if (this.slideIndicator) {
			this.slideIndicator.textContent = `${this.currentSlide + 1} / ${this.totalSlides}`;
		}

		if (updateHash) {
			const hash = `#slide-${this.currentSlide + 1}`;
			if (window.location.hash !== hash) {
				history.replaceState(null, "", hash);
			}
		}
	}
}

class GitHubActivityManager {
	private container: HTMLElement | null;

	constructor() {
		this.container = document.querySelector<HTMLElement>(
			"[data-github-activity]",
		);
		if (this.container) {
			void this.load(this.container);
		}
	}

	private async load(container: HTMLElement) {
		const login = container.dataset.githubLogin;
		if (!login) return;

		const loadingLabel = container.dataset.loadingLabel ?? "Loading…";
		const fallbackLabel =
			container.dataset.fallbackLabel ?? "See the list on GitHub";
		const fallbackUrl =
			container.dataset.fallbackUrl ?? `https://github.com/${login}`;

		const showFallback = () => {
			container.replaceChildren(
				this.buildState((paragraph) => {
					const anchor = document.createElement("a");
					anchor.href = fallbackUrl;
					anchor.target = "_blank";
					anchor.rel = "noopener noreferrer";
					anchor.textContent = fallbackLabel;
					paragraph.appendChild(anchor);
				}),
			);
		};

		container.replaceChildren(
			this.buildState((paragraph) => {
				paragraph.textContent = loadingLabel;
			}),
		);

		const query = `involves:${login} -user:${login} author:${login} is:public`;
		const endpoint = `https://api.github.com/search/issues?q=${encodeURIComponent(
			query,
		)}&per_page=100&sort=updated&order=desc`;

		try {
			const response = await fetch(endpoint, {
				headers: { Accept: "application/vnd.github+json" },
			});
			if (!response.ok) {
				showFallback();
				return;
			}

			const body = (await response.json()) as {
				items?: { html_url: string; title: string; number: number }[];
			};
			const items = body.items ?? [];

			if (items.length === 0) {
				showFallback();
				return;
			}

			container.replaceChildren(
				this.buildList(items),
				this.buildFooter(fallbackUrl, fallbackLabel),
			);
		} catch {
			showFallback();
		}
	}

	private buildState(fill: (paragraph: HTMLParagraphElement) => void) {
		const paragraph = document.createElement("p");
		paragraph.className = activityState;
		fill(paragraph);
		return paragraph;
	}

	private buildList(
		items: { html_url: string; title: string; number: number }[],
	) {
		const list = document.createElement("ul");
		list.className = activityList;

		for (const entry of items) {
			const [, , , owner, repo] = entry.html_url.split("/");

			const listItem = document.createElement("li");
			listItem.className = activityItem;

			const repository = document.createElement("span");
			repository.className = activityRepository;
			repository.textContent = `${owner}/${repo}#${entry.number}`;

			const anchor = document.createElement("a");
			anchor.className = activityLink;
			anchor.href = entry.html_url;
			anchor.target = "_blank";
			anchor.rel = "noopener noreferrer";
			anchor.textContent = entry.title;

			listItem.append(repository, anchor);
			list.appendChild(listItem);
		}

		return list;
	}

	private buildFooter(url: string, label: string) {
		const paragraph = document.createElement("p");
		paragraph.className = activityState;
		const anchor = document.createElement("a");
		anchor.href = url;
		anchor.target = "_blank";
		anchor.rel = "noopener noreferrer";
		anchor.textContent = label;
		paragraph.appendChild(anchor);
		return paragraph;
	}
}

/* oxlint-disable no-new */
new ThemeManager();
new MobileMenuManager();
new LanguageDropdownManager();
new ReferenceScrollManager();
new FleetManager();
new GitHubActivityManager();
/* oxlint-enable no-new */

console.log("hello! I am shinyaigeek");

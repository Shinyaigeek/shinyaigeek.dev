import type { FunctionComponent } from "react";
import {
	forDark,
	forLight,
	glitch,
	hello,
	invertOnDark,
	jobGlitch,
	mail,
	mySnsBox,
	name,
	skillTag,
	skillsSection,
	snsIcon,
	word,
} from "./shinyaigeek-core-profile.module.css";

export const ShinyaigeekCoreProfile: FunctionComponent = function () {
	return (
		<div className="baseprofile">
			<div className={hello}>
				Hi{" "}
				<span role="img" aria-label="wave hand">
					👋
				</span>{" "}
				I'm <span className={name}>Shinobu Hayashi a.k.a Shinyaigeek</span>
			</div>
			<div className={jobGlitch}>
				<span data-text="Software Engineer" className={glitch}>
					Software Engineer
				</span>{" "}
				<g-emoji
					fallback-src="/assets/static/spider_web.png"
					alias="spider-web"
				>
					🕸
				</g-emoji>{" "}
				/{" "}
				<span data-text="Building Software Factory" className={glitch}>
					Building Software Factory
				</span>{" "}
				<span role="img" aria-label="factory">
					🏭
				</span>
			</div>
			<div className={word}>
				Building the factory, not the screen: loops where AI agents ship, verify
				and fix reliable, high-quality software, and humans stay on the loop.
			</div>
			<div className={skillsSection}>
				<span className={skillTag}>AI Agents</span>
				<span className={skillTag}>Claude Code</span>
				<span className={skillTag}>TypeScript</span>
				<span className={skillTag}>Node.js</span>
				<span className={skillTag}>Build Systems</span>
				<span className={skillTag}>Observability</span>
			</div>
			<div className={mySnsBox}>
				<div className={snsIcon}>
					<a
						id="x"
						href="https://x.com/Shinyaigeek"
						target="_blank"
						rel="noopener noreferrer"
						className={forDark}
					>
						<img
							src={"/assets/static/x-logo-white.png"}
							alt="X"
							width="54"
							height="54"
						/>
					</a>
					<a
						id="x"
						href="https://x.com/Shinyaigeek"
						target="_blank"
						rel="noopener noreferrer"
						className={forLight}
					>
						<img
							src={"/assets/static/x-logo-black.png"}
							alt="X"
							width="54"
							height="54"
						/>
					</a>
				</div>
				<div className={snsIcon}>
					<a
						id="github"
						href="https://github.com/Shinyaigeek"
						target="_blank"
						rel="noopener noreferrer"
						className={invertOnDark}
					>
						<img
							src={"/assets/static/github.svg"}
							alt="GitHub"
							width="54"
							height="54"
						/>
					</a>
				</div>
				<div className={snsIcon}>
					<a
						id="linkedin"
						href="https://www.linkedin.com/in/shinyaigeek/"
						target="_blank"
						rel="noopener noreferrer"
					>
						<img
							src={"/assets/static/linkedin.png"}
							alt="LinkedIn"
							width="54"
							height="54"
						/>
					</a>
				</div>
			</div>
			<div className={mail}>
				<a href="mailto:me@shinyaigeek.dev">
					Contact Me{" "}
					<g-emoji fallback-src="/assets/static/e-mail.png" alias="email">
						📧
					</g-emoji>
				</a>
			</div>
		</div>
	);
};

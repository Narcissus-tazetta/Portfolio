import { ExternalLink, Mail } from "lucide-react";
import { useState, type ReactNode } from "react";
import { contactPage } from "../content/contact";
import { social } from "../content/profile";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLanguage } from "../hooks/useLanguage";

type Line = { kind: "code"; content: ReactNode } | { kind: "lens"; content: ReactNode };

const PROMPT = (
    <>
        <span className="terminal__user">prason@dev</span> <span className="terminal__path">portfolio</span> %
    </>
);

export default function ContactPage() {
    const { t } = useLanguage();
    const [log, setLog] = useState<{ command: string; output: string }[]>([]);
    useDocumentMeta({ title: contactPage.title, description: contactPage.intro, path: "contact" });

    const githubHost = social.github.url.replace(/^https:\/\//, "");
    const record = (command: string, output: string) =>
        setLog((entries) => [...entries.slice(-3), { command, output }]);
    const openGithub = () =>
        record(`open ${social.github.url}`, t({ ja: `→ ${githubHost} を開きます…`, en: `→ Opening ${githubHost}…` }));
    const writeMail = () =>
        record(`mail ${social.email.label}`, t({ ja: "→ メールアプリを開きます…", en: "→ Opening your mail app…" }));

    const lens = (href: string, label: string, onClick: () => void, external: boolean) => (
        <a
            className="codelens"
            href={href}
            onClick={onClick}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
            <span aria-hidden="true">▶ </span>
            {label}
        </a>
    );

    const lines: Line[] = [
        { kind: "code", content: <span className="syntax-comment">#!/bin/sh</span> },
        { kind: "code", content: <span className="syntax-comment"># {t(contactPage.intro)}</span> },
        { kind: "code", content: "" },
        { kind: "code", content: <span className="syntax-comment"># {t(contactPage.githubDescription)}</span> },
        {
            kind: "lens",
            content: lens(
                social.github.url,
                t({ ja: "実行して GitHub を開く", en: "Run to open GitHub" }),
                openGithub,
                true,
            ),
        },
        {
            kind: "code",
            content: (
                <>
                    <span className="syntax-function">open</span>{" "}
                    <span className="syntax-string">{social.github.url}</span>
                </>
            ),
        },
        { kind: "code", content: "" },
        { kind: "code", content: <span className="syntax-comment"># {t(contactPage.emailDescription)}</span> },
        {
            kind: "lens",
            content: lens(
                social.email.url,
                t({ ja: "実行してメールを書く", en: "Run to write an email" }),
                writeMail,
                false,
            ),
        },
        {
            kind: "code",
            content: (
                <>
                    <span className="syntax-function">mail</span>{" "}
                    <span className="syntax-string">{social.email.label}</span>
                </>
            ),
        },
    ];

    let lineNumber = 0;

    return (
        <div className="contact-script">
            <h1 className="sr-only">{t(contactPage.title)}</h1>
            <div className="code-view">
                {lines.map((line, index) => {
                    if (line.kind === "code") {
                        lineNumber += 1;
                    }
                    return (
                        <div key={index} className={`code-line code-line--${line.kind}`}>
                            <span className="code-line__number" aria-hidden="true">
                                {line.kind === "code" ? lineNumber : ""}
                            </span>
                            <span className="code-line__content">{line.content}</span>
                        </div>
                    );
                })}
            </div>
            <div className="contact-script__blocks">
                <a
                    href={social.github.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="color-block color-block--sky color-block--row"
                    onClick={openGithub}
                >
                    <span className="color-block__label">GitHub</span>
                    <ExternalLink aria-hidden="true" />
                </a>
                <a
                    href={social.email.url}
                    className="color-block color-block--lime color-block--row"
                    onClick={writeMail}
                >
                    <span className="color-block__label">{t({ ja: "メールを書く", en: "Write an email" })}</span>
                    <Mail aria-hidden="true" />
                </a>
            </div>
            <section className="terminal" aria-label={t({ ja: "ターミナル", en: "Terminal" })}>
                <div className="terminal__tabs" aria-hidden="true">
                    <span>PROBLEMS</span>
                    <span>OUTPUT</span>
                    <span className="terminal__tab--active">TERMINAL</span>
                    <span className="terminal__shell">zsh</span>
                </div>
                <div className="terminal__body" role="log">
                    {log.map((entry, index) => (
                        <div key={`${entry.command}-${index}`}>
                            <div>
                                {PROMPT} {entry.command}
                            </div>
                            <div className="terminal__output">{entry.output}</div>
                        </div>
                    ))}
                    <div>
                        {PROMPT} <span className="terminal__cursor" aria-hidden="true" />
                    </div>
                </div>
            </section>
        </div>
    );
}

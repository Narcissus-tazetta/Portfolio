import { uiLabels } from "../../content/ui";
import { useLanguage } from "../../hooks/useLanguage";
import type { Language } from "../../stores/portfolioStore";

const options: { value: Language; short: string; label: typeof uiLabels.languageJa }[] = [
    { value: "ja", short: "JA", label: uiLabels.languageJa },
    { value: "en", short: "EN", label: uiLabels.languageEn },
];

export default function LanguageSwitch({ className = "" }: { className?: string }) {
    const { language, setLanguage, t } = useLanguage();

    return (
        <div className={`language-switch ${className}`.trim()} role="group" aria-label="Language">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    lang={option.value}
                    aria-label={t(option.label)}
                    aria-pressed={language === option.value}
                    onClick={() => setLanguage(option.value, { animate: true })}
                >
                    {option.short}
                </button>
            ))}
        </div>
    );
}

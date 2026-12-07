import { useEffect, useState } from "react";

/**
 * The id of the section whose top has passed under the sticky editor header, for an
 * in-page tab bar. At the very bottom the last section wins, since a short last section
 * can never scroll up to the header. A clicked tab stays active until the visitor scrolls
 * by hand, because near the bottom its section may stop short of the header.
 */
export function useActiveSection(ids: string[]) {
    const [active, setActive] = useState(ids[0]);
    const key = ids.join(" ");

    useEffect(() => {
        const sectionIds = key.split(" ");
        let frame = 0;
        let pinned: string | null = null;

        const update = () => {
            frame = 0;
            if (pinned) {
                setActive(pinned);
                return;
            }

            const header = document.querySelector(".extension-page__tabs");
            const line = (header?.getBoundingClientRect().bottom ?? 0) + 8;
            const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
            let current = sectionIds[0];

            for (const id of sectionIds) {
                const top = document.getElementById(id)?.getBoundingClientRect().top;
                if (top !== undefined && top <= line) {
                    current = id;
                }
            }

            setActive(atBottom && window.scrollY > 0 ? sectionIds[sectionIds.length - 1] : current);
        };

        const onScroll = () => {
            if (!frame) {
                frame = requestAnimationFrame(update);
            }
        };

        const onClick = (event: MouseEvent) => {
            const id = (event.target as Element | null)?.closest("a")?.hash.slice(1);
            if (id && sectionIds.includes(id)) {
                pinned = id;
                setActive(id);
            }
        };

        const unpin = () => {
            pinned = null;
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        document.addEventListener("click", onClick);
        for (const type of ["wheel", "touchstart", "keydown"] as const) {
            window.addEventListener(type, unpin, { passive: true });
        }
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            document.removeEventListener("click", onClick);
            for (const type of ["wheel", "touchstart", "keydown"] as const) {
                window.removeEventListener(type, unpin);
            }
        };
    }, [key]);

    return active;
}

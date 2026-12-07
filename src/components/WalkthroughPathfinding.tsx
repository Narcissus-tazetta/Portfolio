import { RefreshCw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "../hooks/useLanguage";
import { createSearch, runSearch, searchFrom, stepSearch, type Search } from "../lib/pathfinding";
import { getReducedMotionPreference, subscribeReducedMotion } from "../lib/subscribeSystemTheme";

const WIDE = { cols: 30, rows: 10 };
const NARROW = { cols: 20, rows: 8 };
const NARROW_BELOW_PX = 440;
const GAP_PX = 2;
const EXPANSIONS_PER_FRAME = 3;
const PATH_CELLS_PER_FRAME = 0.8;
const MAX_BOARD_ATTEMPTS = 40;

type Palette = Record<"empty" | "wall" | "seen" | "frontier" | "path" | "start" | "goal" | "cursor", string>;

type CellKind = "start" | "goal" | "wall" | "empty";

type CursorInfo = { row: number; col: number; kind: CellKind };

type Result = { state: "searching" } | { state: "found"; explored: number; steps: number } | { state: "blocked" };

function readPalette(element: Element): Palette {
    const styles = getComputedStyle(element);
    const read = (name: string) => styles.getPropertyValue(name).trim();

    return {
        empty: read("--pf-empty"),
        wall: read("--pf-wall"),
        seen: read("--pf-seen"),
        frontier: read("--pf-frontier"),
        path: read("--pf-path"),
        start: read("--pf-start"),
        goal: read("--pf-goal"),
        cursor: read("--pf-cursor"),
    };
}

function createSolvableSearch(cols: number, rows: number): Search {
    for (let attempt = 0; attempt < MAX_BOARD_ATTEMPTS; attempt += 1) {
        const probe = createSearch(cols, rows);
        runSearch(probe);
        if (probe.path.length > 0) {
            return searchFrom(probe.grid, probe.start, probe.goal);
        }
    }

    // Random blobs almost never wall the goal off 40 times in a row; an open board still works.
    const fallback = createSearch(cols, rows);
    fallback.grid.walls.fill(0);
    return searchFrom(fallback.grid, fallback.start, fallback.goal);
}

function countExplored(search: Search) {
    return search.closed.reduce((total, cell) => total + cell, 0);
}

export default function WalkthroughPathfinding() {
    const { t } = useLanguage();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const controlsRef = useRef<{ regenerate: () => void } | null>(null);
    const [size, setSize] = useState(WIDE);
    const [result, setResult] = useState<Result>({ state: "searching" });
    const [cursorInfo, setCursorInfo] = useState<CursorInfo | null>(null);
    const hintId = useId();

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) {
            return;
        }

        let palette = readPalette(canvas);
        let search: Search | null = null;
        let pathProgress = 0;
        let frame = 0;
        let animating = false;
        let onScreen = false;
        let width = 0;
        let height = 0;
        let dims = WIDE;
        let paintValue: 0 | 1 | null = null;
        let lastPainted = -1;
        // The keyboard cursor; it is only drawn while the board has keyboard focus.
        let cursor = -1;
        let showCursor = false;

        const finish = () => {
            if (!search) {
                return;
            }
            setResult(
                search.path.length > 0
                    ? { state: "found", explored: countExplored(search), steps: search.path.length - 1 }
                    : { state: "blocked" },
            );
        };

        const draw = () => {
            if (!search || width === 0) {
                return;
            }

            const { grid } = search;
            const cell = (width - GAP_PX * (grid.cols - 1)) / grid.cols;
            const radius = Math.min(2, cell / 4);
            const pathCells = new Set(search.path.slice(0, Math.floor(pathProgress)));
            const frontier = new Set(search.open.map((node) => node.index));

            context.clearRect(0, 0, width, height);

            for (let index = 0; index < grid.walls.length; index += 1) {
                let color = palette.empty;
                if (index === search.start) {
                    color = palette.start;
                } else if (index === search.goal) {
                    color = palette.goal;
                } else if (grid.walls[index]) {
                    color = palette.wall;
                } else if (pathCells.has(index)) {
                    color = palette.path;
                } else if (frontier.has(index) && !search.done) {
                    color = palette.frontier;
                } else if (search.closed[index]) {
                    color = palette.seen;
                }

                const x = (index % grid.cols) * (cell + GAP_PX);
                const y = Math.floor(index / grid.cols) * (cell + GAP_PX);
                context.fillStyle = color;
                context.beginPath();
                context.roundRect(x, y, cell, cell, radius);
                context.fill();
            }

            if (showCursor && cursor >= 0) {
                const x = (cursor % grid.cols) * (cell + GAP_PX);
                const y = Math.floor(cursor / grid.cols) * (cell + GAP_PX);
                context.strokeStyle = palette.cursor;
                context.lineWidth = 2;
                context.beginPath();
                context.roundRect(x - 1, y - 1, cell + 2, cell + 2, radius + 1);
                context.stroke();
            }
        };

        const stop = () => {
            cancelAnimationFrame(frame);
            animating = false;
        };

        const tick = () => {
            if (!search) {
                return;
            }

            if (!onScreen || document.hidden) {
                frame = requestAnimationFrame(tick);
                return;
            }

            if (!search.done) {
                stepSearch(search, EXPANSIONS_PER_FRAME);
            } else if (pathProgress < search.path.length) {
                pathProgress += PATH_CELLS_PER_FRAME;
            } else {
                draw();
                animating = false;
                finish();
                return;
            }

            draw();
            frame = requestAnimationFrame(tick);
        };

        const solve = (animate: boolean) => {
            if (!search) {
                return;
            }

            stop();
            search = searchFrom(search.grid, search.start, search.goal);
            pathProgress = 0;

            if (!animate || getReducedMotionPreference()) {
                runSearch(search);
                pathProgress = search.path.length;
                draw();
                finish();
                return;
            }

            setResult({ state: "searching" });
            animating = true;
            frame = requestAnimationFrame(tick);
        };

        const regenerate = () => {
            search = createSolvableSearch(dims.cols, dims.rows);
            solve(onScreen);
        };
        controlsRef.current = { regenerate };

        const cellAt = (event: PointerEvent) => {
            if (!search) {
                return -1;
            }
            const box = canvas.getBoundingClientRect();
            const col = Math.floor(((event.clientX - box.left) / box.width) * search.grid.cols);
            const row = Math.floor(((event.clientY - box.top) / box.height) * search.grid.rows);
            if (col < 0 || row < 0 || col >= search.grid.cols || row >= search.grid.rows) {
                return -1;
            }
            return row * search.grid.cols + col;
        };

        const paint = (index: number) => {
            if (!search || paintValue === null || index === -1 || index === lastPainted) {
                return;
            }
            lastPainted = index;
            if (index === search.start || index === search.goal || search.grid.walls[index] === paintValue) {
                return;
            }
            search.grid.walls[index] = paintValue;
            // While dragging, the answer follows the pen at once; the search replays on release.
            solve(false);
        };

        const describeCursor = () => {
            if (!search || cursor < 0) {
                return;
            }
            const kind: CellKind =
                cursor === search.start
                    ? "start"
                    : cursor === search.goal
                      ? "goal"
                      : search.grid.walls[cursor]
                        ? "wall"
                        : "empty";
            setCursorInfo({
                row: Math.floor(cursor / search.grid.cols) + 1,
                col: (cursor % search.grid.cols) + 1,
                kind,
            });
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (!search) {
                return;
            }
            const { cols, rows, walls } = search.grid;
            if (cursor < 0) {
                cursor = search.start;
            }
            let x = cursor % cols;
            let y = Math.floor(cursor / cols);

            if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                showCursor = true;
                if (cursor !== search.start && cursor !== search.goal) {
                    walls[cursor] = walls[cursor] ? 0 : 1;
                    solve(true);
                } else {
                    draw();
                }
                describeCursor();
                return;
            }

            if (event.key === "ArrowLeft") {
                x = Math.max(0, x - 1);
            } else if (event.key === "ArrowRight") {
                x = Math.min(cols - 1, x + 1);
            } else if (event.key === "ArrowUp") {
                y = Math.max(0, y - 1);
            } else if (event.key === "ArrowDown") {
                y = Math.min(rows - 1, y + 1);
            } else {
                return;
            }

            event.preventDefault();
            cursor = y * cols + x;
            showCursor = true;
            draw();
            describeCursor();
        };

        const onFocus = () => {
            if (!search || !canvas.matches(":focus-visible")) {
                return;
            }
            if (cursor < 0) {
                cursor = search.start;
            }
            showCursor = true;
            draw();
            describeCursor();
        };

        const onBlur = () => {
            showCursor = false;
            draw();
            setCursorInfo(null);
        };

        const onPointerDown = (event: PointerEvent) => {
            showCursor = false;
            const index = cellAt(event);
            if (!search || index === -1 || index === search.start || index === search.goal) {
                return;
            }
            canvas.setPointerCapture(event.pointerId);
            paintValue = search.grid.walls[index] ? 0 : 1;
            lastPainted = -1;
            paint(index);
        };

        const onPointerMove = (event: PointerEvent) => {
            if (paintValue !== null) {
                paint(cellAt(event));
            }
        };

        const onPointerUp = () => {
            if (paintValue === null) {
                return;
            }
            paintValue = null;
            solve(true);
        };

        const resizeObserver = new ResizeObserver((entries) => {
            const box = entries[0]?.contentRect;
            if (!box || box.width === 0) {
                return;
            }

            const nextDims = box.width < NARROW_BELOW_PX ? NARROW : WIDE;
            const ratio = window.devicePixelRatio || 1;
            width = box.width;
            height = box.height;
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            context.setTransform(ratio, 0, 0, ratio, 0, 0);

            if (!search || nextDims !== dims) {
                dims = nextDims;
                cursor = -1;
                setSize(nextDims);
                search = createSolvableSearch(dims.cols, dims.rows);
                // The first board is shown solved; it replays once it scrolls into view.
                solve(false);
                pathProgress = search.path.length;
            }
            draw();
        });
        resizeObserver.observe(canvas);

        let replayedOnFirstView = false;
        const visibilityObserver = new IntersectionObserver((entries) => {
            onScreen = entries[0]?.isIntersecting ?? false;
            if (onScreen && !replayedOnFirstView && search) {
                replayedOnFirstView = true;
                solve(true);
            }
        });
        visibilityObserver.observe(canvas);

        // The palette lives in CSS custom properties, so theme and accent changes are read back.
        const themeObserver = new MutationObserver(() => {
            palette = readPalette(canvas);
            if (!animating) {
                draw();
            }
        });
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class", "data-accent"],
        });

        const unsubscribeMotion = subscribeReducedMotion(() => solve(false));

        canvas.addEventListener("keydown", onKeyDown);
        canvas.addEventListener("focus", onFocus);
        canvas.addEventListener("blur", onBlur);
        canvas.addEventListener("pointerdown", onPointerDown);
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerup", onPointerUp);
        canvas.addEventListener("pointercancel", onPointerUp);

        return () => {
            stop();
            controlsRef.current = null;
            resizeObserver.disconnect();
            visibilityObserver.disconnect();
            themeObserver.disconnect();
            unsubscribeMotion();
            canvas.removeEventListener("keydown", onKeyDown);
            canvas.removeEventListener("focus", onFocus);
            canvas.removeEventListener("blur", onBlur);
            canvas.removeEventListener("pointerdown", onPointerDown);
            canvas.removeEventListener("pointermove", onPointerMove);
            canvas.removeEventListener("pointerup", onPointerUp);
            canvas.removeEventListener("pointercancel", onPointerUp);
        };
    }, []);

    const summary =
        result.state === "found"
            ? t({
                  ja: `${result.explored} マスを調べて、${result.steps} 歩の経路を見つけました`,
                  en: `Explored ${result.explored} cells and found a ${result.steps}-step path`,
              })
            : result.state === "blocked"
              ? t({
                    ja: "道がふさがっています。壁を消してみてください",
                    en: "The way is blocked. Try removing a wall.",
                })
              : t({ ja: "探索中…", en: "Searching…" });

    const kindLabels: Record<CellKind, { ja: string; en: string }> = {
        start: { ja: "出発点", en: "start" },
        goal: { ja: "ゴール", en: "goal" },
        wall: { ja: "壁", en: "wall" },
        empty: { ja: "空き", en: "open" },
    };
    const cursorText = cursorInfo
        ? t({
              ja: `${cursorInfo.row} 行 ${cursorInfo.col} 列: ${kindLabels[cursorInfo.kind].ja}`,
              en: `Row ${cursorInfo.row}, column ${cursorInfo.col}: ${kindLabels[cursorInfo.kind].en}`,
          })
        : "";

    return (
        <section className="walkthrough" aria-labelledby="walkthrough-title">
            <div className="walkthrough__header">
                <h3 id="walkthrough-title" className="walkthrough__title">
                    <span aria-hidden="true">★ </span>
                    {t({ ja: "A* で迷路を解いてみる", en: "Solve a maze with A*" })}
                </h3>
                <span className="walkthrough__hint">
                    {t({ ja: "クリック・ドラッグ・キーで壁", en: "Click, drag or use keys to draw walls" })}
                </span>
            </div>
            <canvas
                ref={canvasRef}
                className="walkthrough__board"
                style={{ aspectRatio: `${size.cols} / ${size.rows}` }}
                tabIndex={0}
                role="application"
                aria-label={t({
                    ja: "A* 探索の盤面。ピンクの出発点から緑のゴールまでの経路を示します",
                    en: "A* search board, tracing a path from the pink start to the green goal",
                })}
                aria-describedby={hintId}
            />
            <p id={hintId} className="sr-only">
                {t({
                    ja: "矢印キーでマスを移動し、Space か Enter で壁を置く・消す",
                    en: "Move between cells with the arrow keys; press Space or Enter to add or remove a wall",
                })}
            </p>
            <p className="sr-only" aria-live="polite">
                {cursorText}
            </p>
            <div className="walkthrough__footer">
                <p className="walkthrough__summary" aria-live="polite">
                    {summary}
                </p>
                <button
                    type="button"
                    className="button button--secondary"
                    onClick={() => controlsRef.current?.regenerate()}
                >
                    <RefreshCw aria-hidden="true" />
                    {t({ ja: "新しい迷路", en: "New maze" })}
                </button>
            </div>
        </section>
    );
}

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { projectHasMedia } from "../content/projects";
import type { Project } from "../content/types";
import { useLanguage } from "../hooks/useLanguage";
import { assetUrl } from "../lib/assetUrl";
import { getReducedMotionPreference, subscribeReducedMotion } from "../lib/subscribeSystemTheme";
import ProjectCategoryIcon from "./ProjectCategoryIcon";

function isVideoSource(src: string) {
    return /\.(mp4|webm)$/i.test(src);
}

type ProjectMediaProps = {
    project: Project;
    imageAlt: string;
    className?: string;
    loading?: "lazy" | "eager";
    active?: boolean;
    /** Overrides the project's own box, for grids that need every tile the same shape. */
    aspectRatio?: string;
    fit?: "cover" | "contain";
};

export default function ProjectMedia({
    project,
    imageAlt,
    className = "",
    loading = "lazy",
    active,
    aspectRatio,
    fit,
}: ProjectMediaProps) {
    const { language } = useLanguage();
    const [localActive, setLocalActive] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotionPreference, () => true);
    const [videoReady, setVideoReady] = useState(false);
    const isActive = !reducedMotion && (active ?? localActive);
    const useLocalPointer = active === undefined;

    const hasMedia = projectHasMedia(project);
    const objectClass = (fit ?? project.thumbnailFit) === "cover" ? "object-cover" : "object-contain";
    const boxAspect = aspectRatio ?? project.thumbnailAspect ?? "800 / 523";
    const posterSrc = assetUrl(language === "en" && project.thumbnailEn ? project.thumbnailEn : project.thumbnail);
    const animatedSrc =
        project.animateOnHover && project.thumbnailAnimated ? assetUrl(project.thumbnailAnimated) : null;
    const animatedIsVideo = animatedSrc ? isVideoSource(animatedSrc) : false;

    const showAnimation = isActive && (!animatedIsVideo || videoReady);

    useEffect(() => {
        if (!animatedSrc || animatedIsVideo) {
            return;
        }

        const preload = new Image();
        preload.src = animatedSrc;
    }, [animatedIsVideo, animatedSrc]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !animatedIsVideo) {
            return;
        }

        if (isActive) {
            void video.play().catch(() => setVideoReady(false));
            return;
        }

        video.pause();
        video.currentTime = 0;
    }, [isActive, animatedIsVideo]);

    const mediaClassName = `project-media relative overflow-hidden ${className}`.trim();

    if (!hasMedia) {
        return (
            <div className={`${mediaClassName} flex items-center justify-center`} style={{ aspectRatio: boxAspect }}>
                <ProjectCategoryIcon category={project.category} />
            </div>
        );
    }

    return (
        <div
            className={mediaClassName}
            style={{ aspectRatio: boxAspect }}
            onMouseEnter={useLocalPointer ? () => setLocalActive(true) : undefined}
            onMouseLeave={useLocalPointer ? () => setLocalActive(false) : undefined}
        >
            {animatedSrc ? (
                <>
                    <img
                        src={posterSrc}
                        alt={imageAlt}
                        loading={loading}
                        className={`h-full w-full ${objectClass} transition-opacity duration-300 ${
                            showAnimation ? "opacity-0" : "opacity-100"
                        }`}
                    />
                    {animatedIsVideo ? (
                        <video
                            ref={videoRef}
                            src={animatedSrc}
                            onPlaying={() => setVideoReady(true)}
                            onError={() => setVideoReady(false)}
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            aria-hidden="true"
                            className={`absolute inset-0 h-full w-full ${objectClass} transition-opacity duration-300 ${
                                showAnimation ? "opacity-100" : "opacity-0"
                            }`}
                        />
                    ) : (
                        <img
                            src={animatedSrc}
                            alt=""
                            aria-hidden="true"
                            className={`absolute inset-0 h-full w-full ${objectClass} transition-opacity duration-300 ${
                                showAnimation ? "opacity-100" : "opacity-0"
                            }`}
                        />
                    )}
                </>
            ) : (
                <img
                    src={posterSrc}
                    alt={imageAlt}
                    loading={loading}
                    className={`h-full w-full ${objectClass} transition-transform duration-500 group-hover:scale-[1.01]`}
                />
            )}
        </div>
    );
}

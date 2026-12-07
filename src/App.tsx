import { lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import { useUiStore } from "./stores/portfolioStore";

const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const ProjectPreviewPage = lazy(() => import("./pages/ProjectPreviewPage"));
const WorksPage = lazy(() => import("./pages/WorksPage"));

function App() {
    const { pathname } = useLocation();
    const pageVisible = useUiStore((state) => state.pageVisible);
    const slowPageFade = useUiStore((state) => state.slowPageFade);

    // Switching tabs swaps the editor content instantly, like the editor it imitates; the
    // fade only remains for language changes, which rewrite every label at once.
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div
            className={[
                "page-transition",
                pageVisible ? "page-transition--visible" : "page-transition--hidden",
                slowPageFade ? "page-transition--slow" : "",
            ]
                .filter(Boolean)
                .join(" ")}
        >
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/works" element={<WorksPage />} />
                    <Route path="/works/:projectId" element={<ProjectDetailPage />} />
                    <Route path="/works/:projectId/preview" element={<ProjectPreviewPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </div>
    );
}

export default App;

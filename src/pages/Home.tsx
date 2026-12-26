import { useEffect, type FC } from "react";
import { BackToTop } from "../components/BackToTop";
import { Header } from "../components/Header";
import { About } from "../scenes/About";
import { Contact } from "../scenes/Contact";
import { Experience } from "../scenes/Experience";
import { Opening } from "../scenes/Opening";
import { Projects } from "../scenes/Projects";
import { Signature } from "../scenes/Signature";

export const Home: FC = () => {
    useEffect(() => {
        const id = window.location.hash.replace("#", "");
        if (!id) return;
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    }, []);

    return (
        <>
            <Header />
            <main id="main" tabIndex={-1}>
                <Opening />
                <Projects />
                <Experience />
                <About />
                <Contact />
            </main>
            <Signature />
            <BackToTop />
        </>
    );
};

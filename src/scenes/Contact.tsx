import { FileText, Github, Linkedin, MapPin, MessageCircle, Phone } from "lucide-react";
import { useRef, useState, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { links } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { asset } from "../lib";

const address = links.email.replace("mailto:", "");

export const Contact: FC = () => {
    const ref = useRef<HTMLElement>(null);
    useScene(ref);
    const [copied, setCopied] = useState("");

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(address);
            setCopied("Copied");
        } catch {
            setCopied("Select the address to copy it");
        }
        window.setTimeout(() => setCopied(""), 2500);
    };

    return (
        <section id="contact" className="contact" ref={ref} aria-labelledby="contact-heading">
            <div className="wrap contact-grid">
                <div className="contact-copy">
                    <h2 id="contact-heading" className="contact-call">
                        <span>Let's build</span> <span>
                            something <em>together!</em>
                        </span>
                    </h2>
                    <h3 className="contact-title">Contact me</h3>
                    <p className="address">
                        <a href={links.email}>
                            hashem.wannous
                            <wbr />
                            @gmail.com
                        </a>
                    </p>
                    <p className="actions">
                        <button type="button" className="button" onClick={copy}>
                            Copy email
                        </button>
                        <ExternalLink href={links.whatsapp} destination="wa.me/963947233978" icon={MessageCircle}>
                            WhatsApp
                        </ExternalLink>
                        <a href="tel:+963947233978">
                            <Phone className="icon icon-lead" aria-hidden="true" />
                            +963 947 233 978
                        </a>
                        <span role="status">{copied}</span>
                    </p>
                    <p className="actions">
                        <ExternalLink href={links.linkedin} destination="linkedin.com/in/ashamethedestroyer" icon={Linkedin}>
                            LinkedIn
                        </ExternalLink>
                        <ExternalLink href={links.github} destination="github.com/AshameTheDestroyer" icon={Github}>
                            GitHub
                        </ExternalLink>
                        <ExternalLink href={asset(links.resume)} destination="Resume PDF" icon={FileText}>
                            Resume PDF
                        </ExternalLink>
                        <ExternalLink href={links.maps} destination="Google Maps" icon={MapPin}>
                            Damascus, Syria
                        </ExternalLink>
                    </p>
                </div>
                <img
                    className="contact-character"
                    src={asset("images/character/contact.webp")}
                    width={630}
                    height={759}
                    alt=""
                    loading="lazy"
                />
            </div>
        </section>
    );
};

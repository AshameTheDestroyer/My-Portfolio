import type { FC } from "react";

type IllustrationName =
    | "ministry"
    | "bunat"
    | "mathware"
    | "skillsight"
    | "clinic"
    | "chess"
    | "solitaire"
    | "sudoku";

export const Illustration: FC<{ name: IllustrationName; title: string }> = ({ name, title }) => {
    return (
        <svg viewBox="0 0 640 400" role="img" aria-label={`${title} illustration`} className="project-svg">
            <rect width="640" height="400" fill="#dcc49a" />
            <circle cx="520" cy="70" r="86" fill="#e7d3b0" />
            <circle cx="90" cy="330" r="70" fill="#cbb48a" />
            {name === "ministry" && <MinistryArt />}
            {name === "bunat" && <BunatArt />}
            {name === "mathware" && <MathwareArt />}
            {name === "skillsight" && <SkillSightArt />}
            {name === "clinic" && <ClinicArt />}
            {name === "chess" && <ChessArt />}
            {name === "solitaire" && <SolitaireArt />}
            {name === "sudoku" && <SudokuArt />}
            <text x="24" y="36" fill="#1c1612" fontSize="18" fontFamily="IBM Plex Mono, monospace">
                Illustration
            </text>
        </svg>
    );
};

export const Mark: FC<{ name: "path" | "building" | "nodes" | "cards" | "browser" | "skill" | "book" | "doc" }> = ({
    name,
}) => {
    return (
        <svg className="mark-svg" viewBox="0 0 48 48" aria-hidden="true">
            {name === "path" && (
                <>
                    <circle cx="10" cy="24" r="5" fill="#1b4332" />
                    <circle cx="24" cy="24" r="5" fill="#1f4a62" />
                    <circle cx="38" cy="24" r="5" fill="#1b4332" />
                    <path d="M15 24 H19 M29 24 H33" stroke="#1c1612" strokeWidth="2" />
                </>
            )}
            {name === "building" && (
                <>
                    <rect x="10" y="16" width="28" height="22" fill="#1b4332" />
                    <polygon points="8,16 24,6 40,16" fill="#16382a" />
                    <rect x="21" y="26" width="6" height="12" fill="#f3e6d0" />
                </>
            )}
            {name === "nodes" && (
                <>
                    <circle cx="12" cy="16" r="5" fill="#1f4a62" />
                    <circle cx="36" cy="16" r="5" fill="#1b4332" />
                    <circle cx="24" cy="34" r="5" fill="#3f342c" />
                    <path d="M16 18 L22 30 M32 18 L26 30 M17 16 H31" stroke="#1c1612" strokeWidth="2" />
                </>
            )}
            {name === "cards" && (
                <>
                    <rect x="8" y="14" width="20" height="24" rx="2" fill="#f3e6d0" stroke="#1c1612" />
                    <rect x="18" y="10" width="20" height="24" rx="2" fill="#1b4332" />
                </>
            )}
            {name === "browser" && (
                <>
                    <rect x="6" y="10" width="36" height="28" rx="2" fill="#f3e6d0" stroke="#1c1612" />
                    <path d="M6 18 H42" stroke="#1c1612" />
                    <circle cx="12" cy="14" r="1.6" fill="#1b4332" />
                </>
            )}
            {name === "skill" && <rect x="8" y="8" width="14" height="14" rx="2" fill="#1b4332" />}
            {name === "book" && (
                <>
                    <path d="M8 12 H22 V38 H8 Z" fill="#1f4a62" />
                    <path d="M26 12 H40 V38 H26 Z" fill="#1b4332" />
                </>
            )}
            {name === "doc" && (
                <>
                    <rect x="12" y="6" width="24" height="36" rx="2" fill="#f3e6d0" stroke="#1c1612" />
                    <path d="M18 16 H30 M18 22 H30 M18 28 H26" stroke="#1b4332" strokeWidth="2" />
                </>
            )}
        </svg>
    );
};

const MinistryArt: FC = () => (
    <g>
        <rect x="150" y="168" width="340" height="150" fill="#1b4332" />
        <polygon points="130,168 320,78 510,168" fill="#16382a" />
        <rect x="292" y="228" width="56" height="90" fill="#e7d3b0" />
        {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={178 + i * 72} y="196" width="36" height="52" fill="#f3e6d0" />
        ))}
        <rect x="308" y="58" width="24" height="28" fill="#1a1714" />
        <path d="M80 330 H560" stroke="#1a1714" strokeWidth="3" />
    </g>
);

const BunatArt: FC = () => (
    <g>
        <circle cx="210" cy="190" r="54" fill="#1b4332" />
        <circle cx="320" cy="168" r="62" fill="#1f4a62" />
        <circle cx="430" cy="198" r="50" fill="#3f342c" />
        <path d="M210 250 C250 300, 390 300, 430 250" fill="none" stroke="#1a1714" strokeWidth="6" />
        <rect x="150" y="292" width="340" height="18" rx="9" fill="#1b4332" />
    </g>
);

const MathwareArt: FC = () => (
    <g>
        <rect x="168" y="78" width="150" height="210" rx="6" fill="#1f4a62" />
        <text x="243" y="196" textAnchor="middle" fill="#f3e6d0" fontSize="36" fontFamily="El Messiri, serif">
            MATH
        </text>
        <path d="M360 120 C410 90, 470 150, 430 190 C390 230, 470 270, 520 230" fill="none" stroke="#1b4332" strokeWidth="8" />
        <text x="368" y="300" fill="#1c1612" fontSize="28" fontFamily="IBM Plex Mono, monospace">
            ∫ f(x) dx
        </text>
    </g>
);

const SkillSightArt: FC = () => (
    <g>
        <rect x="70" y="110" width="140" height="180" rx="8" fill="#f3e6d0" stroke="#1a1714" />
        <rect x="250" y="110" width="140" height="180" rx="8" fill="#f3e6d0" stroke="#1a1714" />
        <rect x="430" y="110" width="140" height="180" rx="8" fill="#f3e6d0" stroke="#1a1714" />
        <text x="140" y="150" textAnchor="middle" fill="#1c1612" fontSize="18" fontFamily="Source Sans 3, sans-serif">
            Job
        </text>
        <text x="320" y="150" textAnchor="middle" fill="#1c1612" fontSize="18" fontFamily="Source Sans 3, sans-serif">
            Assessment
        </text>
        <text x="500" y="150" textAnchor="middle" fill="#1c1612" fontSize="18" fontFamily="Source Sans 3, sans-serif">
            Score
        </text>
        <rect x="96" y="176" width="88" height="12" fill="#1b4332" />
        <rect x="96" y="202" width="70" height="12" fill="#3f342c" />
        <rect x="276" y="176" width="88" height="12" fill="#1f4a62" />
        <rect x="276" y="202" width="64" height="12" fill="#3f342c" />
        <circle cx="500" cy="220" r="28" fill="#1b4332" />
        <path d="M210 200 H250" stroke="#1a1714" strokeWidth="4" />
        <path d="M390 200 H430" stroke="#1a1714" strokeWidth="4" />
    </g>
);

const ClinicArt: FC = () => (
    <g>
        <rect x="200" y="110" width="240" height="180" rx="10" fill="#f3e6d0" stroke="#1a1714" />
        <rect x="300" y="150" width="40" height="100" fill="#1b4332" />
        <rect x="270" y="180" width="100" height="40" fill="#1b4332" />
        <circle cx="168" cy="250" r="28" fill="#1f4a62" />
        <circle cx="472" cy="250" r="28" fill="#1f4a62" />
    </g>
);

const ChessArt: FC = () => (
    <g>
        {Array.from({ length: 8 }, (_, row) =>
            Array.from({ length: 8 }, (_, col) => (
                <rect
                    key={`${row}-${col}`}
                    x={176 + col * 36}
                    y={56 + row * 36}
                    width="36"
                    height="36"
                    fill={(row + col) % 2 === 0 ? "#f3e6d0" : "#1b4332"}
                />
            )),
        )}
    </g>
);

const SolitaireArt: FC = () => (
    <g>
        {[0, 1, 2, 3].map((i) => (
            <rect
                key={i}
                x={150 + i * 28}
                y={90 + i * 10}
                width="120"
                height="170"
                rx="8"
                fill={i % 2 === 0 ? "#f3e6d0" : "#1b4332"}
                stroke="#1a1714"
            />
        ))}
        <circle cx="430" cy="250" r="46" fill="#1f4a62" />
    </g>
);

const SudokuArt: FC = () => (
    <g>
        <rect x="176" y="56" width="288" height="288" fill="#f3e6d0" stroke="#1a1714" strokeWidth="4" />
        {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
                <path d={`M${176 + (i + 1) * 32} 56 V344`} stroke="#1a1714" strokeWidth={i === 2 || i === 5 ? 3 : 1} />
                <path d={`M176 ${56 + (i + 1) * 32} H464`} stroke="#1a1714" strokeWidth={i === 2 || i === 5 ? 3 : 1} />
            </g>
        ))}
        <text x="196" y="84" fill="#1b4332" fontSize="20" fontFamily="IBM Plex Mono, monospace">
            5
        </text>
        <text x="292" y="180" fill="#1f4a62" fontSize="20" fontFamily="IBM Plex Mono, monospace">
            8
        </text>
        <text x="388" y="276" fill="#1b4332" fontSize="20" fontFamily="IBM Plex Mono, monospace">
            2
        </text>
    </g>
);

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DATA } from "@/data/resume";

// next/og bundles resvg and yoga as WASM, which pushes this route's Edge bundle
// past Vercel's 1 MB Edge Function limit. Render it from the Node.js runtime instead.
export const runtime = "nodejs";

export const alt = DATA.name;
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = "image/png";

const readFont = async (file: string) => {
    const data = await readFile(join(process.cwd(), "public", "fonts", file));
    return new Uint8Array(data).buffer;
};

let fontDataPromise:
    | Promise<{ cabinetGrotesk: ArrayBuffer; clashDisplay: ArrayBuffer } | null>
    | undefined;

// The fonts never change, so read them once per instance.
const getFontData = () => {
    fontDataPromise ??= Promise.all([
        readFont("CabinetGrotesk-Medium.ttf"),
        readFont("ClashDisplay-Semibold.ttf"),
    ])
        .then(([cabinetGrotesk, clashDisplay]) => ({ cabinetGrotesk, clashDisplay }))
        .catch((error) => {
            console.error("Failed to load fonts:", error);
            return null;
        });
    return fontDataPromise;
};

const MIME_BY_EXTENSION: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
};

// The avatar is optional: a missing file or unreachable URL must not break the build
// or the route, so any failure just renders the card without it.
const loadAvatar = async (): Promise<string | undefined> => {
    if (!DATA.avatarUrl) return undefined;

    try {
        if (DATA.avatarUrl.startsWith("/")) {
            const extension = DATA.avatarUrl.slice(DATA.avatarUrl.lastIndexOf("."));
            const data = await readFile(
                join(process.cwd(), "public", DATA.avatarUrl)
            );
            return `data:${MIME_BY_EXTENSION[extension] ?? "image/png"};base64,${data.toString("base64")}`;
        }

        const response = await fetch(new URL(DATA.avatarUrl, DATA.url));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const contentType = response.headers.get("content-type") ?? "image/png";
        const data = Buffer.from(await response.arrayBuffer());
        return `data:${contentType};base64,${data.toString("base64")}`;
    } catch (error) {
        console.warn(
            `OpenGraph avatar unavailable (${DATA.avatarUrl}):`,
            error instanceof Error ? error.message : error
        );
        return undefined;
    }
};

const styles = {
    outerWrapper: {
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#ffffff",
        position: "relative",
    },
    middleWrapper: {
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#ffffff",
        position: "relative",
        padding: "40px",
    },
    wrapper: {
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#fafafa",
        position: "relative",
        padding: "40px",
        border: "1px solid #e5e5e5",
        borderRadius: "12px",
    },
    imageSection: {
        position: "absolute",
        top: "40px",
        left: "40px",
        display: "flex",
        alignItems: "center",
        zIndex: "2",
    },
    mainContainer: {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "flex-end",
        height: "100%",
        width: "100%",
        position: "relative",
        zIndex: "1",
    },
    image: {
        width: "140px",
        height: "140px",
        borderRadius: "24px",
        border: "4px solid #e5e5e5",
        objectFit: "cover",
    },
    title: {
        fontFamily: "Clash Display",
        fontSize: "48px",
        fontWeight: "600",
        lineHeight: "1.1",
        textAlign: "left",
        color: "#000000",
        marginBottom: "16px",
        letterSpacing: "-0.02em",
        maxWidth: "900px",
    },
    description: {
        fontSize: "20px",
        fontWeight: "400",
        lineHeight: "1.5",
        textAlign: "left",
        maxWidth: "800px",
        color: "#404040",
        marginBottom: "32px",
        textWrap: "balance",
    },
} as const;

export default async function Image() {
    try {
        const fontData = await getFontData();
        const avatarSrc = await loadAvatar();

        return new ImageResponse(
            (
                <div style={styles.outerWrapper}>
                    <div style={styles.middleWrapper}>
                        <div style={styles.wrapper}>
                            {avatarSrc && (
                                <div style={styles.imageSection}>
                                    <img
                                        src={avatarSrc}
                                        alt={DATA.name}
                                        width={140}
                                        height={140}
                                        style={styles.image}
                                    />
                                </div>
                            )}
                            <div style={styles.mainContainer}>
                                <div style={styles.title}>{DATA.name}</div>
                                {DATA.description && (
                                    <div style={styles.description}>{DATA.description}</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ),
            {
                ...size,
                fonts: fontData
                    ? [
                        {
                            name: "Cabinet Grotesk",
                            data: fontData.cabinetGrotesk,
                            weight: 400,
                            style: "normal",
                        },
                        {
                            name: "Cabinet Grotesk",
                            data: fontData.cabinetGrotesk,
                            weight: 700,
                            style: "normal",
                        },
                        {
                            name: "Clash Display",
                            data: fontData.clashDisplay,
                            weight: 600,
                            style: "normal",
                        },
                    ]
                    : undefined,
            }
        );
    } catch (error) {
        console.error("Error generating OpenGraph image:", error);
        return new Response(
            `Failed to generate image: ${error instanceof Error ? error.message : "Unknown error"}`,
            {
                status: 500,
            }
        );
    }
}



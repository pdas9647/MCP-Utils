import process from "process";
import path, { join } from "path";
import os, { platform } from "os";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { transport } from "../src/server";
import { printInConsole } from "./printInConsole";
import { TScriptRunner } from "../types/claudeConfig";

type TMCPConfig = {
    mcpServers: Record<
        string,
        {
            command: string;
            args?: string[];
            cwd?: string;
        }
    >;
};

function getClaudeConfigPath(): string {
    const home = os.homedir();

    switch (process.platform) {
        case "darwin":
            // macOS: ~/Library/Application Support/Claude/claude_desktop_config.json
            return join(
                home,
                "Library",
                "Application Support",
                "Claude",
                "claude_desktop_config.json"
            );

        case "win32":
            // Windows: %APPDATA%\Claude\claude_desktop_config.json
            const appData = join(home, "AppData", "Roaming");
            return join(appData, "Claude", "claude_desktop_config.json");

        case "linux":
            // Linux: ~/.config/Claude/claude_desktop_config.json
            return join(home, ".config", "Claude", "claude_desktop_config.json");

        default:
            throw new Error(`Unsupported platform: ${process.platform}`);
    }
}

function loadConfig(path: string): TMCPConfig {
    // Claude Desktop is installed but has no settings file yet, so start with an empty one
    if (!existsSync(path)) {
        return {mcpServers: {}};
    }

    const raw = readFileSync(path, "utf8");
    return JSON.parse(raw) as TMCPConfig;
}

function saveConfig(path: string, cfg: TMCPConfig) {
    const pretty = JSON.stringify(cfg, null, 2);
    writeFileSync(path, pretty, "utf8");
}

export async function addOrUpdateMCPServer(
    name: string,
    serverEntry: TMCPConfig["mcpServers"][string]
) {
    const configPath = getClaudeConfigPath();

    // no Claude folder means Claude Desktop is not installed. the server still works with other apps, such as Claude Code
    if (!existsSync(path.dirname(configPath))) {
        await printInConsole(transport, `Claude Desktop not found, so "${name}" was not added to it`);
        return;
    }

    const config = loadConfig(configPath);

    config.mcpServers = {
        ...config.mcpServers,
        [name]: serverEntry,
    };

    saveConfig(configPath, config);
    await printInConsole(transport, `Updated "${name}" in ${configPath}`);
}

export function setEntry(projectName: string, runner: TScriptRunner = "ts-node") {
    const isPkg = (process as any).pkg;

    if (isPkg) {
        return {
            entry: {
                command: process.execPath,
                args: [],
                cwd: process.cwd(),
            },
        };
    }

    const projectPath = path.resolve(process.cwd(), projectName);

    if (platform() === "darwin" || platform() === "linux") {
        return {
            entry: {
                command: "bash",
                args: ["-c", `cd "${projectPath}" && npx ${runner} src/server.ts`],
            },
        };
    } else if (platform() === "win32") {
        return {
            entry: {
                command: "cmd",
                args: [
                    "/c",
                    `cd /d ${projectPath} && npx ${runner} src/server.ts`, // ⬅ no quotes
                ],
            },
        };
    } else {
        throw new Error("Unsupported platform");
    }
}

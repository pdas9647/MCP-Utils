import { ITool, TToolsMap } from "../types/tool";

const getAllTools = (tools: TToolsMap): ITool[] => Object.values(tools).filter(Boolean);

const getToolsByCategory = (tools: TToolsMap): Record<ITool["category"], ITool[]> => {
    const toolsArray = getAllTools(tools);
    const grouped: Record<string, ITool[]> = {};

    toolsArray.forEach((tool: ITool) => {
        if (tool && tool.category) {
            if (!grouped[tool.category]) {
                grouped[tool.category] = [];
            }
            grouped[tool.category].push(tool);
        }
    });

    return grouped;
}

export { getToolsByCategory };

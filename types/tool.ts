export interface IToolParameter {
    name: string;
    techDescription: string;
    userFriendlyDescription: string;
    optional: boolean;
    parameters?: {
        name: string;
        techDescription: string;
        userFriendlyDescription: string;
        optional: boolean;
        parameters?: {
            name: string;
            techDescription: string;
            userFriendlyDescription: string;
            optional: boolean;
            parameters?: {
                name: string;
                techDescription: string;
                userFriendlyDescription: string;
                optional: boolean;
                parameters?: {
                    name: string;
                    techDescription: string;
                    userFriendlyDescription: string;
                    optional: boolean;
                }[];
            }[];
        }[];
    }[];
}

export interface ITool {
    name: string;
    category: string;
    techDescription: string;
    userFriendlyDescription: string;
    parameters: IToolParameter[];
}

export type TToolsMap = Record<string, ITool>;

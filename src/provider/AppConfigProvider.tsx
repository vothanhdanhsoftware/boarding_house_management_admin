import React, { createContext, useContext, useState, useEffect } from "react";
import { ConfigProvider, theme } from "antd";

type ThemeMode = "light" | "dark";

interface AppConfigContextType {
    themeMode: ThemeMode;
    toggleTheme: () => void;
    language: string;
    setLanguage: (lang: string) => void;
}

const AppConfigContext = createContext<AppConfigContextType | undefined>(undefined);

export const useAppConfig = () => {
    const context = useContext(AppConfigContext);
    if (!context) {
        throw new Error("useAppConfig must be used within an AppConfigProvider");
    }
    return context;
};

export const AppConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
        const saved = localStorage.getItem("themeMode");
        return (saved as ThemeMode) || "light";
    });
    const [language, setLanguage] = useState<string>(() => {
        const saved = localStorage.getItem("language");
        return saved || "vi";
    });

    useEffect(() => {
        localStorage.setItem("themeMode", themeMode);
        if (themeMode === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [themeMode]);

    useEffect(() => {
        localStorage.setItem("language", language);
    }, [language]);

    const toggleTheme = () => {
        setThemeMode((prev) => (prev === "light" ? "dark" : "light"));
    };

    return (
        <AppConfigContext.Provider value={{ themeMode, toggleTheme, language, setLanguage }}>
            <ConfigProvider
                theme={{
                    algorithm: themeMode === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
                    token: {
                        colorPrimary: "#1677ff",
                        borderRadius: 6,
                    },
                }}
            >
                {children}
            </ConfigProvider>
        </AppConfigContext.Provider>
    );
};

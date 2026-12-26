

//a library dealing with functions for themes.

export type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";

const STORAGE_KEY = "nexus-theme";

export const resolveTheme = (theme: ThemePreference): Theme => {
    if (theme === "system") {
        return typeof window !== "undefined" &&
            window.matchMedia?.("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    }
    return theme;
};

//retrieving stored theme in local storage
export const getStoredTheme = (): Theme => {
    try {
        return localStorage.getItem(STORAGE_KEY) === "dark"? "dark" : "light";
    } catch 
    {
        return "light"; 
    }
}


// sets the .dark class that shadcn/Tailwind v4 keys off, and persists it in local storage. 
// adding a "dark" class to the documentElement(html) is what makes it work in tailwind. Removing "dark" simply makes it light.    
export const applyTheme = (theme: ThemePreference) => {
    const resolved = resolveTheme(theme);
    document.documentElement.classList.toggle("dark", resolved === "dark");    //if theme is dark, add the "dark" class otherwise remove the dark class.  
    try {
        localStorage.setItem(STORAGE_KEY, resolved);
    } catch {
         //possibly storage is unavailable (incognito mode etc.), the class is still applied tho lol. 
    }
}
export const getFullUrl = (url?: string) => {
    if (!url) {
        return "";
    }
    if (/^https?:\/\//i.test(url)) {
        return url;
    }
    return `${import.meta.env.VITE_IMG_URL}${url}`;
}
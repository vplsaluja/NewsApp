export type Article = {
    title: string;
    description: string;
    url: string;
};

const API_KEY = "";
export const PAGE_SIZE = 10;


export const fetchNews = async (pageNum: number) => {
    const url = `https://newsapi.org/v2/top-headlines?country=us&pageSize=${PAGE_SIZE}&page=${pageNum}&apiKey=${API_KEY}`;
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error('Failed to fetch articles');
    }
    const data = await response.json();
    if (data.status !== "ok") {
        throw new Error(data.message || 'API error');
    }
    return data.articles as Article[]
}
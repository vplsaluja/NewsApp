import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, Text, TouchableOpacity, View } from "react-native"
import { Article, fetchNews, PAGE_SIZE } from "../api/FetchNews";
import AsyncStorage from "@react-native-async-storage/async-storage";


const CACHE_KEY = "news_cache_key";
const NewsList: React.FC = () => {

    const [articles, setArticles] = useState<Article[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState<boolean>(false);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState<boolean>(true);

    useEffect(() => {
        AsyncStorage.getItem(CACHE_KEY).then(cache => {
            if (cache) setArticles(JSON.parse(cache));
        });
        loadArticles(1, true);
    }, []);

    useEffect(() => {
        if (articles.length > 0) {
            AsyncStorage.setItem(CACHE_KEY, JSON.stringify(articles));
        }
    }, [articles]);

    const loadArticles = useCallback(
        async (targetPage: number, overwrite = false) => {
            if (loading) return;
            setLoading(true);
            setError(null);
            try {
                if (!overwrite && articles.length >= PAGE_SIZE * targetPage) {
                    setLoading(false);
                    return;
                }
                const newArticles = await fetchNews(targetPage);
                setHasMore(newArticles.length === PAGE_SIZE);
                setArticles(old =>
                    overwrite || targetPage === 1
                        ? newArticles
                        : [...old, ...newArticles.filter(a => !old.some(o => o.url === a.url))]
                );
                setPage(targetPage);
            } catch (e: any) {
                setError(e.message || 'Something went wrong');
            }
            setLoading(false);
        },
        [loading, articles]
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadArticles(1, true);
        setRefreshing(false);
    };

    const onEndReached = () => {
        if (!loading && hasMore) {
            loadArticles(page + 1);
        }
    };

    const renderItem = ({ item }: { item: Article }) => (
        <TouchableOpacity onPress={() => { }}>
            <View style={{ padding: 16, borderBottomWidth: 1, borderColor: '#eee' }}>
                <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>{item.title}</Text>
                <Text>{item.description}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={{ flex: 1 }}>
            {error && (
                <View style={{ backgroundColor: '#fee', padding: 8 }}>
                    <Text style={{ color: 'red' }}>{error}</Text>
                </View>
            )}
            <FlatList
                data={articles}
                keyExtractor={item => item.url}
                renderItem={renderItem}
                onEndReached={onEndReached}
                onEndReachedThreshold={0.2}
                ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 16 }} /> : null}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            />
        </View>
    );
}

export default NewsList;
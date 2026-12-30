
import { useEffect, useState } from "react";

export function useApi(fn, a, b) {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [n, setN] = useState(0);

    useEffect(() => {
        let ignore = false;

        async function fetchData() {
            setLoading(true);
            setError(null);

            try {
                const result = await fn(a, b);

                if (!ignore) {
                    setData(result);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err);
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchData();

        return () => {
            ignore = true;
        };
    }, [fn, a, b, n]);

    function reload() {
        setN(current => current + 1);
    }

    return { data, error, loading, reload };
}

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { fromRow } from "./products";

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        if (!supabase) {
          throw new Error(
            "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local",
          );
        }

        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("active", true)
          .order("id");

        if (error) throw error;
        if (!cancelled) setProducts(data.map(fromRow));
      } catch (err) {
        if (cancelled) return;
        console.error("Could not load products:", err);
        setError(err.message || "Unknown error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ProductsContext.Provider value={{ products, loading, error }}>
      {children}
    </ProductsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
  return useContext(ProductsContext);
}

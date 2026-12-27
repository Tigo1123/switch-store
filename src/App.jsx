import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { ProductsProvider } from "./ProductsContext";
import Store from "./Store";

// كود الإدارة يُحمّل فقط عند فتح /admin، فلا يبطئ المتجر
const Admin = lazy(() => import("./Admin"));

export default function App() {
  return (
    <Routes>
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={null}>
            <Admin />
          </Suspense>
        }
      />
      <Route
        path="*"
        element={
          <ProductsProvider>
            <Store />
          </ProductsProvider>
        }
      />
    </Routes>
  );
}

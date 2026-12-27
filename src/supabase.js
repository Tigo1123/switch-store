import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// If a value is missing, export null so the site still opens.
// ProductsContext then shows the "error.load" message.
export const supabase = url && key ? createClient(url, key) : null;

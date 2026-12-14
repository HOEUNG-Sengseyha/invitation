import type { SupabaseClient } from "@supabase/supabase-js";

export interface Guest {
  id: string; name: string; code: string; opened_at: string | null; open_count: number; created_at: string;
  rsvp: "coming" | "declined" | null; party_size: number;
}
/** One interface, two back-ends: the owner (RLS) and a couple holding a private token (RPC). */
export interface GuestApi {
  list(): Promise<{ guests: Guest[]; error?: string }>;
  add(names: string[]): Promise<string | null>;
  rename(id: string, name: string): Promise<void>;
  remove(id: string): Promise<void>;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
const makeCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => ALPHABET[b % ALPHABET.length]).join("");

export const ownerApi = (sb: SupabaseClient, weddingId: string): GuestApi => ({
  async list() {
    const { data, error } = await sb.from("guests").select("*").eq("wedding_id", weddingId).order("created_at");
    return error ? { guests: [], error: error.message } : { guests: data as Guest[] };
  },
  async add(names) {
    for (let i = 0; i < 3; i++) {
      const { error } = await sb.from("guests").insert(names.map((name) => ({ wedding_id: weddingId, name, code: makeCode() })));
      if (!error) return null;
      if (error.code !== "23505") return error.message;
    }
    return "Could not create unique codes, try again.";
  },
  async rename(id, name) { await sb.from("guests").update({ name }).eq("id", id); },
  async remove(id) { await sb.from("guests").delete().eq("id", id); },
});

export const tokenApi = (sb: SupabaseClient, token: string): GuestApi => ({
  async list() {
    const { data, error } = await sb.rpc("m_get", { p_token: token });
    if (error || !data) return { guests: [], error: error?.message || "invalid" };
    return { guests: (data as { guests: Guest[] }).guests };
  },
  async add(names) { const { error } = await sb.rpc("m_add_guests", { p_token: token, p_names: names }); return error?.message ?? null; },
  async rename(id, name) { await sb.rpc("m_rename_guest", { p_token: token, p_id: id, p_name: name }); },
  async remove(id) { await sb.rpc("m_delete_guest", { p_token: token, p_id: id }); },
});

/* ---------------- wishes ---------------- */
export interface Wish { id: string; author: string; message: string; hidden: boolean; created_at: string }
export interface WishApi {
  list(): Promise<{ wishes: Wish[]; error?: string }>;
  setHidden(id: string, hidden: boolean): Promise<void>;
  remove(id: string): Promise<void>;
}
export const ownerWishApi = (sb: SupabaseClient, weddingId: string): WishApi => ({
  async list() {
    const { data, error } = await sb.from("wishes").select("*").eq("wedding_id", weddingId).order("created_at", { ascending: false });
    return error ? { wishes: [], error: error.message } : { wishes: data as Wish[] };
  },
  async setHidden(id, hidden) { await sb.from("wishes").update({ hidden }).eq("id", id); },
  async remove(id) { await sb.from("wishes").delete().eq("id", id); },
});
export const tokenWishApi = (sb: SupabaseClient, token: string): WishApi => ({
  async list() {
    const { data, error } = await sb.rpc("m_wishes", { p_token: token });
    return error ? { wishes: [], error: error.message } : { wishes: (data as Wish[]) ?? [] };
  },
  async setHidden(id, hidden) { await sb.rpc("m_wish_hide", { p_token: token, p_id: id, p_hidden: hidden }); },
  async remove(id) { await sb.rpc("m_wish_delete", { p_token: token, p_id: id }); },
});

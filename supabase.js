// supabase.js
// IMPORTANT: rotate this anon key if it's real/production. Keep anon key public only.
const SUPABASE_URL = "https://lgwjgdnmnaesimezfazu.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxnd2pnZG5tbmFlc2ltZXpmYXp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MTUyMjMsImV4cCI6MjA3OTI5MTIyM30.q53rXc6EyJ4cryZ2Ll1itYur4vNbeR_KleBZGU49MUw";

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// When a user signs in, ensure they have a profile row (client-side fallback).
supabase.auth.onAuthStateChange(async (event, session) => {
  try {
    if ((event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') && session?.user) {
      const user = session.user;
      // Check if profile exists
      const { data: existing, error: selErr } = await supabase
        .from('notes')
        .select('id')
        .eq('id', user.id)
        .limit(1)
        .maybeSingle();

      if (selErr) {
        console.error("notes.select error:", selErr);
        return;
      }

      if (!existing) {
        const name = user.user_metadata?.full_name || user.user_metadata?.name || null;
        const insert = await supabase.from('notes').insert([{ id: user.id, email: user.email, name }], { returning: 'minimal' });
        if (insert.error) console.error("notes.insert error:", insert.error);
        else console.log("notes: created profile for", user.id);
      }
    }
  } catch (err) {
    console.error("onAuthStateChange handler error:", err);
  }
});


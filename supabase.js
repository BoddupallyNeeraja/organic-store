// supabase.js
const SUPABASE_URL = "https://lgwjgdnmnaesimezfazu.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxnd2pnZG5tbmFlc2ltZXpmYXp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MTUyMjMsImV4cCI6MjA3OTI5MTIyM30.q53rXc6EyJ4cryZ2Ll1itYur4vNbeR_KleBZGU49MUw";

let supabase = null;

// Initialize Supabase with error handling
async function initSupabase(){
  try {
    if(!window.supabase){
      console.error("Supabase library not loaded");
      return false;
    }
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log("✓ Supabase initialized successfully");
    return true;
  } catch(err){
    console.error("Failed to initialize Supabase:", err);
    return false;
  }
}

// Test connection
async function testSupabaseConnection(){
  try {
    if(!supabase) await initSupabase();
    
    const { data, error } = await supabase.auth.getSession();
    if(error) throw error;
    
    console.log("✓ Supabase connection test passed");
    return true;
  } catch(err){
    console.error("✗ Supabase connection test failed:", err.message);
    return false;
  }
}

// Auto-create profile on signup
if(typeof window !== 'undefined'){
  window.addEventListener('load', async ()=>{
    await initSupabase();
    
    supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        console.log("Auth state changed:", event);
        
        if ((event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') && session?.user) {
          const user = session.user;
          console.log("User logged in:", user.email);
          
          const { data: existing } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', user.id)
            .maybeSingle();

          if (!existing) {
            const name = user.user_metadata?.full_name || user.user_metadata?.name || "User";
            console.log("Creating new profile for:", user.id);
            
            const { error } = await supabase.from('profiles').insert([
              { id: user.id, email: user.email, full_name: name, created_at: new Date() }
            ]);
            if (error) console.error("Profile creation error:", error);
            else console.log("✓ Profile created");
          } else {
            console.log("✓ Profile already exists");
          }
        }
      } catch (err) {
        console.error("Auth state change error:", err);
      }
    });
  });
}


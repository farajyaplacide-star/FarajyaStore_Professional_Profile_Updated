(() => {
  "use strict";
  const start = async () => {
    const client = window.supabaseClient;
    const searchInput = document.querySelector(".search-box");
    const moviesGrid = document.getElementById("movies-grid");
    const seriesGrid = document.getElementById("series-grid");
    const moviesStatus = document.getElementById("movies-status");
    const seriesStatus = document.getElementById("series-status");
    if (!client) { console.error("Supabase client unavailable."); return; }
    let moviesData = [], seriesData = [];
    function createCard(item, type) {
      const card = document.createElement("article"); card.className = "card";
      const poster = document.createElement("img"); poster.src = item.poster_url || "https://placehold.co/300x400?text=No+Poster"; poster.alt = `${item.title || "Untitled"} poster`; poster.loading = "lazy";
      poster.onerror = () => { poster.onerror = null; poster.src = "https://placehold.co/300x400?text=No+Poster"; };
      const content = document.createElement("div"); content.className = "card-content";
      const title = document.createElement("h3"); title.textContent = item.title || "Untitled";
      const description = document.createElement("p"); description.textContent = item.description || "No description available.";
      content.append(title, description);
      if (type === "series") { const episode = document.createElement("p"); episode.className = "episode"; episode.textContent = item.episodes ? `Episodes: ${item.episodes}` : "Episodes coming soon"; content.appendChild(episode); }
      card.append(poster, content); return card;
    }
    function display(data, grid, type) { grid.replaceChildren(...data.map(item => createCard(item, type))); }
    async function loadTable(table, grid, status, type) {
      status.hidden = false; status.textContent = `Loading ${type === "movie" ? "movies" : "series"}…`;
      try { const { data, error } = await client.from(table).select("*").order("created_at", { ascending: false }); if (error) throw error;
        const rows = data || []; display(rows, grid, type); status.textContent = rows.length ? "" : `No ${table} available yet. Check back soon!`; status.hidden = rows.length > 0; return rows;
      } catch (error) { console.error(`Could not load ${table}:`, error); status.textContent = `Unable to load ${table}. Please try again later.`; status.hidden = false; return []; }
    }
    function filterContent() {
      const q = (searchInput?.value || "").trim().toLowerCase();
      const matches = (row) => (row.title || "").toLowerCase().includes(q) || (row.description || "").toLowerCase().includes(q);
      const m = moviesData.filter(matches), s = seriesData.filter(matches);
      display(m, moviesGrid, "movie"); display(s, seriesGrid, "series");
      if (q) { moviesStatus.hidden = m.length > 0; seriesStatus.hidden = s.length > 0; moviesStatus.textContent = "No movies match your search."; seriesStatus.textContent = "No series match your search."; }
      else { moviesStatus.hidden = moviesData.length > 0; seriesStatus.hidden = seriesData.length > 0; moviesStatus.textContent = moviesData.length ? "" : "No movies available yet. Check back soon!"; seriesStatus.textContent = seriesData.length ? "" : "No series available yet. Check back soon!"; }
    }
    async function updateAuthNavigation() {
      const signOut = document.getElementById("signOutButton");
      if (!signOut) return;
      const { data: { session }, error } = await client.auth.getSession();
      if (error) console.error("Could not check the current account:", error);
      signOut.hidden = !session;
      if (!signOut.dataset.handlerAttached) {
        signOut.dataset.handlerAttached = "true";
        signOut.addEventListener("click", async () => {
          signOut.disabled = true;
          signOut.textContent = "Signing out…";
          const { error: signOutError } = await client.auth.signOut();
          if (signOutError) {
            alert(`Could not sign out: ${signOutError.message}`);
            signOut.disabled = false;
            signOut.textContent = "Sign out";
            return;
          }
          signOut.hidden = true;
          signOut.disabled = false;
          signOut.textContent = "Sign out";
          window.location.href = "index.html";
        });
      }
      client.auth.onAuthStateChange((_event, nextSession) => {
        signOut.hidden = !nextSession;
      });
    }
    if (searchInput) searchInput.addEventListener("input", filterContent);
    [moviesData, seriesData] = await Promise.all([loadTable("movies", moviesGrid, moviesStatus, "movie"), loadTable("series", seriesGrid, seriesStatus, "series")]);
    filterContent(); await updateAuthNavigation();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

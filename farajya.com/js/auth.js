(() => {
  "use strict";
  const ready = (callback) => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", callback);
    else callback();
  };
  ready(() => {
    const client = window.supabaseClient;
    const message = document.getElementById("authMessage");
    const showMessage = (text, isError = true) => {
      if (!message) return;
      message.textContent = text;
      message.style.color = isError ? "#fca5a5" : "#86efac";
    };
    if (!client) { showMessage("The account service could not load. Refresh and try again."); return; }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = document.getElementById("loginButton");
      button.disabled = true; button.textContent = "Logging in…";
      try {
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        showMessage("Login successful. Opening your account…", false);
        const requestedPage = new URLSearchParams(window.location.search).get("redirect");
        // Only allow this site's known profile destination.
        window.location.replace(requestedPage === "profile.html" ? "profile.html" : "index.html");
      } catch (error) { showMessage(error.message || "Login failed. Please try again."); }
      finally { button.disabled = false; button.textContent = "Login"; }
    });

    const registerForm = document.getElementById("registerForm");
    if (registerForm) registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = document.getElementById("registerButton");
      const username = document.getElementById("username").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirmPassword").value;
      if (!username) return showMessage("Please enter a username.");
      if (password.length < 8) return showMessage("Use a password with at least 8 characters.");
      if (password !== confirmPassword) return showMessage("The passwords do not match.");
      button.disabled = true; button.textContent = "Creating account…";
      try {
        const { data, error } = await client.auth.signUp({
          email, password, options: { data: { username } }
        });
        if (error) throw error;
        if (data.session) {
          showMessage("Account created. Your profile is ready.", false);
          window.location.replace("profile.html");
        } else {
          showMessage("Account created. Check your email to confirm your address, then log in.", false);
          registerForm.reset();
        }
      } catch (error) { showMessage(error.message || "Registration failed. Please try again."); }
      finally { button.disabled = false; button.textContent = "Create Account"; }
    });
  });
})();

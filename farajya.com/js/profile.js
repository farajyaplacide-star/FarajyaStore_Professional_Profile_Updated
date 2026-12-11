(() => {
  "use strict";

  const whenReady = (fn) => document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", fn)
    : fn();

  whenReady(async () => {
    const client = window.supabaseClient;
    const $ = (id) => document.getElementById(id);
    const message = (text, isError = false) => {
      const node = $("profileMessage");
      node.textContent = text;
      node.style.color = isError ? "#fca5a5" : "#86efac";
    };

    if (!client) {
      message("The account service could not load. Check your internet connection and refresh the page.", true);
      return;
    }

    let currentUser = null;

    async function loadProfile() {
      // Read the locally persisted session first. This avoids false logouts
      // when getUser() is temporarily unable to reach Supabase.
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      const session = sessionData?.session;

      if (!session?.user) {
        message("Please log in again.", true);

        setTimeout(() => {
          window.location.href = "login.html?redirect=profile.html";
        }, 2000);

        return false;
      }

      currentUser = session.user;

      // Refresh/validate the user when possible, but do not discard a valid
      // stored session just because the network request temporarily fails.
      const { data: userData, error: userError } = await client.auth.getUser();
      if (!userError && userData?.user) currentUser = userData.user;

      const { data: profile, error: profileError } = await client
        .from("profiles")
        .select("username, email, avatar_url, created_at")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (profileError) throw profileError;

      const username = profile?.username || currentUser.user_metadata?.username || "User";
      $("displayUsername").textContent = username;
      $("profileEmail").textContent = currentUser.email || profile?.email || "";
      $("editUsername").value = username;
      $("editEmail").value = currentUser.email || profile?.email || "";

      const createdAt = profile?.created_at || currentUser.created_at;
      $("joinDate").textContent = createdAt
        ? "Member since " + new Date(createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })
        : "Farajya.Store member";

      const avatar = profile?.avatar_url || currentUser.user_metadata?.avatar_url;
      if (avatar) {
        $("avatarPreview").src = avatar;
        $("avatarPreview").hidden = false;
        $("avatarFallback").hidden = true;
      } else {
        $("avatarPreview").removeAttribute("src");
        $("avatarPreview").hidden = true;
        $("avatarFallback").hidden = false;
      }
      return true;
    }

    client.auth.onAuthStateChange((event, session) => {
      console.log("Auth event:", event);

      if (event === "SIGNED_OUT") {
        window.location.href = "login.html";
      }
    });

    try {
      const loaded = await loadProfile();
      if (loaded) message("Your profile is ready.");
    } catch (error) {
      console.error("Farajya profile loading error:", error);
      message("Could not load your profile: " + (error.message || "Please refresh and try again."), true);
    }

    $("profileForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!currentUser) return;

      const username = $("editUsername").value.trim();
      const newEmail = $("editEmail").value.trim();
      if (!username) return message("Username cannot be empty.", true);
      if (!newEmail) return message("Email address cannot be empty.", true);

      const button = $("saveProfileButton");
      button.disabled = true;
      button.textContent = "Saving…";

      try {
        const { error: updateError } = await client
          .from("profiles")
          .update({ username })
          .eq("id", currentUser.id);
        if (updateError) throw updateError;

        let emailMessage = "";
        if (newEmail.toLowerCase() !== (currentUser.email || "").toLowerCase()) {
          const { error: emailError } = await client.auth.updateUser({ email: newEmail });
          if (emailError) throw emailError;
          emailMessage = " Check your new email for a confirmation link; it may not change until confirmed.";
        }

        await loadProfile();
        message("Your profile details have been saved." + emailMessage);
      } catch (error) {
        console.error("Profile save error:", error);
        message(error.message || "Could not save your profile.", true);
      } finally {
        button.disabled = false;
        button.textContent = "Save Changes";
      }
    });

    $("uploadAvatarButton").addEventListener("click", async () => {
      if (!currentUser) return;
      const file = $("avatarFile").files?.[0];
      if (!file) return message("Please choose an image first.", true);
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return message("Choose a PNG, JPG, or WebP image.", true);
      if (file.size > 3 * 1024 * 1024) return message("Your image must be 3 MB or smaller.", true);

      const button = $("uploadAvatarButton");
      button.disabled = true;
      button.textContent = "Uploading…";

      try {
        const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
        const path = `${currentUser.id}/avatar-${Date.now()}.${extension}`;
        const { error: uploadError } = await client.storage
          .from("profile-pictures")
          .upload(path, file, { upsert: true, contentType: file.type });
        if (uploadError) throw uploadError;

        const { data } = client.storage.from("profile-pictures").getPublicUrl(path);
        const { error: saveError } = await client
          .from("profiles")
          .update({ avatar_url: data.publicUrl })
          .eq("id", currentUser.id);
        if (saveError) throw saveError;

        await loadProfile();
        $("avatarFile").value = "";
        message("Your profile picture has been updated.");
      } catch (error) {
        console.error("Avatar upload error:", error);
        message("Picture upload failed: " + (error.message || "Please try again."), true);
      } finally {
        button.disabled = false;
        button.textContent = "Upload Picture";
      }
    });

    $("signOutButton").addEventListener("click", async () => {
      const button = $("signOutButton");
      button.disabled = true;
      button.textContent = "Signing out…";
      const { error } = await client.auth.signOut();
      if (error) {
        message("Could not sign out: " + error.message, true);
        button.disabled = false;
        button.innerHTML = "<span aria-hidden=\"true\">↪</span> Sign Out";
        return;
      }
      window.location.replace("login.html");
    });
  });
})();

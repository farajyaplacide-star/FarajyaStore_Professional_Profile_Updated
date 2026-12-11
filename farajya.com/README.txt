FARAJYA.STORE - Supabase-connected website

Files:
- index.html: main movies and series page
- login.html / register.html: Supabase Auth pages
- profile.html: username, email and avatar editor
- js/supabase-client.js: shared Supabase URL and publishable key
- js/scripts.js: homepage content and signed-in navigation
- js/auth.js: login and registration handlers
- js/profile.js: profile loading, editing and avatar upload
- SUPABASE_STORAGE_SETUP.sql: creates the profile-avatars bucket and owner-only upload policies

IMPORTANT SETUP BEFORE TESTING AVATAR UPLOADS:
1. In Supabase SQL Editor, review and run SUPABASE_STORAGE_SETUP.sql once.
2. The SQL creates a public profile-avatars bucket, limited to PNG/JPEG/WebP files up to 3 MB.
3. Existing profile table policies and grants must remain as configured in your project.
4. The profile page updates email through Supabase Auth. If email confirmation is enabled, the user must confirm the new address.
5. The site uses only the public publishable key. Never put a service_role/secret key in browser files.

To run locally:
1. Extract this ZIP.
2. Open the farajya.com folder in Visual Studio Code.
3. Use Live Server on index.html.
4. Test login with an existing account.

Note: This project does not grant administrator privileges from the editable profiles.role field. Keep farajya_admins as the authoritative administrator allowlist and protect its RLS policies.

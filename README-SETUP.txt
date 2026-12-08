ANJAL ENGLISH READING LIBRARY - STUDENT REGISTRATION SETUP
==========================================================

IMPORTANT: The HTML file alone cannot send student registrations to you.
It must be connected to a hosted backend. This project uses Supabase (database
and server function) and Resend (email delivery). Until the setup below is
completed and tested, no registration or email notification will be sent.

FILES
-----
index.html                              Website + student registration form
supabase/schema.sql                     Database table and security settings
supabase/functions/register-student/index.ts  Server endpoint + email notification

STEP 1 - Create a Supabase project
---------------------------------
1. Create a project at https://supabase.com/ and wait for it to finish.
2. Open Project Settings > API.
3. Copy the Project URL and the anon/public key (NOT the service_role key).
4. Open index.html in VS Code.
5. Find these lines near the top of the main script:
     const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
     const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
6. Replace the placeholders with your Project URL and anon/public key.
   Never put the service_role key in index.html.

STEP 2 - Create the registrations table
---------------------------------------
1. In Supabase, open SQL Editor > New query.
2. Paste the complete contents of supabase/schema.sql.
3. Click Run.

STEP 3 - Set up email notifications
----------------------------------
1. Create an account at https://resend.com/.
2. Verify a sending domain in Resend and obtain an API key.
   Resend may restrict sending to verified recipients until your domain is verified.
3. Install the Supabase CLI and sign in; link your local project:
     supabase login
     supabase link --project-ref YOUR_PROJECT_REF
4. Set the server secrets (replace the example values):
     supabase secrets set NOTIFY_EMAIL="your-email@example.com" RESEND_API_KEY="re_xxxxxxxxx" FROM_EMAIL="Anjal Reading Library <notifications@your-verified-domain.com>"
   NOTIFY_EMAIL is the address where you want new-student alerts.
   FROM_EMAIL must use the domain verified in Resend.
5. Deploy the function from this project folder:
     supabase functions deploy register-student
6. Keep JWT verification enabled (the default). The HTML sends the anon key.

STEP 4 - Test before sharing with students
-----------------------------------------
1. Serve the website from localhost or deploy it to HTTPS hosting. Do not rely
   on opening file:// directly in a browser.
2. Submit one test registration using your own test name and school.
3. In Supabase > Table Editor > student_registrations, verify the row exists.
4. Check the inbox and spam folder for the Resend notification.
5. The form displays a success message only when the database saved the record.
   It separately reports whether the email provider accepted the notification.
6. If email is not sent, check Supabase > Edge Functions > Logs and Resend logs.

RUN LOCALLY IN VS CODE
----------------------
Open this folder in VS Code. For a simple local preview, use the Live Server
extension. The backend must already be deployed to Supabase for registration
submissions to work. For public use, deploy the website to HTTPS hosting.

SECURITY / PRIVACY
------------------
- The service_role key and Resend API key belong ONLY in Supabase secrets.
- The browser is not allowed to read the student registrations table.
- Student name, grade, and school are personal information. Share the site only
  with the intended school community and follow your school's privacy rules.
- The current form remembers registration on the same browser using localStorage.
  This is a convenience gate, not secure student identity verification.
- CORS is currently permissive for initial setup. Before production, edit
  Access-Control-Allow-Origin in index.ts to your exact deployed website origin,
  then redeploy the function.

WHAT IS AND IS NOT GUARANTEED
-----------------------------
The code is prepared, but a working end-to-end registration cannot be honestly
confirmed until you create/configure the Supabase and Resend accounts, deploy
both the website and Edge Function, and complete the live test above. Email
arrival also depends on the email provider and recipient mailbox settings.

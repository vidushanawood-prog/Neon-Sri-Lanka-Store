# Neon Sri Lanka Store — Firestore Security Rules

Copy and deploy these rules in the Firebase Console (**Firestore Database -> Rules**) or deploy the project's `firestore.rules` file via Firebase CLI.

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Default deny catch-all
    match /{document=**} {
      allow read, write: if false;
    }

    function isSignedIn() {
      return request.auth != null;
    }

    function isValidId(id) {
      return id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$');
    }

    function isAdmin() {
      return isSignedIn() && (
        (
          request.auth.token.email == "vidushanawood@gmail.com" &&
          request.auth.token.email_verified == true
        ) ||
        exists(/databases/$(database)/documents/admins/$(request.auth.uid))
      );
    }

    // Public catalog: anyone can read; only the verified admin can write
    match /apps/{appId} {
      allow read: if true;
      allow create, update: if isAdmin() && isValidId(appId);
      allow delete: if isAdmin() && isValidId(appId);
    }

    // Admin allowlist: users can check only their own UID; client writes disabled
    match /admins/{adminUid} {
      allow get: if isSignedIn() && isValidId(adminUid) && request.auth.uid == adminUid;
      allow list, create, update, delete: if false;
    }
  }
}
```

## Notes
- For production security, the full deployed `firestore.rules` file in the project root also enforces strict field types, size limits, server timestamps (`request.time`), URL scheme validation (`https://` or `http://`), and allowed key constraints.
- Make sure **Email/Password** and **Google** sign-in providers are both enabled under **Authentication -> Sign-in method** in your Firebase Console.
- Create your admin user (`vidushanawood@gmail.com`) under **Authentication -> Users** and verify the email address (or add a document at `admins/{uid}` with `{ email: "vidushanawood@gmail.com", role: "admin" }` in Firestore).

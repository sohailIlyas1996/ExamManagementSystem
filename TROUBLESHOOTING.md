# Troubleshooting Guide - Data Not Saving to Firebase

If data is not saving to Firebase, follow these steps to diagnose and fix the issue:

## Step 1: Check Browser Console

1. Open your browser's Developer Tools (F12 or Right-click → Inspect)
2. Go to the **Console** tab
3. Look for any error messages in red
4. Common errors you might see:
   - `permission-denied` - Firestore security rules blocking writes
   - `unavailable` - Network/Firebase connection issue
   - `Firebase is not initialized` - Configuration issue

## Step 2: Verify Firestore is Enabled

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **eslexam**
3. Click on **Firestore Database** in the left menu
4. If you see "Create database" button, click it and:
   - Choose **Start in test mode**
   - Select a location
   - Click **Enable**

## Step 3: Check Firestore Security Rules

This is the **most common issue**!

1. In Firebase Console, go to **Firestore Database** → **Rules**
2. Make sure your rules allow writes. For testing, use:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /assessments/{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. Click **Publish** to save the rules
4. Wait a few seconds for rules to propagate

## Step 4: Verify Firebase Configuration

1. Open `firebase-config.js` in your project
2. Make sure all values are correct:
   - `apiKey` should start with "AIza..."
   - `projectId` should be "eslexam"
   - All other fields should match your Firebase project

## Step 5: Test Connection

1. Open `index.html` in your browser
2. Open Developer Tools (F12) → Console tab
3. You should see:
   - "Firebase initialized successfully"
   - "Firestore initialized successfully"
   - "Loading assessments from Firestore..."

If you see errors, note them down.

## Step 6: Test Saving Data

1. Fill out the form with test data
2. Click "Submit Assessment"
3. Watch the console for:
   - "Adding assessment to Firestore: ..."
   - "Assessment added successfully with ID: ..."

If you see an error, it will show the specific error code and message.

## Common Error Codes and Solutions

### `permission-denied`
**Problem**: Firestore security rules are blocking writes
**Solution**: Update your Firestore rules (see Step 3)

### `unavailable`
**Problem**: Network issue or Firebase service unavailable
**Solution**: 
- Check your internet connection
- Check [Firebase Status](https://status.firebase.google.com/)
- Try again in a few minutes

### `invalid-argument`
**Problem**: Data format issue
**Solution**: Check that all form fields are filled correctly

### `Firebase is not initialized`
**Problem**: Firebase SDK not loaded or config error
**Solution**: 
- Check that `firebase-config.js` is loaded before `script.js`
- Verify Firebase SDK scripts are loading (check Network tab)
- Make sure you're not blocking scripts with an ad blocker

## Step 7: Check Firestore Database

1. Go to Firebase Console → Firestore Database → Data
2. You should see a collection called `assessments`
3. If the collection exists but is empty, check the console for errors
4. If the collection doesn't exist, try saving again after fixing security rules

## Still Not Working?

1. **Clear browser cache** and reload the page
2. **Try a different browser** to rule out browser-specific issues
3. **Check Network tab** in Developer Tools:
   - Look for requests to `firestore.googleapis.com`
   - Check if they're returning errors (status code 403 = permission denied)
4. **Verify your Firebase project**:
   - Make sure you're using the correct project
   - Check that Firestore is enabled (not Realtime Database)

## Quick Test

Run this in your browser console after the page loads:

```javascript
// Test if Firebase is initialized
console.log("Firebase:", typeof firebase !== "undefined" ? "✓ Loaded" : "✗ Not loaded");
console.log("Firestore db:", typeof db !== "undefined" ? "✓ Initialized" : "✗ Not initialized");

// Test write permission
if (typeof db !== "undefined") {
  db.collection("assessments").add({
    test: true,
    timestamp: firebase.firestore.FieldValue.serverTimestamp()
  })
  .then(() => console.log("✓ Write test successful"))
  .catch((error) => console.error("✗ Write test failed:", error.code, error.message));
}
```

This will tell you exactly what's wrong!

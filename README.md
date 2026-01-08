# Student Assessment Record System

A web-based application for managing and tracking student assessment records with cloud database storage using Firebase Firestore.

## Features

- ✅ Add, edit, and delete student assessment records
- ✅ View detailed assessment information in a modal
- ✅ Search assessments by student name or assessment name
- ✅ Sort assessments by date, student name, or marks
- ✅ Cloud database storage using Firebase Firestore
- ✅ Responsive design (mobile-friendly)
- ✅ Real-time data synchronization

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- Firebase Firestore (Cloud Database)

## Setup Instructions

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard to create your project

### 2. Enable Firestore Database

1. In your Firebase project, go to **Firestore Database** in the left sidebar
2. Click **Create database**
3. Choose **Start in test mode** (for development) or **Production mode** (for production)
4. Select a location for your database (choose the closest to your users)
5. Click **Enable**

### 3. Get Your Firebase Configuration

1. In Firebase Console, click the **gear icon** (⚙️) next to "Project Overview"
2. Select **Project settings**
3. Scroll down to **Your apps** section
4. Click the **Web icon** (`</>`) to add a web app
5. Register your app with a nickname (e.g., "Assessment System")
6. Copy the `firebaseConfig` object

### 4. Configure Firebase in Your Project

1. Open `firebase-config.js` in your project
2. Replace the placeholder values with your actual Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

### 5. Set Up Firestore Security Rules (Important!)

1. In Firebase Console, go to **Firestore Database** → **Rules**
2. For development/testing, use these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /assessments/{document=**} {
      allow read, write: if true; // Allow all reads and writes (for testing only)
    }
  }
}
```

3. Click **Publish**

⚠️ **Security Note**: The above rules allow anyone to read/write. For production, implement proper authentication and security rules.

### 6. Open the Application

1. Open `index.html` in a web browser
2. The application should now connect to your Firebase database

## File Structure

```
ExamMarkingSystem/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript functionality
├── firebase-config.js  # Firebase configuration
└── README.md           # This file
```

## Usage

1. **Add Assessment**: Fill out the form and click "Submit Assessment"
2. **View Details**: Click the "View" button on any record to see full details
3. **Edit Record**: Click the "Edit" button, modify the form, and click "Update Assessment"
4. **Delete Record**: Click the "Delete" button and confirm
5. **Search**: Type in the search box to filter by student or assessment name
6. **Sort**: Use the dropdown to sort records by different criteria

## Firebase Firestore Structure

The application stores data in a collection called `assessments` with the following structure:

```javascript
{
  studentName: string,
  assessmentName: string,
  developmentFeedback: string,
  constructiveFeedback: string,
  marks: number (0-100),
  overallComments: string,
  dateAdded: Timestamp
}
```

## Troubleshooting

### "Firebase not configured" Error

- Make sure you've updated `firebase-config.js` with your Firebase credentials
- Verify that the Firebase SDK scripts are loading correctly

### "Error loading assessments" Message

- Check your Firestore security rules
- Ensure Firestore is enabled in your Firebase project
- Check browser console for detailed error messages

### Data Not Saving

- Verify Firestore security rules allow writes
- Check browser console for errors
- Ensure you have an active internet connection

## Security Best Practices

For production use:

1. **Implement Authentication**: Add Firebase Authentication
2. **Update Security Rules**: Restrict access based on user authentication
3. **Enable App Check**: Protect your app from abuse
4. **Use Environment Variables**: Don't expose API keys in client-side code (consider using Firebase Hosting)

Example production security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /assessments/{document=**} {
      allow read, write: if request.auth != null; // Only authenticated users
    }
  }
}
```

## License

This project is open source and available for educational purposes.

## Support

For Firebase documentation, visit: [https://firebase.google.com/docs](https://firebase.google.com/docs)

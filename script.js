// ============================================
// Student Assessment Record System
// Using Firebase Firestore for cloud database storage
// ============================================

/*
 * FIREBASE FIRESTORE EXPLANATION:
 *
 * Firebase Firestore is a cloud NoSQL database that stores data in collections and documents.
 * Data is stored in the cloud and can be accessed from anywhere with internet connection.
 *
 * Key concepts:
 * - Collections: Groups of documents (like tables in SQL)
 * - Documents: Individual records (like rows in SQL)
 * - Fields: Properties of documents (like columns in SQL)
 *
 * Key methods:
 * - db.collection('name').add(data): Add a new document
 * - db.collection('name').get(): Get all documents
 * - db.collection('name').doc(id).get(): Get a specific document
 * - db.collection('name').doc(id).update(data): Update a document
 * - db.collection('name').doc(id).delete(): Delete a document
 * - db.collection('name').onSnapshot(): Real-time updates listener
 *
 * Benefits:
 * - Cloud storage: Data accessible from any device
 * - Real-time updates: Changes sync automatically
 * - Scalable: Handles large amounts of data
 * - Secure: Built-in security rules
 */

// Firestore collection name for assessments
const COLLECTION_NAME = "assessments";

// Track if we're editing a record
let editingId = null;

// ============================================
// DOM Elements
// ============================================
const assessmentForm = document.getElementById("assessmentForm");
const recordsTableBody = document.getElementById("recordsTableBody");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const noRecords = document.getElementById("noRecords");
const viewModal = document.getElementById("viewModal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");
const closeModalBtn = document.getElementById("closeModalBtn");

// ============================================
// Firebase Firestore Functions (Modular SDK)
// ============================================

// Wait for Firebase to be initialized
let db, firestoreFunctions;
function initFirestore() {
  if (window.firestoreDb && window.firestoreFunctions) {
    db = window.firestoreDb;
    firestoreFunctions = window.firestoreFunctions;
    return true;
  }
  return false;
}

/**
 * Get all assessments from Firestore
 * Returns a Promise that resolves to an array of assessment objects
 */
async function getAssessments() {
  try {
    if (!initFirestore()) {
      throw new Error("Firestore not initialized yet");
    }

    const { collection, getDocs } = firestoreFunctions;
    const assessmentsRef = collection(db, COLLECTION_NAME);
    const snapshot = await getDocs(assessmentsRef);
    const assessments = [];

    snapshot.forEach((doc) => {
      assessments.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    return assessments;
  } catch (error) {
    console.error("Error getting assessments:", error);
    alert(
      "Error loading assessments. Please check your Firebase configuration."
    );
    return [];
  }
}

/**
 * Add a new assessment to Firestore
 * @param {Object} assessment - Assessment object to add
 * @returns {Promise<string>} - Promise that resolves to the document ID
 */
async function addAssessment(assessment) {
  try {
    if (!initFirestore()) {
      throw new Error("Firestore database is not initialized");
    }

    const { collection, addDoc, serverTimestamp } = firestoreFunctions;

    // Add timestamp
    assessment.dateAdded = serverTimestamp();

    console.log("Adding assessment to Firestore:", assessment);

    // Add to Firestore
    const assessmentsRef = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(assessmentsRef, assessment);

    console.log("Assessment added successfully with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding assessment:", error);
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
    throw error;
  }
}

/**
 * Update an existing assessment in Firestore
 * @param {string} id - ID of assessment to update
 * @param {Object} updatedAssessment - Updated assessment object
 * @returns {Promise<boolean>} - Promise that resolves to true if successful
 */
async function updateAssessment(id, updatedAssessment) {
  try {
    if (!initFirestore()) {
      throw new Error("Firestore database is not initialized");
    }

    const { doc, updateDoc } = firestoreFunctions;

    // Don't update the dateAdded field when updating
    delete updatedAssessment.dateAdded;

    const assessmentRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(assessmentRef, updatedAssessment);
    return true;
  } catch (error) {
    console.error("Error updating assessment:", error);
    return false;
  }
}

/**
 * Delete an assessment from Firestore
 * @param {string} id - ID of assessment to delete
 * @returns {Promise<void>}
 */
async function deleteAssessment(id) {
  try {
    if (!initFirestore()) {
      throw new Error("Firestore database is not initialized");
    }

    const { doc, deleteDoc } = firestoreFunctions;
    const assessmentRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(assessmentRef);
  } catch (error) {
    console.error("Error deleting assessment:", error);
    throw error;
  }
}

// ============================================
// Display Functions
// ============================================

/**
 * Format date for display
 * @param {string|Object} dateValue - ISO date string or Firestore timestamp
 */
function formatDate(dateValue) {
  let date;

  // Handle Firestore timestamp
  if (dateValue && typeof dateValue === "object" && dateValue.toDate) {
    date = dateValue.toDate();
  } else if (dateValue && dateValue.seconds) {
    // Handle Firestore timestamp object with seconds
    date = new Date(dateValue.seconds * 1000);
  } else if (dateValue) {
    date = new Date(dateValue);
  } else {
    return "N/A";
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Truncate text for table display
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 */
function truncateText(text, maxLength = 50) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

/**
 * Display all assessments in the table
 * @param {Array} assessments - Array of assessments to display
 */
function displayAssessments(assessments) {
  // Clear existing table rows
  recordsTableBody.innerHTML = "";

  // Show/hide no records message
  if (assessments.length === 0) {
    noRecords.style.display = "block";
    return;
  }

  noRecords.style.display = "none";

  // Create table rows for each assessment
  assessments.forEach((assessment) => {
    const row = document.createElement("tr");

    row.innerHTML = `
            <td>${escapeHtml(assessment.studentName || "")}</td>
            <td>${escapeHtml(assessment.assessmentName || "")}</td>
            <td><strong>${assessment.marks || 0}</strong></td>
            <td class="feedback-text" title="${escapeHtml(
              assessment.developmentFeedback || ""
            )}">
                ${escapeHtml(
                  truncateText(assessment.developmentFeedback || "", 50)
                )}
            </td>
            <td class="feedback-text" title="${escapeHtml(
              assessment.constructiveFeedback || ""
            )}">
                ${escapeHtml(
                  truncateText(assessment.constructiveFeedback || "", 50)
                )}
            </td>
            <td class="feedback-text" title="${escapeHtml(
              assessment.overallComments || ""
            )}">
                ${escapeHtml(
                  truncateText(assessment.overallComments || "", 50)
                )}
            </td>
            <td>${formatDate(assessment.dateAdded)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-view" onclick="viewAssessment('${
                      assessment.id
                    }')">View</button>
                    <button class="btn-edit" onclick="editAssessment('${
                      assessment.id
                    }')">Edit</button>
                    <button class="btn-delete" onclick="deleteAssessmentById('${
                      assessment.id
                    }')">Delete</button>
                </div>
            </td>
        `;

    recordsTableBody.appendChild(row);
  });
}

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} text - Text to escape
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ============================================
// Form Functions
// ============================================

/**
 * Clear the form
 */
function clearForm() {
  assessmentForm.reset();
  editingId = null;
  submitBtn.textContent = "Submit Assessment";
  cancelEditBtn.style.display = "none";
}

/**
 * Populate form with assessment data for editing
 * @param {Object} assessment - Assessment object to edit
 */
function populateForm(assessment) {
  document.getElementById("studentName").value = assessment.studentName || "";
  document.getElementById("assessmentName").value =
    assessment.assessmentName || "";
  document.getElementById("developmentFeedback").value =
    assessment.developmentFeedback || "";
  document.getElementById("constructiveFeedback").value =
    assessment.constructiveFeedback || "";
  document.getElementById("marks").value = assessment.marks || 0;
  document.getElementById("overallComments").value =
    assessment.overallComments || "";

  // Scroll to form
  document
    .querySelector(".form-section")
    .scrollIntoView({ behavior: "smooth" });
}

/**
 * Handle form submission
 */
assessmentForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  // Disable submit button to prevent double submission
  submitBtn.disabled = true;
  submitBtn.textContent = "Saving...";

  // Get form values
  const assessment = {
    studentName: document.getElementById("studentName").value.trim(),
    assessmentName: document.getElementById("assessmentName").value.trim(),
    developmentFeedback: document
      .getElementById("developmentFeedback")
      .value.trim(),
    constructiveFeedback: document
      .getElementById("constructiveFeedback")
      .value.trim(),
    marks: parseInt(document.getElementById("marks").value) || 0,
    overallComments: document.getElementById("overallComments").value.trim(),
  };

  // Validate required fields
  if (!assessment.studentName || !assessment.assessmentName) {
    alert(
      "Please fill in all required fields (Student Name and Assessment Name)."
    );
    submitBtn.disabled = false;
    submitBtn.textContent = editingId
      ? "Update Assessment"
      : "Submit Assessment";
    return;
  }

  // Validate marks range
  if (assessment.marks < 0 || assessment.marks > 100) {
    alert("Marks must be between 0 and 100.");
    submitBtn.disabled = false;
    submitBtn.textContent = editingId
      ? "Update Assessment"
      : "Submit Assessment";
    return;
  }

  try {
    // If editing, update existing record
    if (editingId) {
      const success = await updateAssessment(editingId, assessment);
      if (success) {
        alert("Assessment updated successfully!");
        clearForm();
        await loadAndDisplayAssessments();
      } else {
        alert("Error updating assessment. Please try again.");
      }
    } else {
      // Add new record
      const docId = await addAssessment(assessment);
      console.log("Assessment saved with document ID:", docId);
      alert("Assessment added successfully!");
      clearForm();
      await loadAndDisplayAssessments();
    }
  } catch (error) {
    console.error("Error saving assessment:", error);
    console.error("Full error details:", error);

    // Provide more specific error messages
    let errorMessage = "Error saving assessment. ";
    if (error.code === "permission-denied") {
      errorMessage +=
        "Permission denied. Please check your Firestore security rules.";
    } else if (error.code === "unavailable") {
      errorMessage +=
        "Firestore is unavailable. Please check your internet connection.";
    } else if (error.message) {
      errorMessage += error.message;
    } else {
      errorMessage += "Please check your Firebase configuration and try again.";
    }

    alert(errorMessage);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = editingId
      ? "Update Assessment"
      : "Submit Assessment";
  }
});

/**
 * Cancel edit mode
 */
cancelEditBtn.addEventListener("click", async function () {
  clearForm();
  await loadAndDisplayAssessments();
});

// ============================================
// Edit and Delete Functions
// ============================================

/**
 * Edit an assessment (called from table button)
 * @param {string} id - ID of assessment to edit
 */
async function editAssessment(id) {
  try {
    const assessments = await getAssessments();
    const assessment = assessments.find((a) => a.id === id);

    if (assessment) {
      editingId = id;
      populateForm(assessment);
      submitBtn.textContent = "Update Assessment";
      cancelEditBtn.style.display = "inline-block";
    }
  } catch (error) {
    console.error("Error loading assessment for editing:", error);
    alert("Error loading assessment. Please try again.");
  }
}

/**
 * Delete an assessment (called from table button)
 * @param {string} id - ID of assessment to delete
 */
async function deleteAssessmentById(id) {
  if (confirm("Are you sure you want to delete this assessment record?")) {
    try {
      await deleteAssessment(id);
      await loadAndDisplayAssessments();

      // If we were editing this record, clear the form
      if (editingId === id) {
        clearForm();
      }
    } catch (error) {
      console.error("Error deleting assessment:", error);
      alert("Error deleting assessment. Please try again.");
    }
  }
}

/**
 * View assessment details in modal (called from table button)
 * @param {string} id - ID of assessment to view
 */
async function viewAssessment(id) {
  try {
    const assessments = await getAssessments();
    const assessment = assessments.find((a) => a.id === id);

    if (assessment) {
      displayAssessmentDetails(assessment);
      openModal();
    }
  } catch (error) {
    console.error("Error loading assessment for viewing:", error);
    alert("Error loading assessment. Please try again.");
  }
}

/**
 * Display assessment details in the modal
 * @param {Object} assessment - Assessment object to display
 */
function displayAssessmentDetails(assessment) {
  const detailsHTML = `
    <div class="detail-section">
      <div class="detail-row">
        <div class="detail-label">Student Name:</div>
        <div class="detail-value">${escapeHtml(
          assessment.studentName || "N/A"
        )}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Assessment Name:</div>
        <div class="detail-value">${escapeHtml(
          assessment.assessmentName || "N/A"
        )}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Marks:</div>
        <div class="detail-value marks-display">${
          assessment.marks || 0
        } / 100</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Date Added:</div>
        <div class="detail-value">${formatDate(assessment.dateAdded)}</div>
      </div>
    </div>
    <div class="detail-section">
      <div class="detail-label">Development Feedback:</div>
      <div class="detail-text">${escapeHtml(
        assessment.developmentFeedback || "No feedback provided."
      )}</div>
    </div>
    <div class="detail-section">
      <div class="detail-label">Constructive Feedback:</div>
      <div class="detail-text">${escapeHtml(
        assessment.constructiveFeedback || "No feedback provided."
      )}</div>
    </div>
    <div class="detail-section">
      <div class="detail-label">Overall Comments:</div>
      <div class="detail-text">${escapeHtml(
        assessment.overallComments || "No comments provided."
      )}</div>
    </div>
  `;

  modalBody.innerHTML = detailsHTML;
}

/**
 * Open the view modal
 */
function openModal() {
  viewModal.style.display = "flex";
  document.body.style.overflow = "hidden"; // Prevent background scrolling
}

/**
 * Close the view modal
 */
function closeViewModal() {
  viewModal.style.display = "none";
  document.body.style.overflow = "auto"; // Restore scrolling
}

// ============================================
// Search and Sort Functions
// ============================================

/**
 * Filter assessments based on search query
 * @param {Array} assessments - Array of assessments
 * @param {string} query - Search query
 */
function filterAssessments(assessments, query) {
  if (!query.trim()) {
    return assessments;
  }

  const lowerQuery = query.toLowerCase();

  return assessments.filter((assessment) => {
    const studentName = (assessment.studentName || "").toLowerCase();
    const assessmentName = (assessment.assessmentName || "").toLowerCase();

    return (
      studentName.includes(lowerQuery) || assessmentName.includes(lowerQuery)
    );
  });
}

/**
 * Sort assessments based on selected option
 * @param {Array} assessments - Array of assessments
 * @param {string} sortBy - Sort option
 */
function sortAssessments(assessments, sortBy) {
  const sorted = [...assessments]; // Create a copy to avoid mutating original

  switch (sortBy) {
    case "studentName":
      sorted.sort((a, b) => {
        const nameA = (a.studentName || "").toLowerCase();
        const nameB = (b.studentName || "").toLowerCase();
        return nameA.localeCompare(nameB);
      });
      break;

    case "marks-high":
      sorted.sort((a, b) => (b.marks || 0) - (a.marks || 0));
      break;

    case "marks-low":
      sorted.sort((a, b) => (a.marks || 0) - (b.marks || 0));
      break;

    case "date-oldest":
      sorted.sort((a, b) => {
        const dateA = getDateValue(a.dateAdded);
        const dateB = getDateValue(b.dateAdded);
        return dateA - dateB;
      });
      break;

    case "date":
    default:
      // Newest first (default)
      sorted.sort((a, b) => {
        const dateA = getDateValue(a.dateAdded);
        const dateB = getDateValue(b.dateAdded);
        return dateB - dateA;
      });
      break;
  }

  return sorted;
}

/**
 * Helper function to get date value from Firestore timestamp or string
 * @param {string|Object} dateValue - Date value
 * @returns {number} - Timestamp in milliseconds
 */
function getDateValue(dateValue) {
  if (!dateValue) return 0;

  // Handle Firestore timestamp
  if (typeof dateValue === "object" && dateValue.toDate) {
    return dateValue.toDate().getTime();
  } else if (dateValue.seconds) {
    // Handle Firestore timestamp object with seconds
    return dateValue.seconds * 1000;
  } else {
    return new Date(dateValue).getTime();
  }
}

/**
 * Load assessments, apply filters/sorts, and display
 */
async function loadAndDisplayAssessments() {
  try {
    // Show loading state
    recordsTableBody.innerHTML =
      '<tr><td colspan="8" style="text-align: center; padding: 20px;">Loading...</td></tr>';

    // Get all assessments from Firestore
    let assessments = await getAssessments();

    // Apply search filter
    const searchQuery = searchInput.value.trim();
    assessments = filterAssessments(assessments, searchQuery);

    // Apply sort
    const sortBy = sortSelect.value;
    assessments = sortAssessments(assessments, sortBy);

    // Display the filtered and sorted assessments
    displayAssessments(assessments);
  } catch (error) {
    console.error("Error loading assessments:", error);
    recordsTableBody.innerHTML =
      '<tr><td colspan="8" style="text-align: center; padding: 20px; color: #dc3545;">Error loading assessments. Please check your Firebase configuration.</td></tr>';
  }
}

// ============================================
// Event Listeners
// ============================================

// Search input listener
searchInput.addEventListener("input", () => {
  loadAndDisplayAssessments();
});

// Sort select listener
sortSelect.addEventListener("change", () => {
  loadAndDisplayAssessments();
});

// Modal close listeners
if (closeModal) {
  closeModal.addEventListener("click", closeViewModal);
}
if (closeModalBtn) {
  closeModalBtn.addEventListener("click", closeViewModal);
}

// Close modal when clicking outside of it
if (viewModal) {
  viewModal.addEventListener("click", function (e) {
    if (e.target === viewModal) {
      closeViewModal();
    }
  });
}

// Close modal with Escape key
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && viewModal.style.display === "flex") {
    closeViewModal();
  }
});

// ============================================
// Initialize on Page Load
// ============================================

// Export functions to window for onclick handlers (since we're using ES6 modules)
window.viewAssessment = viewAssessment;
window.editAssessment = editAssessment;
window.deleteAssessmentById = deleteAssessmentById;

// Load and display assessments when page loads
document.addEventListener("DOMContentLoaded", async function () {
  // Wait for Firebase modules to load
  let attempts = 0;
  const maxAttempts = 50; // 5 seconds total

  while (!initFirestore() && attempts < maxAttempts) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    attempts++;
  }

  if (!initFirestore()) {
    console.error(
      "Firestore is not initialized. Please check your firebase-config.js file."
    );
    recordsTableBody.innerHTML =
      '<tr><td colspan="8" style="text-align: center; padding: 20px; color: #dc3545;">Firestore not configured. Please check the browser console for errors.</td></tr>';
    return;
  }

  console.log("Loading assessments from Firestore...");
  await loadAndDisplayAssessments();
});

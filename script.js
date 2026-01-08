// ============================================
// Student Assessment Record System
// Using localStorage for data persistence
// ============================================

/*
 * LOCALSTORAGE EXPLANATION:
 *
 * localStorage is a browser API that allows us to store data locally in the user's browser.
 * Data persists even after the browser is closed and reopened.
 *
 * Key methods:
 * - localStorage.setItem(key, value): Stores data as key-value pairs (both must be strings)
 * - localStorage.getItem(key): Retrieves data by key
 * - localStorage.removeItem(key): Removes a specific item
 * - localStorage.clear(): Clears all stored data
 *
 * Since localStorage only stores strings, we use JSON.stringify() to convert objects to strings
 * when saving, and JSON.parse() to convert them back to objects when reading.
 *
 * Storage limit: Typically 5-10MB per domain
 * Data persists: Until explicitly cleared or browser data is cleared
 */

// Storage key for assessments
const STORAGE_KEY = "studentAssessments";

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
// LocalStorage Functions
// ============================================

/**
 * Get all assessments from localStorage
 * Returns an array of assessment objects
 */
function getAssessments() {
  // Get the string from localStorage
  const data = localStorage.getItem(STORAGE_KEY);

  // If no data exists, return empty array
  if (!data) {
    return [];
  }

  // Parse the JSON string back into an array of objects
  try {
    return JSON.parse(data);
  } catch (error) {
    console.error("Error parsing assessments:", error);
    return [];
  }
}

/**
 * Save assessments array to localStorage
 * @param {Array} assessments - Array of assessment objects
 */
function saveAssessments(assessments) {
  // Convert the array to a JSON string and save it
  localStorage.setItem(STORAGE_KEY, JSON.stringify(assessments));
}

/**
 * Add a new assessment to localStorage
 * @param {Object} assessment - Assessment object to add
 */
function addAssessment(assessment) {
  const assessments = getAssessments();

  // Add unique ID and timestamp
  assessment.id = Date.now().toString();
  assessment.dateAdded = new Date().toISOString();

  // Add to array
  assessments.push(assessment);

  // Save back to localStorage
  saveAssessments(assessments);

  return assessment.id;
}

/**
 * Update an existing assessment in localStorage
 * @param {string} id - ID of assessment to update
 * @param {Object} updatedAssessment - Updated assessment object
 */
function updateAssessment(id, updatedAssessment) {
  const assessments = getAssessments();

  // Find the index of the assessment with matching ID
  const index = assessments.findIndex((a) => a.id === id);

  if (index !== -1) {
    // Preserve ID and dateAdded, update other fields
    updatedAssessment.id = id;
    updatedAssessment.dateAdded = assessments[index].dateAdded;

    // Update the assessment
    assessments[index] = updatedAssessment;

    // Save back to localStorage
    saveAssessments(assessments);

    return true;
  }

  return false;
}

/**
 * Delete an assessment from localStorage
 * @param {string} id - ID of assessment to delete
 */
function deleteAssessment(id) {
  const assessments = getAssessments();

  // Filter out the assessment with matching ID
  const filtered = assessments.filter((a) => a.id !== id);

  // Save the filtered array back to localStorage
  saveAssessments(filtered);
}

// ============================================
// Display Functions
// ============================================

/**
 * Format date for display
 * @param {string} dateString - ISO date string
 */
function formatDate(dateString) {
  const date = new Date(dateString);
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
assessmentForm.addEventListener("submit", function (e) {
  e.preventDefault();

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
    return;
  }

  // Validate marks range
  if (assessment.marks < 0 || assessment.marks > 100) {
    alert("Marks must be between 0 and 100.");
    return;
  }

  // If editing, update existing record
  if (editingId) {
    if (updateAssessment(editingId, assessment)) {
      alert("Assessment updated successfully!");
      clearForm();
      loadAndDisplayAssessments();
    } else {
      alert("Error updating assessment.");
    }
  } else {
    // Add new record
    addAssessment(assessment);
    alert("Assessment added successfully!");
    clearForm();
    loadAndDisplayAssessments();
  }
});

/**
 * Cancel edit mode
 */
cancelEditBtn.addEventListener("click", function () {
  clearForm();
  loadAndDisplayAssessments();
});

// ============================================
// Edit and Delete Functions
// ============================================

/**
 * Edit an assessment (called from table button)
 * @param {string} id - ID of assessment to edit
 */
function editAssessment(id) {
  const assessments = getAssessments();
  const assessment = assessments.find((a) => a.id === id);

  if (assessment) {
    editingId = id;
    populateForm(assessment);
    submitBtn.textContent = "Update Assessment";
    cancelEditBtn.style.display = "inline-block";
  }
}

/**
 * Delete an assessment (called from table button)
 * @param {string} id - ID of assessment to delete
 */
function deleteAssessmentById(id) {
  if (confirm("Are you sure you want to delete this assessment record?")) {
    deleteAssessment(id);
    loadAndDisplayAssessments();

    // If we were editing this record, clear the form
    if (editingId === id) {
      clearForm();
    }
  }
}

/**
 * View assessment details in modal (called from table button)
 * @param {string} id - ID of assessment to view
 */
function viewAssessment(id) {
  const assessments = getAssessments();
  const assessment = assessments.find((a) => a.id === id);

  if (assessment) {
    displayAssessmentDetails(assessment);
    openModal();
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
      sorted.sort((a, b) => new Date(a.dateAdded) - new Date(b.dateAdded));
      break;

    case "date":
    default:
      // Newest first (default)
      sorted.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
      break;
  }

  return sorted;
}

/**
 * Load assessments, apply filters/sorts, and display
 */
function loadAndDisplayAssessments() {
  // Get all assessments from localStorage
  let assessments = getAssessments();

  // Apply search filter
  const searchQuery = searchInput.value.trim();
  assessments = filterAssessments(assessments, searchQuery);

  // Apply sort
  const sortBy = sortSelect.value;
  assessments = sortAssessments(assessments, sortBy);

  // Display the filtered and sorted assessments
  displayAssessments(assessments);
}

// ============================================
// Event Listeners
// ============================================

// Search input listener
searchInput.addEventListener("input", loadAndDisplayAssessments);

// Sort select listener
sortSelect.addEventListener("change", loadAndDisplayAssessments);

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

// Load and display assessments when page loads
document.addEventListener("DOMContentLoaded", function () {
  loadAndDisplayAssessments();
});

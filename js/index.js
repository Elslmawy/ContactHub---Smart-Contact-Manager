// =========================================================================
// Variables & Infrastructure
// =========================================================================

// Array holding all contacts
var contactsList = [];

// Bootstrap modal instance
var bootstrapModalInstance = null;

// Holds the selected photo (base64) before saving
var currentPhotoData = "";

// Random gradient colors for avatars
var randomColors = [
"linear-gradient(135deg, #D83BFF, #F312A5)",
"linear-gradient(135deg, #28C2FF, #007BFF)",
"linear-gradient(135deg, #FFD200, #FF9A00, #FF6A00)",
"linear-gradient(135deg, #FFB800, #FF7A18, #FF4D8D)",
"linear-gradient(135deg, #C471ED, #8E54E9, #4776E6)",
"linear-gradient(135deg, #00C6FF, #0072FF, #004E92)",
"linear-gradient(135deg, #A8FF78, #78FFD6, #00C853)",
"linear-gradient(135deg, #FFE259, #FFA751, #FF512F)",
"linear-gradient(135deg, #FF9A9E, #FAD0C4, #FBC2EB)",
"linear-gradient(135deg, #12C2E9, #C471ED, #F64F59)",
"linear-gradient(135deg, #00F5A0, #00D9F5, #7F5AF0)",
"linear-gradient(135deg, #6A11CB, #2575FC, #00DBDE)",
"linear-gradient(135deg, #FDC830, #F37335, #F12711)",
"linear-gradient(135deg, #FF6B6B, #FFD93D, #6BCB77, #4D96FF, #9D4EDD)"  
];

// Validation patterns for name, phone, email
var NAME_REGEX = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
var PHONE_REGEX = /^01[0125][0-9]{8}$/; 
var EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// =========================================================================
// LocalStorage
// =========================================================================

// Load saved contacts from LocalStorage into contactsList
function loadDataFromStorage() {
    var storedData = localStorage.getItem("contactHubData");
    if (storedData !== null) {
        contactsList = JSON.parse(storedData); 
    }
}

// Save contactsList into LocalStorage
function saveDataToStorage() {
    localStorage.setItem("contactHubData", JSON.stringify(contactsList)); 
}

// Load contacts as soon as the script runs
loadDataFromStorage();

// Setup modal and render the app once the page loads
window.onload = function() {
    var modalElement = document.getElementById('contactModal');
    if (modalElement) {
        bootstrapModalInstance = new bootstrap.Modal(modalElement);
    }
    readApp(); 
};

// =========================================================================
// Photo Upload
// =========================================================================

// Reads the selected image and shows it as a live preview
function handlePhotoSelect(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        Swal.fire({ title: 'Invalid File', text: 'Please select a valid image file.', icon: 'error' });
        return;
    }

    var reader = new FileReader();
    reader.onload = function (e) {
        currentPhotoData = e.target.result; // base64 data URL
        var img = document.getElementById("avatarPreviewImg");
        var icon = document.getElementById("avatarPreviewIcon");
        if (img && icon) {
            img.src = currentPhotoData;
            img.style.display = "block";
            icon.style.display = "none";
        }
    };
    reader.readAsDataURL(file);
}

// Clears the photo preview back to the default icon
function resetPhotoPreview() {
    currentPhotoData = "";
    var img = document.getElementById("avatarPreviewImg");
    var icon = document.getElementById("avatarPreviewIcon");
    var fileInput = document.getElementById("contactPhotoInput");
    if (img) { img.src = ""; img.style.display = "none"; }
    if (icon) { icon.style.display = "block"; }
    if (fileInput) { fileInput.value = ""; }
}

// =========================================================================
// READ - Render contacts, sidebars, and counters
// =========================================================================

// Rebuilds the whole UI (cards, sidebars, counters) from contactsList
function readApp() {
    var container = document.getElementById("contactsContainer");
    var favSidebar = document.getElementById("favSidebarList");
    var emgSidebar = document.getElementById("emergencySidebarList");

    if (!container) return;

    var htmlContent = "";
    var favSidebarContent = "";
    var emgSidebarContent = "";

    var favCounter = 0;
    var emgCounter = 0;

    for (var i = 0; i < contactsList.length; i++) {
        var item = contactsList[i];

        if (item.favorite) favCounter++;
        if (item.emergency) emgCounter++;

        // Build initials from the name (e.g. "Mohamed Talaat" -> "MT")
        var initials = "";
        var nameParts = item.name.trim().split(/\s+/);
        if (nameParts.length >= 2) {
            initials = (nameParts[0][0] + nameParts[1][0]).toUpperCase();
        } else {
            initials = nameParts[0] ? nameParts[0][0].toUpperCase() : "?";
        }

        var favClass = item.favorite ? "fa-solid fa-star" : "fa-regular fa-star";
        var emgClass = item.emergency ? "fa-solid fa-heart-pulse" : "fa-regular fa-heart";
        var favActiveClass = item.favorite ? "is-active" : "";
        var emgActiveClass = item.emergency ? "is-active" : "";

        var favBadgeHtml = item.favorite ? `<span class="avatar-badge avatar-badge-fav"><i class="fa-solid fa-star"></i></span>` : "";
        var emgBadgeHtml = item.emergency ? `<span class="avatar-badge avatar-badge-emg"><i class="fa-solid fa-heart"></i></span>` : "";

        // Show the uploaded photo if it exists, otherwise show initials
        var avatarInnerHtml = item.photo
            ? `<img src="${item.photo}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;border-radius:16px;">`
            : initials;
        var avatarStyle = item.photo ? "" : `background: ${item.color || '#4f46e5'};`;

        var miniAvatarInnerHtml = item.photo
            ? `<img src="${item.photo}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">`
            : initials;
        var miniAvatarStyle = item.photo ? "" : `background:${item.color || '#4f46e5'};`;

        // Build the contact card HTML
        htmlContent += `
            <div class="col-md-6 col-12 contact-card-item mb-3">
                <div class="custom-card">
                    <div class="d-flex align-items-center mb-3">
                        <div class="avatar-circle me-3 flex-shrink-0 position-relative shadow-sm" style="${avatarStyle}">
                            ${avatarInnerHtml}
                            ${favBadgeHtml}
                            ${emgBadgeHtml}
                        </div>
                        <div class="flex-grow-1 min-w-0 ps-2">
                            <h4 class="fw-bold mb-1 text-truncate text-dark card-title-name">${item.name}</h4>
                            
                            <div class="phone-badge-row">
                                <span class="phone-badge-icon-box">
                                    <i class="fa-solid fa-phone"></i>
                                </span>
                                <span style="color: #64748b; font-size: 0.95rem; font-weight: 500;">${item.phone}</span>
                            </div>
                        </div>
                    </div>

                    <div class="ps-1">
                        ${item.email ? `
                        <div class="info-row d-flex align-items-center mb-2">
                            <div class="icon-badge icon-email-bg me-3 d-flex align-items-center justify-content-center rounded-3"><i class="fa-solid fa-envelope"></i></div>
                            <span class="text-secondary fw-normal info-text-value text-truncate">${item.email}</span>
                        </div>` : ""}

                        ${item.address ? `
                        <div class="info-row d-flex align-items-center mb-2">
                            <div class="icon-badge icon-address-bg me-3 d-flex align-items-center justify-content-center rounded-3"><i class="fa-solid fa-location-dot"></i></div>
                            <span class="text-secondary fw-normal info-text-value text-truncate">${item.address}</span>
                        </div>` : ""}

                        ${item.notes ? `
                        <div class="info-row d-flex align-items-center mb-2">
                            <div class="icon-badge icon-notes-bg me-3 d-flex align-items-center justify-content-center rounded-3"><i class="fa-solid fa-note-sticky"></i></div>
                            <span class="text-secondary fw-normal info-text-value text-truncate">${item.notes}</span>
                        </div>` : ""}
                    </div>

                    <div class="d-flex flex-wrap gap-2 mt-2 mb-1 ps-1">
                        ${item.group ? `<span class="group-badge">${item.group}</span>` : ""}
                        ${item.emergency ? `<span class="emergency-pill-badge px-3 py-1 rounded-pill small fw-semibold"><i class="fa-solid fa-heart-pulse me-1"></i>Emergency</span>` : ""}
                    </div>

                    <div class="card-action-bar">
                        <div class="d-flex gap-2">
                            <a href="tel:${item.phone}" class="btn action-circle-btn icon-address-custom" title="Call User"><i class="fa-solid fa-phone"></i></a>
                            ${item.email ? `<a href="mailto:${item.email}" class="btn action-circle-btn icon-email-custom" title="Email User"><i class="fa-solid fa-envelope"></i></a>` : ""}
                        </div>
                        <div class="d-flex gap-1 align-items-center">
                            <button class="card-icon-btn icon-fav ${favActiveClass}" onclick="toggleFavoriteField(${i})" title="Toggle Favorite"><i class="${favClass}"></i></button>
                            <button class="card-icon-btn icon-emg ${emgActiveClass}" onclick="toggleEmergencyField(${i})" title="Toggle Emergency"><i class="${emgClass}"></i></button>
                            <button class="card-icon-btn icon-edit" onclick="updateContact(${i})" title="Edit Contact"><i class="fa-solid fa-pencil"></i></button>
                            <button class="card-icon-btn icon-del" onclick="deleteContact(${i})" title="Delete Contact"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Build the mini row used in Favorites/Emergency sidebars
        var miniRow = `
            <div class="d-flex align-items-center justify-content-between mb-2 p-2 bg-white border shadow-sm mini-contact-row">
                <div class="d-flex align-items-center min-w-0">
                    <div class="avatar-circle mini-avatar-box me-2 flex-shrink-0" style="${miniAvatarStyle}">${miniAvatarInnerHtml}</div>
                    <div class="text-truncate">
                        <p class="mb-0 fw-bold small text-dark text-truncate mini-name-text">${item.name}</p>
                        <p class="mb-0 text-muted text-truncate mini-phone-text">${item.phone}</p>
                    </div>
                </div>
                <a href="tel:${item.phone}" class="btn btn-sm rounded-circle m-0 flex-shrink-0 d-flex align-items-center justify-content-center mini-call-btn icon-address-custom" title="Call"><i class="fa-solid fa-phone"></i></a>
            </div>`;

        if (item.favorite) favSidebarContent += miniRow;
        if (item.emergency) emgSidebarContent += miniRow;
    }

    // Show empty state if there are no contacts
    if (contactsList.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="text-muted mb-3"><i class="fa-regular fa-address-book fa-3x text-secondary"></i></div>
                <h5 class="text-secondary fw-semibold">No contacts found</h5>
                <p class="text-muted small">Click the "Add Contact" button to get started</p>
            </div>`;
    } else {
        container.innerHTML = htmlContent;
    }

    if (favSidebar) {
        favSidebar.innerHTML = favSidebarContent || `<p class="text-muted small text-center my-3">No favorites yet</p>`;
    }
    if (emgSidebar) {
        emgSidebar.innerHTML = emgSidebarContent || `<p class="text-muted small text-center my-3">No emergency contacts</p>`;
    }

    updateDOMText("totalCount", contactsList.length);
    updateDOMText("favCount", favCounter);
    updateDOMText("emergencyCount", emgCounter);
    updateDOMText("subTitleText", `Manage and organize your ${contactsList.length} contacts`);
}

// Sets the text of any element by ID safely
function updateDOMText(elementId, textValue) {
    var element = document.getElementById(elementId);
    if (element) {
        element.innerText = textValue;
    }
}

// =========================================================================
// CREATE - Open the Add modal
// =========================================================================

// Opens the modal in "Add" mode with an empty form
function createContact() {
    var form = document.getElementById("contactForm");
    if (!form) return;

    form.reset();
    resetPhotoPreview();
    document.getElementById("editIndex").value = "";

    document.getElementById("nameError").style.display = "none";
    document.getElementById("phoneError").style.display = "none";
    document.getElementById("emailError").style.display = "none";

    document.getElementById("fullName").classList.remove("input-invalid-state");
    document.getElementById("phoneNumber").classList.remove("input-invalid-state");
    document.getElementById("emailAddress").classList.remove("input-invalid-state");

    document.getElementById("modalTitle").innerText = "Add New Contact";

    if (bootstrapModalInstance) {
        bootstrapModalInstance.show();
    }
}

// =========================================================================
// UPDATE - Open the Edit modal filled with existing data
// =========================================================================

// Opens the modal in "Edit" mode and fills it with the selected contact's data
function updateContact(index) {
    if (index < 0 || index >= contactsList.length) return;
    var target = contactsList[index];

    document.getElementById("editIndex").value = index;
    document.getElementById("fullName").value = target.name;
    document.getElementById("phoneNumber").value = target.phone;
    document.getElementById("emailAddress").value = target.email || "";
    document.getElementById("address").value = target.address || "";
    document.getElementById("contactGroup").value = target.group || "";
    document.getElementById("contactNotes").value = target.notes || "";
    document.getElementById("isFavorite").checked = target.favorite;
    document.getElementById("isEmergency").checked = target.emergency;

    // Load the saved photo (if any) into the preview
    currentPhotoData = target.photo || "";
    var img = document.getElementById("avatarPreviewImg");
    var icon = document.getElementById("avatarPreviewIcon");
    var fileInput = document.getElementById("contactPhotoInput");
    if (fileInput) fileInput.value = "";
    if (currentPhotoData) {
        img.src = currentPhotoData;
        img.style.display = "block";
        icon.style.display = "none";
    } else {
        img.src = "";
        img.style.display = "none";
        icon.style.display = "block";
    }

    document.getElementById("nameError").style.display = "none";
    document.getElementById("phoneError").style.display = "none";
    document.getElementById("emailError").style.display = "none";

    document.getElementById("fullName").classList.remove("input-invalid-state");
    document.getElementById("phoneNumber").classList.remove("input-invalid-state");
    document.getElementById("emailAddress").classList.remove("input-invalid-state");

    document.getElementById("modalTitle").innerText = "Edit Contact Details";

    if (bootstrapModalInstance) {
        bootstrapModalInstance.show();
    }
}

// Validates the form and saves it as a new contact or updates an existing one
function saveContactForm(event) {
    event.preventDefault();

    var nameInput = document.getElementById("fullName");
    var phoneInput = document.getElementById("phoneNumber");
    var emailInput = document.getElementById("emailAddress");

    var nameVal = nameInput.value.trim();
    var phoneVal = phoneInput.value.trim();
    var emailVal = emailInput.value.trim();
    var addressVal = document.getElementById("address").value.trim();
    var groupVal = document.getElementById("contactGroup").value;
    var notesVal = document.getElementById("contactNotes").value.trim();
    var favVal = document.getElementById("isFavorite").checked;
    var emgVal = document.getElementById("isEmergency").checked;
    var indexVal = document.getElementById("editIndex").value;

    if (!NAME_REGEX.test(nameVal)) {
        nameInput.classList.add("input-invalid-state");
        document.getElementById("nameError").style.display = "block";
        Swal.fire({ title: 'Invalid Name', text: 'Name should contain only letters and spaces (2-50 characters)', icon: 'error' });
        return;
    }

    if (phoneVal === "") {
        phoneInput.classList.add("input-invalid-state");
        document.getElementById("phoneError").style.display = "block";
        Swal.fire({ title: 'Missing Phone', text: 'Phone number is required', icon: 'warning' });
        return;
    }

    if (!PHONE_REGEX.test(phoneVal)) {
        phoneInput.classList.add("input-invalid-state");
        document.getElementById("phoneError").style.display = "block";
        Swal.fire({ title: 'Invalid Phone', text: 'Enter a valid Egyptian phone number (11 digits, e.g. 01012345678)', icon: 'error' });
        return;
    }

    if (emailVal !== "" && !EMAIL_REGEX.test(emailVal)) {
        emailInput.classList.add("input-invalid-state");
        document.getElementById("emailError").style.display = "block";
        Swal.fire({ title: 'Invalid Email', text: 'Enter a valid email address (e.g. name@example.com)', icon: 'error' });
        return;
    }

    if (indexVal === "") {
        var assignedColor = randomColors[Math.floor(Math.random() * randomColors.length)];
        contactsList.push({
            name: nameVal,
            phone: phoneVal,
            email: emailVal,
            address: addressVal,
            group: groupVal,
            notes: notesVal,
            favorite: favVal,
            emergency: emgVal,
            color: assignedColor,
            photo: currentPhotoData
        });

        Swal.fire({ title: 'Added!', text: 'Contact has been added successfully.', icon: 'success', timer: 2000, showConfirmButton: false });
    } 
    else {
        var idx = parseInt(indexVal);
        if (!isNaN(idx) && idx >= 0 && idx < contactsList.length) {
            contactsList[idx].name = nameVal;
            contactsList[idx].phone = phoneVal;
            contactsList[idx].email = emailVal;
            contactsList[idx].address = addressVal;
            contactsList[idx].group = groupVal;
            contactsList[idx].notes = notesVal;
            contactsList[idx].favorite = favVal;
            contactsList[idx].emergency = emgVal;
            contactsList[idx].photo = currentPhotoData;

            Swal.fire({ title: 'Updated!', text: 'Contact has been updated.', icon: 'success', timer: 2000, showConfirmButton: false });
        }
    }

    saveDataToStorage(); 
    if (bootstrapModalInstance) bootstrapModalInstance.hide();
    readApp();
}

// =========================================================================
// DELETE - Remove a contact after confirmation
// =========================================================================

// Asks for confirmation, then deletes the contact at the given index
function deleteContact(index) {
    if (index < 0 || index >= contactsList.length) return;

    Swal.fire({
        title: 'Delete Contact?',
        text: `Are you sure you want to delete ${contactsList[index].name}? This action cannot be undone.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d'
    }).then(function (result) {
        if (result.isConfirmed) {
            contactsList.splice(index, 1); 
            saveDataToStorage(); 
            readApp(); 
            Swal.fire({ title: 'Deleted!', icon: 'success', timer: 1500, showConfirmButton: false });
        }
    });
}

// =========================================================================
// Others - Real-time validation, toggles, and search
// =========================================================================

// Checks the name field live while typing
function validateNameRealTime() {
    var input = document.getElementById("fullName");
    var errorDiv = document.getElementById("nameError");
    if (!input || !errorDiv) return false;

    var value = input.value.trim();
    if (value !== "" && !NAME_REGEX.test(value)) {
        input.classList.add("input-invalid-state");
        errorDiv.style.display = "block";
        return false;
    }
    input.classList.remove("input-invalid-state");
    errorDiv.style.display = "none";
    return true;
}

// Checks the phone field live while typing
function validatePhoneRealTime() {
    var input = document.getElementById("phoneNumber");
    var errorDiv = document.getElementById("phoneError");
    if (!input || !errorDiv) return false;

    var value = input.value.trim();
    if (value !== "" && !PHONE_REGEX.test(value)) {
        input.classList.add("input-invalid-state");
        errorDiv.style.display = "block";
        return false;
    }
    input.classList.remove("input-invalid-state");
    errorDiv.style.display = "none";
    return true;
}

// Checks the email field live while typing
function validateEmailRealTime() {
    var input = document.getElementById("emailAddress");
    var errorDiv = document.getElementById("emailError");
    if (!input || !errorDiv) return false;

    var value = input.value.trim();
    if (value !== "" && !EMAIL_REGEX.test(value)) {
        input.classList.add("input-invalid-state");
        errorDiv.style.display = "block";
        return false;
    }
    input.classList.remove("input-invalid-state");
    errorDiv.style.display = "none";
    return true;
}

// Toggles the favorite state of a contact
function toggleFavoriteField(index) {
    if (index >= 0 && index < contactsList.length) {
        contactsList[index].favorite = !contactsList[index].favorite;
        saveDataToStorage(); 
        readApp();
    }
}

// Toggles the emergency state of a contact
function toggleEmergencyField(index) {
    if (index >= 0 && index < contactsList.length) {
        contactsList[index].emergency = !contactsList[index].emergency;
        saveDataToStorage(); 
        readApp();
    }
}

// Filters visible cards based on the search box text
function searchContacts() {
    var query = document.getElementById("searchInput").value.toLowerCase().trim();
    var cards = document.getElementsByClassName("contact-card-item");

    for (var i = 0; i < cards.length; i++) {
        var cardElement = cards[i];
        var textBody = cardElement.innerText.toLowerCase();
        cardElement.style.display = textBody.indexOf(query) > -1 ? "" : "none";
    }
}

var photoInput = document.getElementById("photoInput");
var photoPreview = document.getElementById("photoPreview");
var FullNameinput = document.getElementById("fullName");
var phoneNumberinput = document.getElementById("phoneNumber");
var emailAddressinput = document.getElementById("emailAddress");
var addressinput = document.getElementById("address");
var groupinput = document.getElementById("group");
var notesinput = document.getElementById("notes");
var isFavoriteinput = document.getElementById("isFavorite");
var isEmergencyinput = document.getElementById("isEmergency");
var searchInput = document.getElementById("searchInput");
var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var modalTitle = document.getElementById("addContactModalLabel");
var contactModal = new bootstrap.Modal(document.getElementById("addContactModal"));

var Contacts = [];
var currentPhoto = "";
var updateIndex = -1;

// get the old contacts when the page opens
if (localStorage.getItem("contacts") != null) {
    Contacts = JSON.parse(localStorage.getItem("contacts"));
}
displayContacts();


function saveToLocalStorage() {
    localStorage.setItem("contacts", JSON.stringify(Contacts));
}


// photo
photoInput.addEventListener("change", function () {
    var file = photoInput.files[0];
    if (!file) {
        return;
    }
    if (file.size > 500 * 1024) {
        showError("Photo is too big", "Please choose a photo smaller than 500 KB");
        photoInput.value = "";
        return;
    }
    var reader = new FileReader();
    reader.onload = function () {
        currentPhoto = reader.result;
        showPhoto();
    };
    reader.readAsDataURL(file);
});

function showPhoto() {
    if (currentPhoto != "") {
        photoPreview.innerHTML = `<img src="${currentPhoto}" alt="photo">`;
    } else {
        photoPreview.innerHTML = `<i class="fas fa-user"></i>`;
    }
}


function getFormData() {
    var contact = {
        photo: currentPhoto,
        fullName: FullNameinput.value.trim(),
        phoneNumber: phoneNumberinput.value.trim(),
        emailAddress: emailAddressinput.value.trim(),
        address: addressinput.value.trim(),
        group: groupinput.value,
        notes: notesinput.value.trim(),
        isFavorite: isFavoriteinput.checked,
        isEmergency: isEmergencyinput.checked
    };
    return contact;
}

function clearForm() {
    currentPhoto = "";
    photoInput.value = "";
    FullNameinput.value = "";
    phoneNumberinput.value = "";
    emailAddressinput.value = "";
    addressinput.value = "";
    groupinput.value = "";
    notesinput.value = "";
    isFavoriteinput.checked = false;
    isEmergencyinput.checked = false;
    showPhoto();
}

// the add button opens the modal from the html, here we just reset the form
function openAddForm() {
    clearForm();
    updateIndex = -1;
    modalTitle.innerHTML = "Add New Contact";
    saveBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
}


function Addelement() {
    var contact = getFormData();
    if (validateContact(contact) == false) {
        return;
    }

    Contacts.push(contact);
    saveToLocalStorage();
    displayContacts();
    contactModal.hide();
    clearForm();
    showSuccess("Added!", "Contact has been added successfully.");
}


// validation
function validateContact(contact) {
    var nameRegex = /^[a-zA-Z\u0600-\u06FF ]{2,50}$/;
    var phoneRegex = /^(\+2)?01[0125][0-9]{8}$/;
    var emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    if (!nameRegex.test(contact.fullName)) {
        showError("Invalid name", "Name should be letters only, from 2 to 50 letters");
        return false;
    }
    if (!phoneRegex.test(contact.phoneNumber)) {
        showError("Invalid phone", "Please enter a valid Egyptian number, like 01012345678");
        return false;
    }
    // email is not required
    if (contact.emailAddress != "" && !emailRegex.test(contact.emailAddress)) {
        showError("Invalid email", "Please enter a valid email, like name@example.com");
        return false;
    }
    for (var i = 0; i < Contacts.length; i++) {
        if (Contacts[i].phoneNumber == contact.phoneNumber && i != updateIndex) {
            showError("Number already exists", "This number is saved for " + Contacts[i].fullName);
            return false;
        }
    }
    return true;
}


// first letter of the first and last name
function getInitials(name) {
    var words = name.split(" ");
    var letters = words[0].charAt(0);
    if (words.length > 1) {
        letters += words[words.length - 1].charAt(0);
    }
    return letters.toUpperCase();
}

function getAvatar(contact) {
    if (contact.photo != "") {
        return `<img src="${contact.photo}" alt="photo" style="border-radius: 12px">`;
    }
    return getInitials(contact.fullName);
}


function displayContacts() {
    var search = searchInput.value.toLowerCase().trim();
    var savedCards = "";

    for (var i = 0; i < Contacts.length; i++) {
        if (Contacts[i].fullName.toLowerCase().includes(search) ||
            Contacts[i].phoneNumber.includes(search) ||
            Contacts[i].emailAddress.toLowerCase().includes(search)) {

            savedCards += `<div class="col-md-6">
                  <div class="contact-card">
                    <div class="contact-header">
                      <div class="contact-avatar bg-primary ${Contacts[i].isFavorite ? "favorite" : ""} ${Contacts[i].isEmergency ? "emergency" : ""}">
                        ${getAvatar(Contacts[i])}
                      </div>
                      <div class="contact-info">
                        <h4>${Contacts[i].fullName}</h4>
                      </div>
                    </div>
                    <div class="contact-details">
                      <div class="contact-detail phone">
                        <i class="fas fa-phone"></i>
                        <span>${Contacts[i].phoneNumber}</span>
                      </div>
                      ${Contacts[i].emailAddress != "" ? `<div class="contact-detail email">
                        <i class="fas fa-envelope"></i>
                        <span>${Contacts[i].emailAddress}</span>
                      </div>` : ""}
                      ${Contacts[i].address != "" ? `<div class="contact-detail address">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${Contacts[i].address}</span>
                      </div>` : ""}
                    </div>
                    <div class="contact-tags">
                      ${Contacts[i].group != "" ? `<span class="tag text-capitalize ${Contacts[i].group}">${Contacts[i].group}</span>` : ""}
                      ${Contacts[i].isEmergency ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i>Emergency</span>` : ""}
                    </div>
                    <div class="contact-actions">
                      <a href="tel:${Contacts[i].phoneNumber}" class="contact-action call text-decoration-none" title="Call">
                        <i class="fas fa-phone"></i>
                      </a>
                      ${Contacts[i].emailAddress != "" ? `<a href="mailto:${Contacts[i].emailAddress}" class="contact-action email text-decoration-none" title="Email">
                        <i class="fas fa-envelope"></i>
                      </a>` : ""}
                      <button onclick="toggleFavorite(${i})" class="contact-action favorite ${Contacts[i].isFavorite ? "active" : ""}" title="Favorite">
                        <i class="${Contacts[i].isFavorite ? "fas" : "far"} fa-star"></i>
                      </button>
                      <button onclick="toggleEmergency(${i})" class="contact-action emergency ${Contacts[i].isEmergency ? "active" : ""}" title="Emergency">
                        <i class="${Contacts[i].isEmergency ? "fas" : "far"} fa-heart"></i>
                      </button>
                      <button onclick="editContact(${i})" class="contact-action" title="Edit">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button onclick="deleteContact(${i})" class="contact-action delete" title="Delete">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>`;
        }
    }

    if (savedCards == "") {
        savedCards = `<p class="empty-state">No contacts found</p>`;
    }
    document.getElementById("rowData").innerHTML = savedCards;

    displaySidebar();
}


// favorites + emergency lists and the numbers on top
function displaySidebar() {
    var favorites = "";
    var emergency = "";
    var favoritesCount = 0;
    var emergencyCount = 0;

    for (var i = 0; i < Contacts.length; i++) {
        if (Contacts[i].isFavorite) {
            favorites += sidebarCard(Contacts[i], "favorites-call");
            favoritesCount++;
        }
        if (Contacts[i].isEmergency) {
            emergency += sidebarCard(Contacts[i], "emergency-call");
            emergencyCount++;
        }
    }

    if (favorites == "") {
        favorites = `<p class="empty-state">No favorites yet</p>`;
    }
    if (emergency == "") {
        emergency = `<p class="empty-state">No emergency contacts</p>`;
    }

    document.getElementById("favoritesList").innerHTML = favorites;
    document.getElementById("emergencyList").innerHTML = emergency;
    document.getElementById("totalContacts").innerHTML = Contacts.length;
    document.getElementById("contactsCount").innerHTML = Contacts.length;
    document.getElementById("favoritesCount").innerHTML = favoritesCount;
    document.getElementById("emergencyCount").innerHTML = emergencyCount;
}

function sidebarCard(contact, btnClass) {
    return `<div class="sidebar-contact-card">
                <div class="sidebar-contact-avatar" style="background: #3b82f6">
                  ${getAvatar(contact)}
                </div>
                <div class="sidebar-contact-info">
                  <h5>${contact.fullName}</h5>
                  <p>${contact.phoneNumber}</p>
                </div>
                <a href="tel:${contact.phoneNumber}" class="sidebar-call-btn ${btnClass} text-decoration-none">
                  <i class="fas fa-phone"></i>
                </a>
              </div>`;
}


function toggleFavorite(index) {
    Contacts[index].isFavorite = !Contacts[index].isFavorite;
    saveToLocalStorage();
    displayContacts();
}

function toggleEmergency(index) {
    Contacts[index].isEmergency = !Contacts[index].isEmergency;
    saveToLocalStorage();
    displayContacts();
}


function deleteContact(index) {
    Swal.fire({
        title: "Delete Contact?",
        text: "Are you sure you want to delete " + Contacts[index].fullName + "?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        confirmButtonText: "Delete"
    }).then(function (result) {
        if (result.isConfirmed) {
            Contacts.splice(index, 1);
            saveToLocalStorage();
            displayContacts();
            showSuccess("Deleted!", "Contact has been deleted.");
        }
    });
}


function editContact(ind) {
    updateIndex = ind;
    currentPhoto = Contacts[ind].photo;
    photoInput.value = "";
    FullNameinput.value = Contacts[ind].fullName;
    phoneNumberinput.value = Contacts[ind].phoneNumber;
    emailAddressinput.value = Contacts[ind].emailAddress;
    addressinput.value = Contacts[ind].address;
    groupinput.value = Contacts[ind].group;
    notesinput.value = Contacts[ind].notes;
    isFavoriteinput.checked = Contacts[ind].isFavorite;
    isEmergencyinput.checked = Contacts[ind].isEmergency;
    showPhoto();

    modalTitle.innerHTML = "Edit Contact";
    saveBtn.classList.add("d-none");
    updateBtn.classList.remove("d-none");
    contactModal.show();
}

function updateContact() {
    var contact = getFormData();
    if (validateContact(contact) == false) {
        return;
    }

    Contacts[updateIndex] = contact;
    saveToLocalStorage();
    displayContacts();
    contactModal.hide();
    clearForm();
    showSuccess("Updated!", "Contact has been updated successfully.");
}


// alerts
function showSuccess(title, text) {
    Swal.fire({
        title: title,
        text: text,
        icon: "success",
        timer: 1500,
        showConfirmButton: false
    });
}

function showError(title, text) {
    Swal.fire({
        title: title,
        text: text,
        icon: "error"
    });
}

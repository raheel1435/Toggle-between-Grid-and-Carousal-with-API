// =======================
// SELECTORS
// =======================
const slider = document.querySelector(".slider"); // Find the element with class 'slider' in HTML and store it in a variable. We use this variable to manipulate the carousel images later.
const banner = document.querySelector(".banner"); // Find the element with class 'banner' and store it. Used to show/hide the carousel banner.
const gallery = document.getElementById("gallery"); // Find the element with id 'gallery' and store it. This is used for grid view display.
const prevBtn = document.querySelector(".prev"); // Find the element with class 'prev' which is the previous button for carousel.
const nextBtn = document.querySelector(".next"); // Find the element with class 'next' which is the next button for carousel.
const fullscreen = document.getElementById("fullscreen"); // Find the element with id 'fullscreen'. This is the popup that will show the image in fullscreen.
const fullscreenImg = document.getElementById("fullscreenImg"); // Find the <img> inside the fullscreen popup. We will change its src to show images.

let rotation = 0; // Variable to track the rotation angle of the 3D carousel. Starts at 0 degrees.
let allImages = []; // Array to store all image URLs fetched from NASA.
let currentPage = 1; // Variable to track the current page number.
const pageSize = 10; // Number of images to show per page.

// =======================
// THEME TOGGLE (Dark/Light mode)
// =======================
const themeToggleBtn = document.getElementById("theme-toggle"); // Find the button for toggling dark/light mode.
if (themeToggleBtn) { // Check if the button exists to avoid errors on pages without it.
  themeToggleBtn.addEventListener("click", () => { // Add click listener. When clicked, execute the following function.
    document.body.classList.toggle("dark-mode"); // Toggle the 'dark-mode' class on the <body>. Adds it if missing, removes it if present.
    themeToggleBtn.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙"; // Change the button text based on current mode. '${...}' is template literal syntax to insert variables into strings.
  });
}

// =======================
// GRID / CAROUSEL VIEW TOGGLE
// =======================
const viewToggleBtn = document.getElementById("view-toggle"); // Button to switch between Grid and Carousel view.
if (viewToggleBtn && slider && gallery && banner) { // Make sure all required elements exist.
  viewToggleBtn.addEventListener("click", () => { // Add click event listener for toggle button.
    if (gallery.style.display === "none" || gallery.style.display === "") { // Check if gallery is hidden or empty.
      gallery.style.display = "grid"; // Show gallery in grid layout.
      banner.style.display = "none"; // Hide carousel banner.
      viewToggleBtn.textContent = "Switch to 3D Carousel"; // Update button text.
    } else {
      gallery.style.display = "none"; // Hide gallery.
      banner.style.display = "flex"; // Show carousel banner.
      viewToggleBtn.textContent = "Switch to Grid"; // Update button text.
    }
  });
}

// =======================
// FULLSCREEN VIEW
// =======================
function showFullscreen(src) { // Function to display clicked image in fullscreen.
  fullscreenImg.src = src; // Set the image src to the clicked image.
  fullscreen.style.display = "flex"; // Show the fullscreen popup.
}

const closeBtn = document.getElementById("closeBtn"); // Button to close fullscreen popup.
if (closeBtn) { // Check if button exists.
  closeBtn.addEventListener("click", () => { // Add click listener to close button.
    fullscreen.style.display = "none"; // Hide the fullscreen popup.
  });
}

// =======================
// POPULATE DROPDOWN MENU
// =======================
function populatePagesDropdown(totalPages) { // Function to create dropdown page links.
  const dropdown = document.querySelector(".dropdown-content"); // Find the dropdown container.
  if (!dropdown) return; // If no dropdown, stop.

  dropdown.innerHTML = ""; // Clear previous items.

  // Create Home link
  const homeLi = document.createElement("li"); // Create <li> element.
  const homeA = document.createElement("a"); // Create <a> element inside <li>.
  homeA.textContent = "Home"; // Set visible text.
  homeA.href = "index.html#home"; // Set destination URL.
  homeLi.appendChild(homeA); // Nest <a> inside <li>.
  dropdown.appendChild(homeLi); // Add <li> to dropdown.

  // Create page links
  for (let i = 1; i <= totalPages; i++) { // Loop from 1 to totalPages.
    const li = document.createElement("li"); // Create <li> for each page.
    const a = document.createElement("a"); // Create <a> for link.
    a.textContent = `Page ${i}`; // Set visible text with page number.
    a.href = `index.html#page${i}`; // Set link destination.
    li.appendChild(a); // Nest <a> inside <li>.
    dropdown.appendChild(li); // Add <li> to dropdown.
  }
}

// =======================
// FETCH PAGE COUNT
// =======================
async function fetchPageCount(apiUrl) { // Async function to get number of images and pages from NASA API.
  try {
    const response = await fetch(apiUrl); // Fetch data from API.
    const data = await response.json(); // Convert response to JSON.
    const totalImages = data.collection.items.length; // Count number of images.
    const totalPages = Math.ceil(totalImages / pageSize); // Calculate total pages needed.
    populatePagesDropdown(totalPages); // Call function to create dropdown links.
    return totalPages; // Return total pages.
  } catch (err) {
    console.error("Error fetching page count:", err); // Log error if fetch fails.
  }
}

// =======================
// FETCH ALL IMAGES
// =======================
async function fetchImages(apiUrl) { // Async function to fetch full image URLs.
  try {
    const response = await fetch(apiUrl); // Fetch data from API.
    const data = await response.json(); // Convert response to JSON.
    const items = data.collection.items; // Extract items array from data.
    allImages = items.filter(item => item.links && item.links[0]).map(item => item.links[0].href); // Filter and map to get valid image URLs.
    applyHashPage(); // Render the page based on current hash.
  } catch (error) {
    console.error("ERROR loading images:", error); // Log error.
  }
}

// =======================
// RENDER PAGE
// =======================
function renderPage(pageNumber) { // Function to display images for a given page number.
  if (!slider || !gallery) return; // Skip if slider/gallery missing.

  slider.innerHTML = ""; // Clear slider content.
  gallery.innerHTML = ""; // Clear gallery content.
  currentPage = pageNumber; // Set current page.

  const start = (currentPage - 1) * pageSize; // Calculate start index.
  const end = currentPage * pageSize; // Calculate end index.
  const images = allImages.slice(start, end); // Slice array for current page.

  slider.style.setProperty("--quantity", images.length); // Pass number of items to CSS.

  images.forEach((url, index) => { // Loop over images.
    const item = document.createElement("div"); // Create slider item.
    item.classList.add("item"); // Add class for CSS.
    item.style.setProperty("--position", index + 1); // Set position for 3D rotation.

    const img = document.createElement("img"); // Create image element.
    img.src = url; // Set image source.
    img.addEventListener("click", () => showFullscreen(url)); // Open fullscreen on click.

    item.appendChild(img); // Add image to slider item.
    slider.appendChild(item); // Add item to slider.

    const gImg = document.createElement("img"); // Create image for gallery grid.
    gImg.src = url; // Set source.
    gImg.addEventListener("click", () => showFullscreen(url)); // Open fullscreen on click.
    gallery.appendChild(gImg); // Add to gallery.
  });
}

// =======================
// HASH HANDLER
// =======================
function applyHashPage() { // Function to render page based on URL hash.
  const hash = window.location.hash; // Get current hash from URL.

  if (hash === "#home" || hash === "") { // If home or empty hash.
    renderPage(1); // Show first page.
    return;
  }

  if (hash.startsWith("#page")) { // If hash is like #page2
    const num = parseInt(hash.replace("#page", "")); // Extract page number.
    if (!isNaN(num)) renderPage(num); // Render if valid number.
  }
}

window.addEventListener("hashchange", applyHashPage); // Re-render page if hash changes.

// =======================
// INITIAL LOAD
// =======================
const apiUrl = "https://images-api.nasa.gov/search?q=galaxy&media_type=image"; // API endpoint to fetch galaxy images.
fetchPageCount(apiUrl).then(totalPages => { // Fetch total page count first.
  if (slider && gallery) { // Only fetch images if slider and gallery exist.
    fetchImages(apiUrl); // Fetch all images for index page.
  }
});

// =======================
// CAROUSEL ROTATION
// =======================
if (nextBtn && prevBtn && slider) { // Only if buttons exist.
  nextBtn.addEventListener("click", () => { // On next button click.
    rotation += 360 / slider.childElementCount; // Increase rotation angle by slice amount. 360 degrees divided by number of images.
    slider.style.setProperty("--rotation", `${rotation}deg`); // Update CSS variable with new rotation. `${}` is template literal to insert variable.
  });

  prevBtn.addEventListener("click", () => { // On previous button click.
    rotation -= 360 / slider.childElementCount; // Decrease rotation angle.
    slider.style.setProperty("--rotation", `${rotation}deg`); // Update CSS variable.
  });
}

// =======================
// SUBSCRIBE POPUP
// =======================
const subscribeBtn = document.getElementById("subscribe-btn"); // Button to open popup.
const subscribePopup = document.getElementById("subscribe-popup"); // Popup element.
const subscribeClose = document.getElementById("subscribe-close"); // Close button.
const subscribeSubmit = document.getElementById("subscribe-submit"); // Submit button.
const subscribeEmail = document.getElementById("subscribe-email"); // Input field for email.

if (subscribeBtn) {
  subscribeBtn.addEventListener("click", () => {
    subscribePopup.style.display = "flex"; // Show popup on button click.
  });
}

if (subscribeClose) {
  subscribeClose.addEventListener("click", () => {
    subscribePopup.style.display = "none"; // Hide popup on close.
  });
}

if (subscribeSubmit) {
  subscribeSubmit.addEventListener("click", () => {
    const email = subscribeEmail.value.trim(); // Get email and remove spaces.
    if (!email || !email.includes("@")) { // Validate basic email.
      alert("Please enter a valid email."); // Show alert if invalid.
      return; // Stop execution.
    }
    alert("✅ Thank you for subscribing!"); // Show success message.
    subscribeEmail.value = ""; // Clear input.
    subscribePopup.style.display = "none"; // Close popup.
  });
}

if (subscribePopup) {
  subscribePopup.addEventListener("click", (e) => {
    if (e.target === subscribePopup) { // Click outside content.
      subscribePopup.style.display = "none"; // Close popup.
    }
  });
}

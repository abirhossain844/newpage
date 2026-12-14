(() => {
  "use strict";

  const cars = [
    { id: "toyota-axio", name: "Toyota Axio", model: "Comfort Sedan", category: "sedan", badge: "CITY FAVOURITE", price: 4500, seats: 5, transmission: "Automatic", fuel: "Air-conditioned", image: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Toyota_Axio%2C_Bangladesh_%2826053263603%29.jpg", description: "A comfortable everyday sedan for Dhaka appointments, airport transfers, and short city-to-city trips." },
    { id: "toyota-premio", name: "Toyota Premio", model: "Premium Sedan", category: "sedan", badge: "COMFORT, REFINED", price: 5500, seats: 5, transmission: "Automatic", fuel: "Air-conditioned", image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1100&q=85", description: "Extra rear-seat comfort for family visits, business travel, and special occasions around Bangladesh." },
    { id: "toyota-allion", name: "Toyota Allion", model: "Executive Sedan", category: "sedan", badge: "A REFINED CLASSIC", price: 5000, seats: 5, transmission: "Automatic", fuel: "Air-conditioned", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1100&q=85", description: "A composed, roomy sedan for business trips and longer highway journeys between Bangladesh's major cities." },
    { id: "toyota-noah", name: "Toyota Noah", model: "Family MPV", category: "mpv", badge: "ROOM FOR EVERYONE", price: 8500, seats: 7, transmission: "Automatic", fuel: "Air-conditioned", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1100&q=85", description: "A practical, spacious MPV for family airport runs, group outings, and comfortable intercity travel." },
    { id: "toyota-hiace", name: "Toyota Hiace", model: "Group Microbus", category: "microbus", badge: "MADE FOR THE GROUP", price: 8000, seats: 10, transmission: "Automatic", fuel: "Air-conditioned", image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1100&q=85", description: "Generous people-moving space for group transfers, team trips, and journeys across the country." },
    { id: "toyota-prado", name: "Toyota Prado", model: "Premium SUV", category: "suv", badge: "THE GRAND TOURER", price: 18000, seats: 7, transmission: "Automatic", fuel: "Air-conditioned", image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1100&q=85", description: "Flagship SUV comfort and confident road presence for long-distance journeys and hill-country itineraries." },
    { id: "honda-vezel", name: "Honda Vezel", model: "Compact SUV", category: "suv", badge: "CITY TO COUNTRYSIDE", price: 7500, seats: 5, transmission: "Automatic", fuel: "Air-conditioned", image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1100&q=85", description: "A refined crossover with a flexible cabin, well suited to city driving and weekend escapes." },
    { id: "toyota-corolla", name: "Toyota Corolla", model: "Comfort Sedan", category: "sedan", badge: "EVERYDAY EASE", price: 4000, seats: 5, transmission: "Automatic", fuel: "Air-conditioned", image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1100&q=85", description: "A dependable, comfortable sedan for daily city travel and straightforward intercity journeys." }
  ];

  const reviews = [
    { quote: "The spacious Noah made our family trip from Dhaka to Sylhet comfortable. The pick-up details were clear and the whole journey felt considered.", name: "Nusrat Rahman", detail: "Family journey · Dhaka to Sylhet", initials: "NR" },
    { quote: "A clean, comfortable Axio was just right for a busy day of meetings in the city. I appreciated having the airport pick-up option.", name: "Farhan Ahmed", detail: "Business travel · Dhaka", initials: "FA" },
    { quote: "We booked a Hiace for a Cox's Bazar trip with friends. Having room for everyone and our bags made the long drive much easier.", name: "Samira Chowdhury", detail: "Group trip · Chattogram to Cox's Bazar", initials: "SC" }
  ];

  const PROFILE_KEY = "aurelia-demo-profile-v1";
  const THEME_KEY = "aurelia-theme-v1";
  const FAVORITES_KEY = "aurelia-favorites-v1";
  const state = { category: "all", search: "", selectedCar: null, reviewIndex: 0, authMode: "login", toastTimer: null };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const takaNumber = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 });
  const carGrid = $("#carGrid");
  const bookingForm = $("#bookingForm");
  const carDialog = $("#carDialog");
  const authDialog = $("#authDialog");
  const confirmationDialog = $("#confirmationDialog");

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function formatTaka(amount) {
    return `৳${takaNumber.format(amount)}`;
  }

  function loadSaved(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch (error) {
      console.error(`Could not read ${key} from local storage.`, error);
      return fallback;
    }
  }

  function saveLocal(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Could not save ${key} to local storage.`, error);
      showToast("Your browser couldn't save this preference. Check local storage settings.");
      return false;
    }
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3200);
  }

  function setFormMessage(element, message, type = "") {
    element.textContent = message;
    element.className = `form-message${type ? ` ${type}` : ""}`;
  }

  function dateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function setInitialDates() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2);
    const pickup = $("#pickupDate");
    const returns = $("#returnDate");
    pickup.min = dateString(today);
    pickup.value = dateString(tomorrow);
    returns.min = dateString(tomorrow);
    returns.value = dateString(dayAfter);
  }

  function getRentalPeriod() {
    const pickupDate = $("#pickupDate").value;
    const returnDate = $("#returnDate").value;
    const pickupTime = $("#pickupTime").value;
    const returnTime = $("#returnTime").value;
    if (!pickupDate || !returnDate || !pickupTime || !returnTime) return null;
    const start = new Date(`${pickupDate}T${pickupTime}`);
    const end = new Date(`${returnDate}T${returnTime}`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return { error: "Please enter valid pick-up and return dates and times." };
    if (start < new Date()) return { error: "Pick-up date and time can't be in the past." };
    if (end <= start) return { error: "Return must be after pick-up. Please check your dates and times." };
    const days = Math.max(1, Math.ceil((end - start) / 86400000));
    return { start, end, days };
  }

  function updateReturnMinimum() {
    const pickupDate = $("#pickupDate");
    const returnDate = $("#returnDate");
    returnDate.min = pickupDate.value || dateString(new Date());
    if (returnDate.value && returnDate.value < returnDate.min) returnDate.value = returnDate.min;
  }

  function getFavorites() {
    const favorites = loadSaved(FAVORITES_KEY, []);
    return Array.isArray(favorites) ? favorites : [];
  }

  function specsMarkup(car) {
    return `<div class="car-specs"><span class="car-spec"><b>${car.seats}</b> seats</span><span class="car-spec"><b>${escapeHtml(car.transmission)}</b></span><span class="car-spec"><b>${escapeHtml(car.fuel)}</b></span></div>`;
  }

  function filteredCars() {
    const query = state.search.trim().toLowerCase();
    return cars.filter((car) => {
      const categoryMatch = state.category === "all" || car.category === state.category;
      const searchMatch = !query || `${car.name} ${car.model} ${car.category} ${car.fuel}`.toLowerCase().includes(query);
      return categoryMatch && searchMatch;
    });
  }

  function renderCars() {
    const favorites = getFavorites();
    const filtered = filteredCars();
    $("#fleetEmpty").classList.toggle("hidden", filtered.length > 0);
    carGrid.innerHTML = filtered.map((car) => `
      <article class="car-card" data-car-card="${car.id}">
        <div class="car-image-wrap">
          <img class="car-image" src="${car.image}" alt="${escapeHtml(car.name)} rental car" loading="lazy">
          <span class="car-badge">${escapeHtml(car.badge)}</span>
          <button class="favorite-button" type="button" data-favorite="${car.id}" aria-label="${favorites.includes(car.id) ? "Remove from" : "Add to"} favourites" aria-pressed="${favorites.includes(car.id)}">${favorites.includes(car.id) ? "♥" : "♡"}</button>
        </div>
        <div class="car-card-content">
          <div class="car-title-row"><div><h3>${escapeHtml(car.name)}</h3><p class="car-model">${escapeHtml(car.model)}</p></div><div class="car-price">${formatTaka(car.price)}<small>per day</small></div></div>
          ${specsMarkup(car)}
          <div class="car-card-actions"><button type="button" class="details-link" data-details="${car.id}">View details ↗</button><button type="button" data-book-car="${car.id}">Reserve this car <span aria-hidden="true">→</span></button></div>
        </div>
      </article>`).join("");
  }

  function openCarDetails(carId) {
    const car = cars.find((item) => item.id === carId);
    if (!car) return;
    state.selectedCar = car;
    $("#carDialogContent").innerHTML = `
      <div class="details-dialog-grid">
        <img src="${car.image}" alt="${escapeHtml(car.name)}">
        <div class="details-dialog-copy">
          <span class="eyebrow"><span></span> ${escapeHtml(car.badge)}</span>
          <h2 id="carDialogTitle">${escapeHtml(car.name)}</h2><p>${escapeHtml(car.model)}</p>
          <p>${escapeHtml(car.description)}</p>
          ${specsMarkup(car)}
          <div class="detail-price">${formatTaka(car.price)} <small>/ day · indicative rate</small></div>
          <button class="button button-gold" type="button" data-book-car="${car.id}">Plan your rental <span aria-hidden="true">↗</span></button>
        </div>
      </div>`;
    carDialog.showModal();
  }

  function selectCarForBooking(carId) {
    const car = cars.find((item) => item.id === carId);
    if (!car) return;
    state.selectedCar = car;
    if (carDialog.open) carDialog.close();
    bookingForm.scrollIntoView({ behavior: "smooth", block: "center" });
    const message = $("#bookingMessage");
    setFormMessage(message, `${car.name} selected. Choose your locations and dates to see an estimate.`);
    $("#pickupLocation").focus({ preventScroll: true });
  }

  function formatDate(dateStringValue, timeValue) {
    const date = new Date(`${dateStringValue}T${timeValue}`);
    return new Intl.DateTimeFormat("en-BD", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
  }

  function showBookingConfirmation(car, period) {
    const pickup = $("#pickupLocation").value.trim();
    const dropoff = $("#dropoffLocation").value.trim() || pickup;
    const total = car.price * period.days;
    $("#confirmationDetails").innerHTML = `<div>VEHICLE<b>${escapeHtml(car.name)}</b></div><div>ESTIMATED TOTAL<b>${formatTaka(total)} · ${period.days} day${period.days === 1 ? "" : "s"}</b></div><div>PICK-UP<b>${escapeHtml(pickup)} · ${formatDate($("#pickupDate").value, $("#pickupTime").value)}</b></div><div>DROP-OFF<b>${escapeHtml(dropoff)} · ${formatDate($("#returnDate").value, $("#returnTime").value)}</b></div>`;
    confirmationDialog.showModal();
  }

  function onBookingSubmit(event) {
    event.preventDefault();
    const message = $("#bookingMessage");
    if (!bookingForm.reportValidity()) return;
    if (!state.selectedCar) {
      setFormMessage(message, "Choose a vehicle from the fleet first, then come back to estimate your rental.", "error");
      $("#fleet").scrollIntoView({ behavior: "smooth" });
      return;
    }
    const period = getRentalPeriod();
    if (!period || period.error) {
      setFormMessage(message, period && period.error ? period.error : "Please complete all dates and times.", "error");
      return;
    }
    setFormMessage(message, "");
    showBookingConfirmation(state.selectedCar, period);
  }

  function setAuthMode(mode) {
    state.authMode = mode;
    const isSignup = mode === "signup";
    $("#authTitle").innerHTML = isSignup ? "Start something <em>good.</em>" : "Welcome <em>back.</em>";
    $("#authNameField").classList.toggle("hidden", !isSignup);
    $("#authNameField").querySelector("input").required = isSignup;
    $("#authForm [name='password']").autocomplete = isSignup ? "new-password" : "current-password";
    $("#authForm [name='password']").placeholder = isSignup ? "At least 8 characters" : "Your demo password";
    $("#authForm [name='name']").required = isSignup;
    $$(".auth-tab").forEach((tab) => {
      const active = tab.dataset.authMode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    $("#authForm button[type='submit']").innerHTML = `${isSignup ? "Create local profile" : "Sign in"} <span aria-hidden="true">↗</span>`;
    setFormMessage($("#authMessage"), "");
  }

  function openAuth(mode = "login") {
    setAuthMode(mode);
    authDialog.showModal();
    window.setTimeout(() => {
      const target = mode === "signup" ? $("#authForm [name='name']") : $("#authForm [name='email']");
      if (target) target.focus();
    }, 40);
  }

  function onAuthSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const message = $("#authMessage");
    if (!form.reportValidity()) return;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const profile = loadSaved(PROFILE_KEY, null);
    if (state.authMode === "signup") {
      if (name.length < 2) {
        setFormMessage(message, "Please enter a name with at least two characters.", "error");
        return;
      }
      if (profile && profile.email === email) {
        setFormMessage(message, "A local demo profile already exists for this email. Try signing in.", "error");
        return;
      }
      if (!saveLocal(PROFILE_KEY, { name, email })) return;
      setFormMessage(message, `Your demo profile is ready, ${name}. It is saved only in this browser; no password was stored.`, "success");
      $("#authForm [name='password']").value = "";
      return;
    }
    if (!profile || profile.email !== email) {
      setFormMessage(message, "No local profile was found for this email. Create a demo profile first.", "error");
      return;
    }
    setFormMessage(message, `Signed in locally as ${profile.name}. This demo does not verify passwords or connect to an account service.`, "success");
    $("#authForm [name='password']").value = "";
  }

  function renderReview() {
    const review = reviews[state.reviewIndex];
    $("#testimonialCard").innerHTML = `<span class="quote-mark" aria-hidden="true">“</span><div><div class="review-stars" aria-hidden="true">★★★★★</div><blockquote class="review-quote">“${escapeHtml(review.quote)}”</blockquote></div><div class="review-person"><span class="review-avatar" aria-hidden="true">${review.initials}</span><span><b>${escapeHtml(review.name)}</b><small>${escapeHtml(review.detail)}</small></span></div>`;
    $("#reviewCounter").textContent = `${String(state.reviewIndex + 1).padStart(2, "0")} / ${String(reviews.length).padStart(2, "0")}`;
  }

  function changeReview(direction) {
    state.reviewIndex = (state.reviewIndex + direction + reviews.length) % reviews.length;
    renderReview();
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $("#themeToggle").setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    saveLocal(THEME_KEY, theme);
  }

  function setupEvents() {
    $("#menuToggle").addEventListener("click", () => {
      const expanded = $("#menuToggle").getAttribute("aria-expanded") === "true";
      $("#menuToggle").setAttribute("aria-expanded", String(!expanded));
      $("#menuToggle").setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
      $("#primaryNav").classList.toggle("is-open", !expanded);
    });
    $("#primaryNav").addEventListener("click", (event) => {
      if (event.target.closest("a, .nav-auth-button")) {
        $("#primaryNav").classList.remove("is-open");
        $("#menuToggle").setAttribute("aria-expanded", "false");
        $("#menuToggle").setAttribute("aria-label", "Open navigation");
      }
    });
    $("#themeToggle").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
    $$(".category-tab").forEach((tab) => tab.addEventListener("click", () => {
      state.category = tab.dataset.category;
      $$(".category-tab").forEach((item) => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      renderCars();
    }));
    $("#carSearch").addEventListener("input", (event) => {
      state.search = event.target.value;
      renderCars();
    });
    carGrid.addEventListener("click", (event) => {
      const favoriteButton = event.target.closest("[data-favorite]");
      if (favoriteButton) {
        const id = favoriteButton.dataset.favorite;
        const favorites = getFavorites();
        const updated = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
        if (saveLocal(FAVORITES_KEY, updated)) renderCars();
        return;
      }
      const detailsButton = event.target.closest("[data-details]");
      if (detailsButton) openCarDetails(detailsButton.dataset.details);
      const bookButton = event.target.closest("[data-book-car]");
      if (bookButton) selectCarForBooking(bookButton.dataset.bookCar);
    });
    $("#carDialogContent").addEventListener("click", (event) => {
      const bookButton = event.target.closest("[data-book-car]");
      if (bookButton) selectCarForBooking(bookButton.dataset.bookCar);
    });
    bookingForm.addEventListener("submit", onBookingSubmit);
    $("#pickupDate").addEventListener("change", updateReturnMinimum);
    $("#reviewPrev").addEventListener("click", () => changeReview(-1));
    $("#reviewNext").addEventListener("click", () => changeReview(1));
    $("#contactForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const message = $("#contactMessage");
      if (!form.reportValidity()) return;
      setFormMessage(message, "Thank you. Your message has been confirmed in this demo only; it was not sent.", "success");
      form.reset();
    });
    $$("[data-open-auth]").forEach((button) => button.addEventListener("click", () => openAuth(button.dataset.openAuth)));
    $$(".auth-tab").forEach((button) => button.addEventListener("click", () => setAuthMode(button.dataset.authMode)));
    $("#authForm").addEventListener("submit", onAuthSubmit);
    $$("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => {
      const dialog = button.closest("dialog");
      if (dialog) dialog.close();
    }));
    [carDialog, authDialog, confirmationDialog].forEach((dialog) => dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    }));
  }

  function init() {
    const savedTheme = loadSaved(THEME_KEY, null);
    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.dataset.theme = savedTheme;
      $("#themeToggle").setAttribute("aria-label", `Switch to ${savedTheme === "dark" ? "light" : "dark"} mode`);
    }
    $("#currentYear").textContent = String(new Date().getFullYear());
    setInitialDates();
    updateReturnMinimum();
    renderCars();
    renderReview();
    setupEvents();
  }

  init();
})();
